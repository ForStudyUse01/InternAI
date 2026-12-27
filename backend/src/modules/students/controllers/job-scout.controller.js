const mongoose = require("mongoose");

const JobScoutMemory = require("../models/JobScoutMemory");
const InternProfile = require("../models/InternProfile");
const asyncHandler = require("../../../shared/utils/asyncHandler");
const AppError = require("../../../shared/utils/AppError");
const { sendSuccess } = require("../../../shared/utils/api-response");
const { detectIntent, searchJobs, hiringPostsUrl } = require("../services/job-scout.service");

const JOB_TYPES = ["internship", "full-time", "part-time", "any"];
const WORK_MODES = ["remote", "hybrid", "onsite", "any"];

function cleanText(value, max = 60) {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

function cleanList(value, maxItems) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.map((item) => cleanText(item)).filter(Boolean))].slice(0, maxItems);
}

function vaultView(memory) {
  return {
    profiles: [...(memory?.profiles || [])].reverse(),
    activeProfileId: memory?.activeProfileId || null
  };
}

exports.getMemory = asyncHandler(async (req, res) => {
  const [memory, intern] = await Promise.all([
    JobScoutMemory.findOne({ user: req.user._id }).lean(),
    InternProfile.findOne({ user: req.user._id }).select("skills").lean()
  ]);
  // Skills already on the intern's profile (filled by resume upload) are offered as ready-made choices.
  return sendSuccess(res, { data: { ...vaultView(memory), resumeSkills: cleanList(intern?.skills, 20) } });
});

exports.saveProfile = asyncHandler(async (req, res) => {
  const profile = {
    _id: new mongoose.Types.ObjectId(),
    roles: cleanList(req.body?.roles, 5),
    skills: cleanList(req.body?.skills, 15),
    jobType: JOB_TYPES.includes(req.body?.jobType) ? req.body.jobType : "any",
    workMode: WORK_MODES.includes(req.body?.workMode) ? req.body.workMode : "any",
    location: cleanText(req.body?.location, 80)
  };
  if (!profile.roles.length && !profile.skills.length) {
    throw new AppError("Tell me at least one skill or one role.", 400);
  }

  const memory = await JobScoutMemory.findOneAndUpdate(
    { user: req.user._id },
    { $push: { profiles: profile }, $set: { activeProfileId: profile._id } },
    { new: true, upsert: true, runValidators: true }
  ).lean();
  return sendSuccess(res, { statusCode: 201, message: "Saved to memory vault", data: vaultView(memory) });
});

exports.useProfile = asyncHandler(async (req, res) => {
  const memory = await JobScoutMemory.findOneAndUpdate(
    { user: req.user._id, "profiles._id": req.params.profileId },
    { $set: { activeProfileId: req.params.profileId } },
    { new: true }
  ).lean();
  if (!memory) throw new AppError("Saved search not found", 404);
  return sendSuccess(res, { data: vaultView(memory) });
});

exports.handleMessage = asyncHandler(async (req, res) => {
  const text = cleanText(req.body?.text, 300);
  if (!text) throw new AppError("Type a message first.", 400);

  const memory = await JobScoutMemory.findOne({ user: req.user._id }).lean();
  const profile = memory?.profiles.find((item) => String(item._id) === String(memory.activeProfileId));
  const intent = await detectIntent(text);

  if (intent === "new" || (intent === "search" && !profile)) {
    return sendSuccess(res, { data: { intent: "new" } });
  }
  if (intent === "help") {
    return sendSuccess(res, {
      data: { intent: "help", reply: 'Say "recent jobs" for the latest listings, or "new" to tell me your skills again.' }
    });
  }

  const jobs = await searchJobs(profile);
  return sendSuccess(res, { data: { intent: "search", jobs, postsUrl: hiringPostsUrl(profile) } });
});
