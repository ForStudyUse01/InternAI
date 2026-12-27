const AppError = require("../../../shared/utils/AppError");
const logger = require("../../../shared/logger");
const { PLATFORM_CONFIG } = require("../../../shared/config/platform.config");
const { completeWithGemma } = require("../../../shared/infrastructure/ai/gemma.provider");

// LinkedIn's public (signed-out) job search. No account, cookie or token is ever sent. It returns HTML cards and can change or
// rate-limit at any time, which is why failures surface as a plain message and results are cached.
const SEARCH_URL = "https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search";
const CACHE_MS = 10 * 60 * 1000;
const PAUSE_MS = 600;
// shortcut: per-process cache, move to Redis if the API ever runs as more than one instance.
const cache = new Map();

const JOB_TYPE_CODE = { "full-time": "F", "part-time": "P" };
const WORK_MODE_CODE = { onsite: "1", remote: "2", hybrid: "3" };

// Words that decide what a chat message asks for. Checked in this order: "new jobs" is a search, a bare "new" starts over.
const START_OVER =
  /^\s*(new|reset|restart)\s*[.!]*$|\bstart (over|again)\b|\bnew (search|skills?|details|profile|preferences?)\b|\b(change|update|edit)\b.*\b(skills?|details|preferences?|search)\b/i;
const SHOW_JOBS = /\b(jobs?|openings?|internships?|vacanc(y|ies)|opportunit(y|ies)|hiring|recent|latest|fresh|search|refresh|show me|got for me|anything new)\b/i;

function intentFromRules(text) {
  if (START_OVER.test(text)) return "new";
  if (SHOW_JOBS.test(text)) return "search";
  return null;
}

// Rules answer instantly; the model is asked only about wording they do not cover, and "help" is the answer when it cannot.
async function detectIntent(text) {
  const fromRules = intentFromRules(text);
  if (fromRules) return fromRules;
  if (!PLATFORM_CONFIG.ai.enabled || !PLATFORM_CONFIG.ai.googleApiKey) return "help";

  try {
    const { content } = await completeWithGemma({
      systemPrompt:
        "A user sends one message to a job-finder bot. Answer with exactly one word. SEARCH: they want to see job listings now. " +
        "NEW: they want to give their skills or wishes again. OTHER: anything else.",
      userPrompt: text
    });
    const word = content.toUpperCase().match(/\b(SEARCH|NEW|OTHER)\b/)?.[1];
    return word === "SEARCH" ? "search" : word === "NEW" ? "new" : "help";
  } catch (error) {
    logger.warn(`[job-scout] intent model unavailable: ${error.message}`);
    return "help";
  }
}

function decodeText(html) {
  return String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&#(x?)([0-9a-f]+);/gi, (_, hex, code) => String.fromCodePoint(parseInt(code, hex ? 16 : 10)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function parseListings(html) {
  return String(html || "")
    .split(/<li[\s>]/)
    .map((card) => {
      const id = card.match(/urn:li:jobPosting:(\d+)/)?.[1];
      const title = decodeText(card.match(/base-search-card__title">([\s\S]*?)<\/h3>/)?.[1]);
      if (!id || !title) return null;
      return {
        id,
        title,
        company: decodeText(card.match(/base-search-card__subtitle">([\s\S]*?)<\/h4>/)?.[1]),
        location: decodeText(card.match(/job-search-card__location">([\s\S]*?)<\/span>/)?.[1]),
        postedAt: card.match(/datetime="(\d{4}-\d{2}-\d{2})"/)?.[1] || "",
        // Built from the id so tracking parameters never reach the user.
        url: `https://www.linkedin.com/jobs/view/${id}`
      };
    })
    .filter(Boolean);
}

// Up to three wished-for roles plus the strongest skill; without roles, the first three skills.
function buildQueries(profile) {
  const terms = profile.roles.length ? [...profile.roles.slice(0, 3), ...profile.skills.slice(0, 1)] : profile.skills.slice(0, 3);
  const suffix = profile.jobType === "internship" ? " intern" : "";
  return [...new Set(terms.map((term) => (/\bintern(ship)?\b/i.test(term) ? term : `${term}${suffix}`)))];
}

async function fetchListings(keywords, profile) {
  const params = new URLSearchParams({
    keywords,
    location: profile.location || "India",
    f_TPR: "r604800", // posted in the last 7 days
    sortBy: "DD",
    start: "0"
  });
  if (JOB_TYPE_CODE[profile.jobType]) params.set("f_JT", JOB_TYPE_CODE[profile.jobType]);
  if (WORK_MODE_CODE[profile.workMode]) params.set("f_WT", WORK_MODE_CODE[profile.workMode]);

  const url = `${SEARCH_URL}?${params}`;
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.jobs;

  const response = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; InternAI)", "Accept-Language": "en-US,en;q=0.9" },
    signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) throw new Error(`LinkedIn answered ${response.status}`);

  const jobs = parseListings(await response.text());
  if (cache.size > 200) cache.clear();
  cache.set(url, { at: Date.now(), jobs });
  await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
  return jobs;
}

function matchedSkills(title, skills) {
  const haystack = title.toLowerCase();
  return skills.filter((skill) => {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // Not \b: it fails on skills such as "c++" or ".net".
    return new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9+#])`).test(haystack);
  });
}

async function searchJobs(profile, limit = 20) {
  const found = new Map();
  let failures = 0;
  const queries = buildQueries(profile);

  // One at a time on purpose: a burst is what gets the public search blocked.
  for (const keywords of queries) {
    try {
      for (const job of await fetchListings(keywords, profile)) found.set(job.id, job);
    } catch (error) {
      failures += 1;
      logger.warn(`[job-scout] search failed: ${error.message}`);
    }
  }

  if (failures === queries.length) {
    throw new AppError("LinkedIn did not answer just now. Please try again in a few minutes.", 502);
  }

  return [...found.values()]
    .map((job) => ({ ...job, matched: matchedSkills(job.title, profile.skills) }))
    .sort((a, b) => b.matched.length - a.matched.length || b.postedAt.localeCompare(a.postedAt))
    .slice(0, limit);
}

// Recruiters' "we are hiring" posts are only visible signed in, so the user opens LinkedIn's own post search themself.
function hiringPostsUrl(profile) {
  const subject = profile.roles[0] || profile.skills[0] || "";
  const keywords = ["hiring", subject, profile.jobType === "internship" ? "intern" : "", profile.location].filter(Boolean).join(" ");
  return `https://www.linkedin.com/search/results/content/?keywords=${encodeURIComponent(keywords)}&sortBy=%22date_posted%22`;
}

module.exports = { detectIntent, intentFromRules, parseListings, buildQueries, matchedSkills, searchJobs, hiringPostsUrl };
