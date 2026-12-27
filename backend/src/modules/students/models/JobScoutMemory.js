const mongoose = require("mongoose");

// One "memory vault" per intern. Every finished setup is appended to `profiles`; nothing removes earlier ones.
const profileSchema = new mongoose.Schema(
  {
    roles: [{ type: String, trim: true }],
    skills: [{ type: String, trim: true }],
    jobType: { type: String, enum: ["internship", "full-time", "part-time", "any"], default: "any" },
    workMode: { type: String, enum: ["remote", "hybrid", "onsite", "any"], default: "any" },
    location: { type: String, default: "", trim: true }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const jobScoutMemorySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    profiles: [profileSchema],
    activeProfileId: { type: mongoose.Schema.Types.ObjectId, default: null }
  },
  { timestamps: true }
);

module.exports = mongoose.models.JobScoutMemory || mongoose.model("JobScoutMemory", jobScoutMemorySchema);
