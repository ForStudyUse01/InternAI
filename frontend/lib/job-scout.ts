import { apiRequest } from "@/lib/api-client";

export type JobScoutChoices = {
  roles: string[];
  skills: string[];
  jobType: string;
  workMode: string;
  location: string;
};

export type JobScoutProfile = JobScoutChoices & { _id: string; createdAt?: string };

export type JobScoutVault = { profiles: JobScoutProfile[]; activeProfileId: string | null };

export type JobScoutListing = {
  id: string;
  title: string;
  company: string;
  location: string;
  postedAt: string;
  url: string;
  matched: string[];
};

export type JobScoutReply =
  | { intent: "new" }
  | { intent: "help"; reply: string }
  | { intent: "search"; jobs: JobScoutListing[]; postsUrl: string };

const BASE = "/api/intern/job-scout";

export async function fetchJobScoutVault() {
  const res = await apiRequest<{ data: JobScoutVault & { resumeSkills: string[] } }>(BASE);
  return res.data;
}

export async function saveJobScoutProfile(choices: JobScoutChoices) {
  const res = await apiRequest<{ data: JobScoutVault }>(`${BASE}/profiles`, {
    method: "POST",
    body: JSON.stringify(choices)
  });
  return res.data;
}

export async function selectJobScoutProfile(profileId: string) {
  const res = await apiRequest<{ data: JobScoutVault }>(`${BASE}/active/${encodeURIComponent(profileId)}`, { method: "PUT" });
  return res.data;
}

export async function sendJobScoutMessage(text: string) {
  const res = await apiRequest<{ data: JobScoutReply }>(`${BASE}/message`, {
    method: "POST",
    body: JSON.stringify({ text })
  });
  return res.data;
}
