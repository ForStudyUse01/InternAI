const YEAR_REGEX = /\b(?:19|20)\d{2}\b/g;
// Non-global twin for `.test()`: a /g regex keeps `lastIndex` between calls, so
// reusing YEAR_REGEX/URL_REGEX with `.test()` answers differently on every other line.
const YEAR_TEST = /\b(?:19|20)\d{2}\b/;
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}/i;
const PHONE_REGEX = /(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3,5}\)?[\s-]?)?\d[\d\s-]{7,13}\d/;
const URL_REGEX = /https?:\/\/[^\s)]+|www\.[^\s)]+|(?:linkedin\.com|github\.com)\/[^\s)]+/gi;
const URL_TEST = /https?:\/\/|www\.|linkedin\.com|github\.com/i;

const MONTH_PATTERN = "(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
const DATE_POINT_PATTERN = `(?:${MONTH_PATTERN}\\.?\\s+(?:19|20)\\d{2}|(?:0?[1-9]|1[0-2])\\/(?:19|20)\\d{2}|(?:19|20)\\d{2})`;
const DATE_END_PATTERN = `(?:present|current|ongoing|now|till\\s+date|${DATE_POINT_PATTERN})`;
const DATE_RANGE_REGEX = new RegExp(`(${DATE_POINT_PATTERN})\\s*(?:-|\\u2013|\\u2014|to)\\s*(${DATE_END_PATTERN})`, "i");
const SINGLE_DATE_REGEX = new RegExp(`\\(?\\b(?:expected|exp\\.?|graduating|till|until|since|class of)?\\s*(${DATE_POINT_PATTERN})\\)?`, "i");

const BULLET_START = /^[-*\u2022\u25AA\u25CF\u25E6]\s*/;

const SECTION_RULES = [
  { key: "summary", labels: ["summary", "profile summary", "professional summary", "career summary", "objective", "about", "about me", "career objective", "personal statement", "executive summary"] },
  { key: "skills", labels: ["technical skills", "skills", "core skills", "key skills", "technologies", "tools", "tech stack", "programming languages", "skills & tools", "areas of expertise", "core competencies"] },
  { key: "projects", labels: ["projects", "project", "project experience", "major projects", "academic projects", "personal projects", "key projects", "notable projects"] },
  { key: "education", labels: ["education", "academic", "academics", "qualifications", "educational qualification", "academic background", "academic qualifications", "educational background", "education & qualifications"] },
  { key: "experience", labels: ["experience", "work experience", "professional experience", "internship", "internships", "employment", "work history", "employment history", "career history", "relevant experience"] },
  { key: "certifications", labels: ["certifications", "certificates", "courses", "licenses", "trainings", "certification", "professional certifications", "licenses & certifications", "courses & certifications"] },
  { key: "achievements", labels: ["achievements", "awards", "accomplishments", "honors", "accolades", "awards & achievements"] },
  { key: "additional", labels: ["additional information", "additional details", "extra curricular", "extracurricular", "profiles", "contact links", "interests", "hobbies"] }
];

const SKILL_ALIASES = {
  js: "javascript",
  javascript: "javascript",
  ts: "typescript",
  typescript: "typescript",
  sql: "sql",
  mysql: "mysql",
  postgresql: "postgresql",
  postgres: "postgresql",
  html: "html",
  html5: "html",
  css: "css",
  css3: "css",
  nodejs: "node.js",
  "node js": "node.js",
  node: "node.js",
  expressjs: "express.js",
  express: "express.js",
  reactjs: "react",
  react: "react",
  "react.js": "react",
  nextjs: "next.js",
  next: "next.js",
  vuejs: "vue.js",
  vue: "vue.js",
  "vue.js": "vue.js",
  angularjs: "angular",
  angular: "angular",
  svelte: "svelte",
  ml: "machine learning",
  ai: "artificial intelligence",
  dl: "deep learning",
  nlp: "natural language processing",
  cv: "computer vision",
  mongo: "mongodb",
  mongodb: "mongodb",
  cpp: "c++",
  "c++": "c++",
  csharp: "c#",
  "c#": "c#",
  golang: "go",
  go: "go",
  tailwind: "tailwind css",
  "tailwindcss": "tailwind css",
  powerbi: "power bi",
  sklearn: "scikit-learn",
  k8s: "kubernetes",
  kubernetes: "kubernetes",
  gh: "github",
  "gh actions": "github actions",
  "github actions": "github actions",
  cicd: "ci/cd",
  "ci cd": "ci/cd",
  "ci/cd": "ci/cd",
  aws: "aws",
  gcp: "gcp",
  azure: "azure",
  "microsoft azure": "azure",
  nosql: "nosql",
  restapi: "rest api",
  "rest api": "rest api",
  "rest apis": "rest api",
  graphql: "graphql",
  dotnet: ".net",
  ".net": ".net",
  "asp.net": "asp.net",
  reactnative: "react native",
  "react native": "react native",
  rn: "react native",
  bigquery: "bigquery",
  "big query": "bigquery",
  postgre: "postgresql",
  // Core CS: the resume writes the long form with the abbreviation in
  // brackets ("Data Structures & Algorithms (DSA)"); the abbreviation is the
  // stable name used everywhere downstream.
  dsa: "dsa",
  "data structures and algorithms": "dsa",
  "data structures and algorithms dsa": "dsa",
  "data structures": "dsa",
  "data structure": "dsa",
  dbms: "dbms",
  "database management systems": "dbms",
  "database management system": "dbms",
  "database management systems dbms": "dbms",
  yolo: "yolo",
  blip: "blip",
  "blip vision-language models": "blip",
  "blip vision-language model": "blip",
  "blip vision language models": "blip",
  "blip vision language model": "blip",
  "ms excel": "microsoft excel",
  "ms word": "microsoft word",
  "ms powerpoint": "microsoft powerpoint",
  "vs code": "vs code",
  vscode: "vs code",
  chatgpt: "chatgpt",
  "chat gpt": "chatgpt"
};

const DISPLAY_OVERRIDES = {
  javascript: "JavaScript",
  typescript: "TypeScript",
  "node.js": "Node.js",
  "express.js": "Express.js",
  "next.js": "Next.js",
  "vue.js": "Vue.js",
  sql: "SQL",
  mysql: "MySQL",
  postgresql: "PostgreSQL",
  html: "HTML",
  css: "CSS",
  aws: "AWS",
  gcp: "GCP",
  mongodb: "MongoDB",
  "c++": "C++",
  "c#": "C#",
  "power bi": "Power BI",
  "scikit-learn": "Scikit-learn",
  numpy: "NumPy",
  xgboost: "XGBoost",
  yolo: "YOLO",
  blip: "BLIP",
  opencv: "OpenCV",
  tensorflow: "TensorFlow",
  pytorch: "PyTorch",
  nltk: "NLTK",
  spacy: "spaCy",
  fastapi: "FastAPI",
  jquery: "jQuery",
  github: "GitHub",
  chatgpt: "ChatGPT",
  dsa: "DSA",
  dbms: "DBMS",
  oops: "OOPs",
  "tailwind css": "Tailwind CSS",
  "microsoft powerpoint": "Microsoft PowerPoint",
  graphql: "GraphQL",
  nosql: "NoSQL",
  "rest api": "REST API",
  "ci/cd": "CI/CD",
  "github actions": "GitHub Actions",
  ".net": ".NET",
  "asp.net": "ASP.NET",
  php: "PHP",
  ios: "iOS",
  aws_lambda: "AWS Lambda",
  bigquery: "BigQuery",
  nlp: "NLP",
  api: "API",
  ui: "UI",
  ux: "UX",
  "ui design": "UI Design",
  "ux research": "UX Research",
  "api design": "API Design",
  siem: "SIEM",
  "vs code": "VS Code",
  "adobe xd": "Adobe XD"
};

const KNOWN_SKILLS = new Set([
  "javascript", "typescript", "react", "next.js", "node.js", "express.js", "html", "css", "tailwind css", "bootstrap",
  "python", "java", "c++", "c#", "sql", "mysql", "postgresql", "mongodb", "firebase", "docker", "kubernetes",
  "git", "github", "aws", "gcp", "machine learning", "artificial intelligence", "deep learning", "natural language processing",
  "data analysis", "data structure", "oops", "excel", "power bi", "tableau", "tensorflow", "pytorch", "scikit-learn",
  "pandas", "numpy", "figma", "postman", "matplotlib", "azure", "microsoft azure", "data mining", "data warehousing",
  // Frontend frameworks & tooling
  "vue.js", "angular", "svelte", "redux", "webpack", "vite", "sass", "graphql", "jquery", "material ui",
  // Backend frameworks
  "django", "flask", "fastapi", "spring", "spring boot", "ruby on rails", ".net", "asp.net", "laravel", "php", "go",
  // Mobile
  "react native", "flutter", "android", "ios", "kotlin", "swift",
  // Cloud & DevOps
  "terraform", "ansible", "jenkins", "ci/cd", "github actions", "gitlab ci", "circleci", "nginx", "linux", "bash",
  "serverless", "rest api", "microservices", "nosql", "redis",
  // Data / ML
  "keras", "opencv", "hugging face", "transformers", "spark", "hadoop", "airflow", "xgboost", "nltk", "spacy",
  "bigquery", "snowflake", "databricks", "looker", "yolo", "blip", "computer vision",
  // Core CS
  "dsa", "dbms",
  // Testing
  "jest", "mocha", "cypress", "selenium", "junit", "pytest",
  // Practice / collaboration
  "agile", "scrum", "jira", "socket.io",
  // System design / architecture / general engineering practice
  "system design", "authentication", "api design", "deployment", "accessibility", "state management",
  // Cybersecurity
  "networking", "network security", "penetration testing", "vulnerability assessment", "siem",
  "cryptography", "incident response", "cloud security", "compliance", "wireshark", "burp suite",
  "nmap", "metasploit",
  // UI / UX design
  "ui design", "ux research", "wireframing", "prototyping", "user testing", "design systems",
  "adobe xd", "sketch", "canva",
  // Cloud / DevOps gaps
  "cloud architecture", "cost optimization", "monitoring", "vs code",
  // AI-assisted dev tools & office suite
  "chatgpt", "claude code", "cursor", "microsoft word", "microsoft excel", "microsoft powerpoint"
]);

// Skills whose names are ordinary English words ("monitoring", "deployment",
// "go"...). Trusted when listed in a Skills section, but never inferred from
// free text, where they appear in every other sentence.
const GENERIC_PRACTICE_SKILLS = new Set([
  "go", "swift", "spark", "agile", "scrum", "monitoring", "deployment", "authentication", "accessibility",
  "compliance", "networking", "cost optimization", "state management", "system design", "api design",
  "user testing", "prototyping", "wireframing", "cryptography", "incident response", "data structure"
]);

const DEGREE_PATTERNS = [
  /\bB\.?\s?Tech\b\.?/i,
  /\bM\.?\s?Tech\b\.?/i,
  /\bB\.?\s?Sc\b\.?/i,
  /\bM\.?\s?Sc\b\.?/i,
  /\bB\.?\s?C\.?\s?A\b\.?/i,
  /\bM\.?\s?C\.?\s?A\b\.?/i,
  /\bMBA\b/i,
  /\bPh\.?\s?D\b\.?/i,
  // "BE"/"ME" are ordinary English words, so the dotted form is always
  // accepted but the bare form only in capitals and before a branch name.
  /\b[BM]\.\s?E\b\.?/,
  /\b(?:BE|ME)(?=\s*[,(]|\s+(?:in\s+)?[A-Z][a-z])/,
  /\bBachelor(?:'?s)?\s+(?:of|in)\s+[A-Za-z&. ]+?(?=\s*(?:,|\(|\||$|\s[-\u2013\u2014]\s|\s+expected\b|\s+\d{4}))/i,
  /\bMaster(?:'?s)?\s+(?:of|in)\s+[A-Za-z&. ]+?(?=\s*(?:,|\(|\||$|\s[-\u2013\u2014]\s|\s+expected\b|\s+\d{4}))/i,
  /\bdiploma(?:\s+in\s+[A-Za-z&. ]+?(?=\s*(?:,|\(|\||$|\s[-\u2013\u2014]\s|\s+\d{4})))?/i
];
const LEVEL_REGEX = /\b(?:higher secondary|senior secondary|secondary(?: school)?|ssc|hsc|(?:10|12)th|class (?:10|12|x|xii)|intermediate)\b/i;
const LEVEL_LABEL_REGEX = /(?:higher secondary|senior secondary|secondary)(?:\s*\(\s*(?:10|12)th\s*\))?/i;
const INSTITUTE_REGEX = /(university|college|institute|school|academy|polytechnic|vidyalankar|mahavidyalaya)/i;
const PROJECT_ACTION_REGEX = /(developed|built|designed|implemented|deployed|trained|created|engineered|simulated|optimized)/i;
// Same idea, anchored to the start: a sentence that opens with an action verb
// is a bullet, never a title/heading/institution name.
const PROJECT_ACTION_START = /^(?:developed|built|designed|implemented|deployed|trained|created|engineered|simulated|optimi[sz]ed|integrated|improved|collaborated|identified|led|managed|worked|assisted|utili[sz]ed|used|performed|wrote|automated|conducted|analy[sz]ed|researched|maintained|contributed|supported|participated|established|streamlined|reduced|increased|enhanced|debugged|tested|launched|organi[sz]ed|coordinated|presented|spearheaded|architected|configured|migrated|refactored|resolved|delivered|achieved|applied|explored|leveraged|handled|executed|prepared|proposed|revamped|crafted|owned|ran|set up|helped)\b/i;
const ACHIEVEMENT_REGEX = /\b(?:awards?|winner|ranked|rank|achievements?|finalist|hackathon|scholarship|scholar|medal|honou?rs?|1st place|2nd place|3rd place|competition)\b/i;
const PROJECT_META_REGEX = /^(?:tech(?:nologies|\s*stack)?|stack|built with|tools?|github|demo(?:\s*link)?|live(?:\s*demo)?|link|url|repo(?:sitory)?|source(?:\s*code)?)\s*[:\-]/i;
const SOFT_SKILL_SET = new Set([
  "communication",
  "teamwork",
  "leadership",
  "problem solving",
  "critical thinking",
  "adaptability",
  "time management",
  "collaboration",
  "presentation",
  "creativity"
]);

const SKILL_CATEGORIES = {
  "programming languages": ["javascript", "typescript", "python", "java", "c++", "c#", "sql", "html", "css", "go", "kotlin", "swift", "php"],
  "core cs": ["dsa", "dbms", "oops", "data structure", "system design"],
  "web development": ["react", "next.js", "node.js", "express.js", "tailwind css", "bootstrap", "vue.js", "angular", "svelte", "django", "flask", "fastapi", "spring boot", "laravel", "asp.net", "graphql", "rest api", "authentication", "api design", "deployment", "accessibility", "state management"],
  databases: ["mongodb", "mysql", "postgresql", "sql", "firebase", "redis", "nosql", "bigquery", "snowflake"],
  "ai / ml": ["machine learning", "artificial intelligence", "deep learning", "natural language processing", "computer vision", "tensorflow", "pytorch", "scikit-learn", "keras", "opencv", "hugging face", "transformers", "xgboost", "nltk", "spacy", "numpy", "pandas", "matplotlib", "yolo", "blip", "data mining", "data analysis"],
  "mobile": ["react native", "flutter", "android", "ios", "kotlin", "swift"],
  "cloud & devops": ["aws", "gcp", "azure", "docker", "kubernetes", "terraform", "ansible", "jenkins", "ci/cd", "github actions", "gitlab ci", "circleci", "nginx", "linux", "serverless", "cloud architecture", "cost optimization", "monitoring", "vs code"],
  "testing": ["jest", "mocha", "cypress", "selenium", "junit", "pytest"],
  "tools & platforms": ["git", "github", "postman", "power bi", "tableau", "excel", "microsoft excel", "microsoft word", "microsoft powerpoint", "chatgpt", "claude code", "cursor", "jira", "agile", "scrum", "spark", "hadoop", "airflow", "databricks", "looker"],
  security: ["networking", "network security", "penetration testing", "vulnerability assessment", "siem", "cryptography", "incident response", "cloud security", "compliance", "wireshark", "burp suite", "nmap", "metasploit"],
  design: ["ui design", "ux research", "wireframing", "prototyping", "user testing", "design systems", "figma", "adobe xd", "sketch", "canva"]
};

// Which bucket an unrecognised skill falls into when the resume itself
// groups it under a label ("Productivity & Design: ..."). First match wins.
const LABEL_BUCKET_RULES = [
  { test: /language/i, bucket: "programming languages" },
  { test: /core cs|computer science|cs fundamental|fundamental|core subject/i, bucket: "core cs" },
  { test: /\bai\b|\bml\b|machine|deep learning|data science|analytics|\bdata\b/i, bucket: "ai / ml" },
  { test: /database|\bdb\b/i, bucket: "databases" },
  { test: /web|front|back|framework|librar/i, bucket: "web development" },
  { test: /cloud|devops/i, bucket: "cloud & devops" },
  { test: /test/i, bucket: "testing" },
  { test: /security/i, bucket: "security" },
  { test: /design|ui|ux/i, bucket: "design" },
  { test: /tool|platform|productivity|office|software|developer/i, bucket: "tools & platforms" }
];

const HEADING_WORDS = new Set(
  SECTION_RULES.flatMap((rule) => rule.labels.flatMap((label) => normalizeHeaderText(label).split(" "))).concat(["and", "the", "of"])
);

function cleanLine(input = "") {
  return String(input || "")
    // \uF0B7/\uF0A7: Symbol-font bullets that PDF text extraction leaves as private-use glyphs.
    .replace(/[\u2022\u25CF\u25AA\u25E6\u2023\u2219\uF0B7\uF0A7\uF076]/g, "-")
    .replace(/[\t\r]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function toLines(rawText = "") {
  return String(rawText || "")
    .split(/\n/)
    .map(cleanLine)
    .filter(Boolean)
    .filter((line) => !/^--\s*\d+\s+of\s+\d+\s*--$/i.test(line));
}

function normalizeHeaderText(line = "") {
  return String(line || "")
    .toLowerCase()
    .replace(/[:|\-]/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isLikelyHeading(line = "") {
  const trimmed = String(line || "").trim();
  if (!trimmed) return false;
  if (trimmed.length > 55) return false;

  const normalized = normalizeHeaderText(trimmed);
  const words = normalized.split(" ").filter(Boolean);
  if (words.length === 0 || words.length > 6) return false;

  const upperRatio = (trimmed.match(/[A-Z]/g) || []).length / Math.max(trimmed.replace(/[^a-zA-Z]/g, "").length, 1);

  // Title Case ("Work Experience", "Education") is the most common real-world
  // heading style -- far more common than ALL CAPS or a trailing colon, which
  // were previously the only accepted signals. Every alphabetic word starting
  // with a capital, with no sentence-ending punctuation, distinguishes a
  // genuine heading from an ordinary sentence that merely contains a section
  // keyword as a substring (those fail this check, or are already excluded
  // above by the 6-word cap).
  const rawWords = trimmed.split(/\s+/).filter(Boolean);
  const isTitleCase =
    rawWords.length > 0 &&
    rawWords.every((word) => !/[a-zA-Z]/.test(word) || /^[A-Z]/.test(word)) &&
    !/[.!?,;]$/.test(trimmed);

  return upperRatio > 0.65 || /:$/.test(trimmed) || isTitleCase;
}

// A heading is a line made ONLY of section-vocabulary words ("Technical
// Skills", "Education & Qualifications"). Matching on substring instead made
// a project title like "InternAI | AI-Powered Internship Platform" look like
// the Experience heading (it contains "internship") and swallowed every
// project after it.
function detectSection(line = "") {
  const trimmed = String(line || "").trim();
  if (!trimmed || trimmed.length > 45) return null;
  // "Title | tagline", "Role - Company", sentences: never a heading.
  if (/[|\u2013\u2014]|\s-\s|[.!?]$/.test(trimmed)) return null;

  const normalized = normalizeHeaderText(trimmed);
  if (!normalized) return null;
  if (!normalized.split(" ").every((word) => HEADING_WORDS.has(word))) return null;

  for (const rule of SECTION_RULES) {
    const hit = rule.labels.some((label) => {
      const labelNorm = normalizeHeaderText(label);
      return normalized === labelNorm || new RegExp(`\\b${labelNorm}\\b`).test(normalized);
    });
    if (hit) return rule.key;
  }
  return null;
}

function matchDegree(text = "") {
  for (const pattern of DEGREE_PATTERNS) {
    const match = String(text).match(pattern);
    if (match) return match[0].trim();
  }
  return "";
}

function hasPhone(line = "") {
  return [...String(line).matchAll(new RegExp(PHONE_REGEX.source, "g"))].some((m) => {
    const digits = m[0].replace(/\D/g, "").length;
    return digits >= 10 && digits <= 13;
  });
}

// A header line such as "Mumbai, India | +91-... | a@b.com | linkedin.com/... |
// github.com/..." carries two or more contact signals. It must never be
// bucketed as a project just because it contains a link plus other text.
// A line with one signal is only a contact line inside the header block --
// elsewhere "GitHub: github.com/x" is a project's own link line.
function isContactLine(line = "", inHeader = false) {
  const signals = [EMAIL_REGEX.test(line), hasPhone(line), URL_TEST.test(line)].filter(Boolean).length;
  if (signals >= 2) return true;
  if (signals === 1 && inHeader) {
    const rest = line
      .replace(EMAIL_REGEX, " ")
      .replace(new RegExp(PHONE_REGEX.source, "g"), " ")
      .replace(/https?:\/\/\S+|www\.\S+|(?:linkedin\.com|github\.com)\/\S+/gi, " ")
      .replace(/\b(?:e-?mail|phone|mobile|contact|linkedin|github|portfolio)\b\s*:?/gi, " ")
      .replace(/[|,;:\-\u2013\u2014\u2022]/g, " ")
      .trim();
    return rest.split(/\s+/).filter(Boolean).length <= 2;
  }
  return false;
}

// Education signals need to be line-shaped: a degree/institute word inside a
// long bullet ("Built a college management system...") is not an education row.
function looksLikeEducationLine(line = "", current = "") {
  if (BULLET_START.test(line)) return false;
  const text = line.trim();
  if (PROJECT_ACTION_START.test(text)) return false;
  const words = text.split(/\s+/).length;
  if (words > 16 || (/[.]$/.test(text) && words > 8)) return false;
  const degree = matchDegree(text);
  // Inside Projects/Experience a bare institute word ("College Portal | Web
  // App") is a title, not education, unless a degree or year backs it up.
  if ((current === "projects" || current === "experience") && !degree && !YEAR_TEST.test(text)) return false;
  return Boolean(degree || INSTITUTE_REGEX.test(text) || LEVEL_REGEX.test(text));
}

// High-precision signals: distinctive enough (explicit labels, regex-anchored
// vocabulary like degree/institute names, award words) that they're trusted
// to override even a section we're already confidently inside -- this is
// what recovers content that a two-column PDF scrambled out of order.
function classifyLineStrong(line = "", current = "header") {
  const lower = line.toLowerCase();

  if (isContactLine(line, current === "header")) return "header";

  // "Languages:" inside a Skills section lists programming languages; only
  // elsewhere does it mean spoken languages.
  if (/^languages?\s*:/i.test(line)) return current === "skills" ? null : "additional";
  if (ACHIEVEMENT_REGEX.test(line)) return "achievements";

  // A bare contact-info link (e.g. a lone "github.com/username" line near the
  // header) is not a project -- only treat link-bearing lines as project
  // content when there is real descriptive text alongside the link.
  if (/demo\s*link|github\.com|portfolio|behance|dribbble|linkedin\.com/i.test(line)) {
    const withoutLink = line.replace(URL_REGEX, "").replace(/demo\s*link|portfolio|behance|dribbble/i, "").trim();
    if (withoutLink.length > 8) return "projects";
  }
  // Inside Projects a "Tech Stack:" line belongs to that project's own entry.
  if (/tech\s*stack|technologies?\s*:/i.test(line)) return current === "projects" ? null : "skills";
  if (looksLikeEducationLine(line, current)) return "education";
  if (/\b(?:cgpa|gpa|sgpa|semester|aggregate)\b/i.test(line)) return "education";
  if (/(?:percentage|%)/i.test(line) && line.length <= 50 && !PROJECT_ACTION_START.test(line.replace(BULLET_START, ""))) return "education";
  if (/cert|credential|course completion|nptel|coursera|udemy/i.test(lower)) return "certifications";

  const strongExperiencePhrase = /\b(worked at|working at|interned? at|employed at)\b/i.test(lower);
  const experienceLabel = /^(role|position|designation|company|employer|organi[sz]ation)\s*[:\-]/i.test(line);
  if (strongExperiencePhrase || experienceLabel) return "experience";

  return null;
}

// Low-precision signals: a single generic action verb ("developed", "built",
// "designed"...) or a bare keyword shows up constantly inside normal
// Experience/Project bullet prose *regardless* of which section it's really
// in, so these must never override a heading we've already confidently
// detected -- only used to bucket lines in a resume section with no
// detectable heading at all (see splitSections).
function classifyLineWeak(line = "") {
  const lower = line.toLowerCase();
  const hasYear = YEAR_TEST.test(line);
  const experienceKeyword = /internship|experience|responsibilit/i.test(lower);
  if (experienceKeyword && hasYear) return "experience";

  if (/^[A-Z][A-Za-z0-9 '&()+.#/-]{2,70}$/.test(line) && /\b(model|simulator|application|app|system|prediction|dashboard|portal)\b/i.test(line)) return "projects";
  if (PROJECT_ACTION_REGEX.test(line)) return "projects";

  const skillTokens = line
    .split(/[|,;/()]/)
    .map((token) => token.trim())
    .filter(Boolean)
    .map(canonicalSkill)
    .filter(Boolean);
  if (skillTokens.some((token) => KNOWN_SKILLS.has(token))) return "skills";

  return null;
}

// Prose = a real sentence (several lowercase words). Used to recognise the
// un-headed summary paragraph that many one-page resumes put straight under
// the contact line; names, addresses and titles are mostly capitalised words.
function looksLikeProse(line = "") {
  if (BULLET_START.test(line) || PROJECT_ACTION_START.test(line)) return false;
  const words = line.split(/\s+/).filter(Boolean);
  if (words.length < 8) return false;
  return (line.match(/\b[a-z]{2,}\b/g) || []).length >= 6;
}

function splitSections(lines = []) {
  const sections = {
    header: [],
    summary: [],
    skills: [],
    projects: [],
    education: [],
    experience: [],
    certifications: [],
    achievements: [],
    additional: []
  };

  let current = "header";

  for (const line of lines) {
    const section = detectSection(line);
    if (section && isLikelyHeading(line)) {
      current = section;
      continue;
    }

    // Before the first heading, a sentence-like line that is not contact
    // info is the resume's opening summary paragraph.
    // A short tail line ("Scikit-learn.") that finishes an unterminated
    // summary sentence stays with it.
    const summaryOpen = sections.summary.length > 0 && !isSentenceEnd(sections.summary[sections.summary.length - 1]);
    if (current === "header" && !isContactLine(line, true) && (looksLikeProse(line) || (summaryOpen && !BULLET_START.test(line)))) {
      sections.summary.push(line);
      continue;
    }

    // Recover from mixed-order PDFs (e.g. two-column layouts) by semantic
    // reassignment -- but only the high-precision signals get to override a
    // section heading we've already confidently detected. The low-precision
    // "weak" signals (a bare action verb, a bare keyword) exist to bucket
    // lines when there is NO heading at all (poorly-formatted resumes), and
    // must not be allowed to steal lines away from an already-identified
    // section -- e.g. an Experience bullet starting with "Developed..." must
    // stay in Experience, not get stolen into a fabricated Project entry.
    const strong = classifyLineStrong(line, current);
    if (strong) {
      sections[strong].push(line);
      continue;
    }

    if (current === "header" || current === "additional") {
      const weak = classifyLineWeak(line);
      if (weak) {
        sections[weak].push(line);
        continue;
      }
    }

    sections[current].push(line);
  }

  return sections;
}

function extractEmail(text = "") {
  const match = String(text).match(EMAIL_REGEX);
  return match ? match[0].toLowerCase() : "";
}

// Returns the 10-digit national number. The signup flow and profile store
// exactly 10 digits, so a "+91-" country code must not be glued on.
function extractMobile(text = "", lines = []) {
  const toNational = (digits) => {
    if (digits.length === 10) return digits;
    if (digits.length >= 11 && digits.length <= 13) return digits.slice(-10);
    return "";
  };
  const scan = (source) =>
    [...String(source).matchAll(new RegExp(PHONE_REGEX.source, "g"))]
      .map((m) => toNational(m[0].replace(/\D/g, "")))
      .filter(Boolean);

  // The phone number sits in the contact block: look there first so a
  // year-range or score elsewhere can never win.
  const headerHit = scan((lines || []).slice(0, 8).join("\n"))[0];
  if (headerHit) return headerHit;
  return scan(text)[0] || "";
}

function extractLinks(text = "") {
  const links = String(text).match(URL_REGEX) || [];
  return [...new Set(links.map((link) => link.replace(/[.,;|]+$/, "")).map((link) => (link.startsWith("http") ? link : `https://${link}`)))];
}

function extractLocation(lines = []) {
  // Contact lines separate fields with "|": the "City, Country" field is the
  // one segment with a comma and no digits, '@' or link.
  for (const line of lines.slice(0, 8)) {
    if (!isContactLine(line, true)) continue;
    const segment = line
      .split(/\s*[|\u2022\u00B7]\s*/)
      .map((part) => cleanLine(part))
      .find((part) => /^[A-Za-z][A-Za-z .'-]+,\s*[A-Za-z][A-Za-z .'-]+$/.test(part) && !/@|\d/.test(part) && !URL_TEST.test(part) && part.length <= 40);
    if (segment) return segment;
  }

  const cityLine = lines.find((line) => /(mumbai|nagpur|pune|india)/i.test(line) && !INSTITUTE_REGEX.test(line));
  if (!cityLine) return "";
  const match = cityLine.match(/([A-Za-z\s]+,\s*(?:India|Maharashtra|Mumbai|Nagpur|Pune))/i);
  return match ? cleanLine(match[1]) : cleanLine(cityLine);
}

const NAME_NEGATIVE_REGEX = /\b(resume|curriculum vitae|cv|objective|summary|profile|skills|education|experience|projects?|certifications?|achievements|career|contact|address|declaration|internship)\b/i;

// Document titles and bare job titles that regularly sit on line 1-2 of a
// resume and satisfy the generic "2-5 Title Case words" shape but are never
// a person's name. Matched as a *whole line* (after trimming punctuation),
// not a substring, so a real name that happens to contain "Engineer" nowhere
// in it is unaffected.
const NAME_BLOCKLIST = new Set([
  "resume", "curriculum vitae", "cv", "portfolio", "student", "fresher",
  "job seeker", "applicant", "intern", "trainee",
  "software engineer", "software developer", "computer engineer",
  "web developer", "frontend developer", "front end developer",
  "backend developer", "back end developer", "full stack developer",
  "fullstack developer", "data scientist", "data analyst", "data engineer",
  "ui/ux designer", "ui ux designer", "product designer",
  "devops engineer", "cloud engineer", "cybersecurity engineer",
  "security engineer", "ai/ml engineer", "ai engineer", "ml engineer",
  "machine learning engineer", "mobile developer", "android developer",
  "ios developer", "qa engineer", "test engineer", "business analyst",
  "project manager", "product manager", "career objective", "objective",
  "professional summary", "about me", "personal details", "personal information"
]);

function isBlockedNameLine(line = "") {
  const normalized = String(line || "")
    .toLowerCase()
    .replace(/[.,:;|]+$/g, "")
    .trim();
  return NAME_BLOCKLIST.has(normalized);
}

function looksLikeName(line = "") {
  if (!line) return false;
  if (EMAIL_REGEX.test(line) || PHONE_REGEX.test(line) || URL_TEST.test(line)) return false;
  if (YEAR_TEST.test(line)) return false;
  if (NAME_NEGATIVE_REGEX.test(line)) return false;
  if (isBlockedNameLine(line)) return false;
  const words = line.split(/\s+/).filter(Boolean);
  if (words.length < 2 || words.length > 5) return false;
  if (!/^[a-zA-Z.\s'-]+$/.test(line)) return false;
  return true;
}

function normalizeNameToken(value = "") {
  return String(value || "").toLowerCase().replace(/[^a-z]/g, "");
}

// Cross-checks a name candidate against the email local-part and any
// linkedin/github profile slug -- resumes reliably encode the person's name
// in at least one of these, so agreement is strong corroborating evidence.
function nameMatchesContactSignals(candidate = "", email = "", links = []) {
  const nameTokens = candidate.toLowerCase().split(/\s+/).filter((t) => t.length > 1).map(normalizeNameToken).filter(Boolean);
  if (nameTokens.length === 0) return false;

  const emailLocal = String(email || "").split("@")[0]?.toLowerCase() || "";
  const linkSlugs = (links || [])
    .filter((link) => /linkedin\.com|github\.com/i.test(link))
    .map((link) => normalizeNameToken(link.split("/").filter(Boolean).pop() || ""));

  return nameTokens.some((token) => token.length > 2 && (emailLocal.includes(token) || linkSlugs.some((slug) => slug.includes(token))));
}

// Poorly-formatted resumes are often typed all-lowercase or ALL CAPS. Titles
// stay as-is (mixed case is assumed intentional -- e.g. "McDonald").
function normalizeNameCasing(name = "") {
  if (!name) return name;
  const isAllCaps = name === name.toUpperCase() && /[A-Z]/.test(name);
  const isAllLower = name === name.toLowerCase() && /[a-z]/.test(name);
  if (!isAllCaps && !isAllLower) return name;
  return name.replace(/[A-Za-z]+/g, (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase());
}

function looksLikeContactLine(line = "") {
  return Boolean(line) && (EMAIL_REGEX.test(line) || PHONE_REGEX.test(line) || URL_TEST.test(line));
}

// Returns { value, confidence } -- confidence in [0, 1]. Callers must gate
// database writes on a minimum confidence rather than trusting extraction
// blindly (a resume's line 1 is not reliably the candidate's name -- it can
// be a document title, job title, or section header).
function extractFullName(lines = [], email = "", links = []) {
  const candidates = lines.slice(0, 16);

  // Strongest signal: an explicit "Name:" label.
  const labeled = candidates.find((line) => /^name\s*[:\-]\s*.+/i.test(line));
  if (labeled) {
    const value = normalizeNameCasing(cleanLine(labeled.replace(/^name\s*[:\-]\s*/i, "")));
    if (looksLikeName(value)) {
      const boosted = nameMatchesContactSignals(value, email, links);
      return { value, confidence: boosted ? 0.95 : 0.85 };
    }
  }

  const first = candidates[0];
  if (looksLikeName(first)) {
    const strongCasing = first.toUpperCase() === first || /^[A-Z][a-z]+(\s+[A-Z][a-z'.-]+){1,4}$/.test(first);
    // Layout signal: whatever sits directly above the contact block (email
    // phone/links) on line 2 is almost always the candidate's name, even if
    // it wasn't typed in a "proper" case.
    const nextLineIsContact = looksLikeContactLine(candidates[1]);
    if (strongCasing || nextLineIsContact) {
      const value = normalizeNameCasing(first.trim());
      const boosted = nameMatchesContactSignals(value, email, links);
      const base = strongCasing ? 0.6 : 0.5;
      return { value, confidence: boosted ? Math.min(0.9, base + 0.3) : base };
    }
  }

  for (const line of candidates) {
    if (!looksLikeName(line)) continue;
    if (line.toUpperCase() === line || /^[A-Z][a-z]+\s+[A-Z][a-z]+/.test(line)) {
      const value = normalizeNameCasing(line.trim());
      const boosted = nameMatchesContactSignals(value, email, links);
      return { value, confidence: boosted ? 0.75 : 0.45 };
    }
  }

  return { value: "", confidence: 0 };
}

function canonicalSkill(raw = "") {
  const cleaned = String(raw || "")
    .toLowerCase()
    .replace(/[^a-z0-9+.#\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return "";
  return SKILL_ALIASES[cleaned] || cleaned;
}

function displaySkill(skill = "") {
  if (!skill) return "";
  if (DISPLAY_OVERRIDES[skill]) return DISPLAY_OVERRIDES[skill];
  return skill
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

// Splits "a, b (c, d), e" on top-level commas/semicolons/pipes only, so a
// bracketed abbreviation or qualifier stays attached to its skill.
function splitTopLevel(text = "") {
  const parts = [];
  let depth = 0;
  let buffer = "";
  for (const ch of String(text)) {
    if (ch === "(") depth += 1;
    if (ch === ")") depth = Math.max(0, depth - 1);
    if (depth === 0 && /[,;|\u2022]/.test(ch)) {
      parts.push(buffer);
      buffer = "";
      continue;
    }
    buffer += ch;
  }
  parts.push(buffer);
  return parts.map((part) => part.replace(BULLET_START, "").trim()).filter(Boolean);
}

// Turns one listed skill ("Data Structures & Algorithms (DSA)", "Claude
// Code", "React.js") into { key, display }, or null when it is not skill-like.
// Unlisted tools ("Cursor", "Canva") are kept exactly as the student wrote
// them -- the list is the student's own, so it is trusted over KNOWN_SKILLS.
function resolveSkillItem(raw = "") {
  const item = String(raw || "").replace(BULLET_START, "").replace(/^[\s:\u2013\u2014-]+|[\s.:;\u2013\u2014-]+$/g, "").trim();
  if (!item || item.length > 60) return null;
  if (item.split(/\s+/).length > 6 || /[.!?]\s+\S/.test(item)) return null;
  if (/^\d+(?:\.\d+)?$/.test(item)) return null;

  const loose = item.toLowerCase().replace(/&/g, " and ").replace(/[()]/g, " ").replace(/\s+/g, " ").trim();
  const bracketed = item.match(/\(\s*([A-Za-z]{2,8})\s*\)\s*$/);
  const abbreviation = bracketed ? bracketed[1].toLowerCase() : "";

  let key = SKILL_ALIASES[loose] || "";
  if (!key && abbreviation && (SKILL_ALIASES[abbreviation] || KNOWN_SKILLS.has(abbreviation))) {
    key = SKILL_ALIASES[abbreviation] || abbreviation;
  }
  if (!key) {
    const canonical = canonicalSkill(item);
    key = KNOWN_SKILLS.has(canonical) ? canonical : "";
  }

  if (key) return { key, display: displaySkill(key) };

  const display = /[A-Z]/.test(item) ? item : displaySkill(item.toLowerCase());
  return { key: loose, display };
}

function bucketFromLabel(label = "") {
  const rule = LABEL_BUCKET_RULES.find((entry) => entry.test.test(label));
  return rule ? rule.bucket : "";
}

// Parses "Label: a, b, c" (or a bare "a, b, c") skill lines into entries
// carrying the resume's own label, so skills the app has never heard of still
// land in a sensible group.
// `strict` (lines borrowed from Projects/Additional, which may be prose)
// keeps only skills the app already knows, so sentence fragments never become skills.
function parseSkillLine(line = "", { strict = false } = {}) {
  const text = line.replace(BULLET_START, "").trim();
  if (!text) return [];

  let label = "";
  let list = text;
  const colon = text.indexOf(":");
  if (colon > 0 && colon <= 40 && !/[,;|]/.test(text.slice(0, colon)) && text.slice(0, colon).split(/\s+/).length <= 6) {
    label = text.slice(0, colon).trim();
    list = text.slice(colon + 1);
  }
  if (list.split(/\s+/).length > 40) return [];

  return splitTopLevel(list)
    .map((part) => resolveSkillItem(part))
    .filter((entry) => entry && (!strict || KNOWN_SKILLS.has(entry.key)))
    .map((entry) => ({ ...entry, label }));
}

function isProgrammingLanguageList(values = []) {
  const items = values.map((value) => resolveSkillItem(value)).filter(Boolean);
  return items.length > 0 && items.every((entry) => KNOWN_SKILLS.has(entry.key));
}

function extractSkills(rawText = "", sections = {}, extraSource = "") {
  const borrowedLines = [
    ...((sections.projects || []).filter((line) => /tech\s*stack|using|technologies?/i.test(line))),
    ...((sections.additional || []).filter((line) => /skill|tech/i.test(line))),
    // "Languages: Python, Java" outside a Skills section is a skills list, not spoken languages.
    ...((sections.additional || []).filter((line) => {
      const match = line.match(/^languages?\s*:\s*(.+)$/i);
      return match ? isProgrammingLanguageList(splitTopLevel(match[1])) : false;
    }))
  ];

  const entries = new Map();
  const collect = (line, options) => {
    for (const entry of parseSkillLine(line, options)) {
      if (!entries.has(entry.key)) entries.set(entry.key, entry);
    }
  };
  for (const line of sections.skills || []) collect(line);
  for (const line of borrowedLines) collect(line, { strict: true });

  // Skills named in prose (summary, project bullets) but absent from the
  // Skills section. Generic English-word skills are excluded here.
  const fullText = `${rawText}\n${extraSource}`.toLowerCase();
  for (const skill of KNOWN_SKILLS) {
    if (entries.has(skill) || GENERIC_PRACTICE_SKILLS.has(skill)) continue;
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp(`(?<![A-Za-z0-9+#.])${escaped}(?![A-Za-z0-9+#])`, "i").test(fullText)) {
      entries.set(skill, { key: skill, display: displaySkill(skill), label: "" });
    }
  }

  // "Microsoft Excel" supersedes a bare "Excel" found by the text scan.
  if (entries.has("microsoft excel")) entries.delete("excel");

  const sorted = [...entries.values()].sort((a, b) => a.display.localeCompare(b.display));
  return {
    skills: sorted.map((entry) => entry.display),
    labelBuckets: new Map(sorted.filter((entry) => entry.label).map((entry) => [entry.display, bucketFromLabel(entry.label)]))
  };
}

// Joins wrapped lines, gluing a trailing hyphen to the next word
// ("problem-" + "solving" -> "problem-solving").
function joinWrapped(lines = []) {
  return lines.reduce((acc, line) => {
    const text = String(line || "").trim();
    if (!text) return acc;
    if (!acc) return text;
    return /[A-Za-z]-$/.test(acc) ? `${acc}${text}` : `${acc} ${text}`;
  }, "");
}

function extractSummary(sections = {}, lines = []) {
  const explicit = (sections.summary || []).map((line) => line.replace(BULLET_START, "").trim()).filter((line) => line && !isContactLine(line));
  if (explicit.length > 0) {
    const joined = joinWrapped(explicit);
    if (joined.length >= 30) return joined.slice(0, 900).trim();
  }

  const candidate = lines.find((line) => {
    if (line.length < 60) return false;
    if (detectSection(line)) return false;
    if (EMAIL_REGEX.test(line) || PHONE_REGEX.test(line)) return false;
    if (/project|github|cgpa|college|university|certification/i.test(line)) return false;
    return /objective|summary|profile|about|seeking|aspiring|motivated|detail-oriented|career/i.test(line);
  });
  return candidate ? cleanLine(candidate) : "";
}

function splitBlocks(lines = []) {
  const blocks = [];
  let current = [];

  const flush = () => {
    if (current.length > 0) {
      blocks.push(current);
      current = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.replace(/^[-*]\s+|^\d+[.)]\s+/, "").trim();
    if (!line) continue;

    // A genuine block title is short and never contains sentence-ending
    // punctuation followed by more words -- "E-commerce Platform" qualifies,
    // but a wrapped description line like "Stripe payment integration.
    // github.com/..." must NOT be mistaken for a new title just because it
    // happens to start with a capitalized word after the mid-sentence period.
    const looksLikeMidSentenceContinuation = /[.!?]\s+\S/.test(line);
    const startNew =
      (/^[A-Z][A-Za-z0-9 '&()+.#/-]{2,70}$/.test(line) &&
        !PROJECT_ACTION_REGEX.test(line) &&
        !/tech stack|demo link/i.test(line) &&
        !looksLikeMidSentenceContinuation) ||
      /^project\s*[:\-]/i.test(line);

    if (startNew && current.length > 0) flush();
    current.push(line);
  }

  flush();
  return blocks;
}

function isSentenceEnd(line = "") {
  return /[.!?]["')\]]?$/.test(String(line).trim());
}

// Groups the lines of a Projects/Experience section into entries:
// { header, bullets[] }. A header is a short non-bullet line that starts a
// new entry; bullets (marked, or unmarked sentences as in DOCX text) hang
// under it; a line that continues a wrapped sentence is glued to the bullet
// above it. Handles "Title | Tagline" and "Role - Company  Mon YYYY - Mon
// YYYY" headers, which a pure capitalised-short-line rule cannot.
function groupEntries(sourceLines = []) {
  const entries = [];
  let current = null;
  let previous = "";

  const ensure = () => {
    if (!current) {
      current = { header: "", bullets: [] };
      entries.push(current);
    }
    return current;
  };

  for (const raw of sourceLines) {
    const marked = BULLET_START.test(raw);
    const text = raw.replace(BULLET_START, "").trim();
    if (!text) continue;

    if (marked) {
      ensure().bullets.push(text);
      previous = text;
      continue;
    }

    // "Apr 2026 - Jun 2026" alone on a line (PDF column wrap) belongs to the header above.
    if (current && !current.date && new RegExp(`^\\(?\\s*${DATE_POINT_PATTERN}\\s*(?:-|\\u2013|\\u2014|to)\\s*${DATE_END_PATTERN}\\s*\\)?$`, "i").test(text)) {
      current.date = text;
      continue;
    }

    const midSentence = Boolean(previous) && !isSentenceEnd(previous);
    const startsLower = /^[a-z]/.test(text);
    const isMeta = PROJECT_META_REGEX.test(text);
    const shortHeader = text.split(/\s+/).length <= 14 && text.length <= 110;
    // "Name | tagline" and lines carrying a date range are headers even when
    // the bullet above forgot its full stop.
    const forcedHeader = !startsLower && !isMeta && shortHeader && (/^[^|]{2,60}\s\|\s[^|]{2,80}$/.test(text) || DATE_RANGE_REGEX.test(text)) && !PROJECT_ACTION_START.test(text);
    const looksTitle =
      !startsLower &&
      !midSentence &&
      !isMeta &&
      !isSentenceEnd(text) &&
      !PROJECT_ACTION_START.test(text) &&
      shortHeader;

    if (looksTitle || forcedHeader || /^project\s*[:\-]/i.test(text)) {
      current = { header: text.replace(/^project\s*[:\-]?\s*/i, ""), bullets: [] };
      entries.push(current);
      previous = "";
      continue;
    }

    const entry = ensure();
    // "Tech Stack: ..." / "GitHub: ..." lines are single-line metadata: never glued to a neighbour.
    const lastBullet = entry.bullets[entry.bullets.length - 1];
    if (lastBullet !== undefined && !isMeta && !PROJECT_META_REGEX.test(lastBullet) && (startsLower || midSentence)) {
      entry.bullets[entry.bullets.length - 1] = joinWrapped([entry.bullets[entry.bullets.length - 1], text]);
    } else {
      entry.bullets.push(text);
    }
    previous = text;
  }

  return entries.filter((entry) => entry.header || entry.bullets.length > 0);
}

function extractTechStack(text = "") {
  const found = new Set();
  const lower = String(text || "").toLowerCase();

  for (const skill of KNOWN_SKILLS) {
    if (GENERIC_PRACTICE_SKILLS.has(skill)) continue;
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp(`(?<![A-Za-z0-9+#.])${escaped}(?![A-Za-z0-9+#])`, "i").test(lower)) {
      found.add(displaySkill(skill));
    }
  }

  return [...found].sort((a, b) => a.localeCompare(b));
}

// A bare contact-info link (no descriptive text beyond the URL itself) is
// never a project on its own -- guards the "additional"/"profiles" bucket
// where a lone github/portfolio link commonly lives.
function hasSubstanceBeyondLink(line = "") {
  return line.replace(URL_REGEX, "").trim().length > 8;
}

const PROJECT_LINK_REGEX = /https?:\/\/[^\s)]+|www\.[^\s)]+|github\.com\/[^\s)]+/gi;
const PROJECT_LINK_TEST = /https?:\/\/|www\.|github\.com\//i;

function parseProjectEntry(entry, index) {
  // "InternAI | AI-Powered Internship Platform | github.com/x": first part is
  // the name, the first non-link remainder its tagline.
  const parts = entry.header.split(/\s*\|\s*/).map((part) => part.trim()).filter(Boolean);
  let title = parts[0] || "";
  let tagline = parts.slice(1).find((part) => !PROJECT_LINK_TEST.test(part) && !PROJECT_META_REGEX.test(part)) || "";
  if (parts.length === 1) {
    const dashed = title.split(/\s+[-\u2013\u2014]\s+/);
    if (dashed.length > 1) {
      title = dashed[0].trim();
      tagline = dashed.slice(1).join(" - ").trim();
    }
  }

  const metaLines = entry.bullets.filter((bullet) => PROJECT_META_REGEX.test(bullet));
  const bullets = entry.bullets.filter((bullet) => !PROJECT_META_REGEX.test(bullet));
  const combined = [entry.header, ...entry.bullets].join(" ");

  const links = (combined.match(PROJECT_LINK_REGEX) || []).map((link) => link.replace(/[.,;|]+$/, "")).map((link) => (link.startsWith("http") ? link : `https://${link}`));
  const githubLink = links.find((link) => /github\.com/i.test(link)) || "";
  const demoLink = links.find((link) => !/github\.com/i.test(link)) || githubLink || "";

  // An explicit "Tech Stack: ..." wins over guessing from the prose.
  const explicit = [...metaLines, entry.header, ...bullets]
    .map((line) => line.match(/(?:tech(?:nologies|\s*stack)?|stack|built with)\s*:\s*([^\n]+)/i))
    .find(Boolean);
  const techStack = explicit
    ? [...new Set(splitTopLevel(explicit[1]).map((item) => resolveSkillItem(item)).filter(Boolean).map((item) => item.display))]
    : extractTechStack([title, tagline, ...bullets].join(" "));

  const description = bullets.length > 0 ? bullets.join("\n") : "";
  if (!title || title.length < 3 || PROJECT_ACTION_START.test(title)) title = `Project ${index + 1}`;

  return {
    title: cleanLine(title),
    tagline: cleanLine(tagline),
    description,
    techStack,
    githubLink,
    demoLink
  };
}

function extractProjects(sections = {}) {
  const projectLines = [
    ...(sections.projects || []),
    ...((sections.additional || []).filter((line) => /demo\s*link|github\.com|deployed|developed|built|model|simulator|prediction/i.test(line) && hasSubstanceBeyondLink(line) && !isContactLine(line))),
    ...((sections.education || []).filter((line) => /demo\s*link|deployed|developed|built|trained|model|simulator|prediction/i.test(line) && !isContactLine(line)))
  ];

  if (projectLines.length === 0) return [];

  return groupEntries(projectLines)
    .slice(0, 12)
    .map((entry, index) => parseProjectEntry(entry, index))
    .filter((item) => item.title || item.description)
    .filter((item, idx, arr) => arr.findIndex((cmp) => cmp.title === item.title) === idx);
}

function extractGrade(text = "") {
  const labeled = text.match(/\b(?:cgpa|gpa|sgpa|grade|percentage|percent|aggregate)\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*(?:\/\s*\d+(?:\.\d+)?)?\s*%?/i);
  if (labeled) return labeled;
  return text.match(/\b(\d{2}(?:\.\d+)?)\s*%/);
}

// Pulls years out of an education line. "2021 - 2023" -> start+end,
// "Expected May 2027" / "Till 2021" -> end only (a lone year is a finish
// year, never also a start year). Returns the line with the dates removed.
function extractEducationDates(text = "") {
  const yearRange = text.match(/\b((?:19|20)\d{2})\s*(?:-|\u2013\u2014|\u2013|\u2014|to)\s*((?:19|20)\d{2}|present|current|ongoing)\b/i);
  if (yearRange) {
    const end = /^\d{4}$/.test(yearRange[2]) ? yearRange[2] : "";
    return { startYear: yearRange[1], endYear: end, rest: text.replace(yearRange[0], " ") };
  }
  const monthRange = text.match(DATE_RANGE_REGEX);
  if (monthRange) {
    const start = (monthRange[1].match(YEAR_REGEX) || [""])[0];
    const end = (monthRange[2].match(YEAR_REGEX) || [""])[0];
    return { startYear: start, endYear: end, rest: text.replace(monthRange[0], " ") };
  }
  const single = text.match(SINGLE_DATE_REGEX);
  if (single) {
    const year = (single[1].match(YEAR_REGEX) || [""])[0];
    const isStart = /^\(?\s*(?:since)\b/i.test(single[0].trim());
    return { startYear: isStart ? year : "", endYear: isStart ? "" : year, rest: text.replace(single[0], " ") };
  }
  return { startYear: "", endYear: "", rest: text };
}

// One education line -> { institution, degree, branch, grade, years }. Covers
// "Institution - B.E., Branch  Expected 2027", "Institution - Higher
// Secondary (12th)  2021 - 2023" and "B.Tech Branch, Institution, 2022 - 2026,
// CGPA: 8.5".
function parseEducationLine(line = "") {
  const original = line.replace(BULLET_START, "").trim();
  const gradeMatch = extractGrade(original);
  let text = gradeMatch ? original.replace(gradeMatch[0], " ") : original;
  const dates = extractEducationDates(text);
  text = dates.rest
    .replace(/\(\s*\)/g, " ")
    .replace(/\s+/g, " ")
    .replace(/(?:\s*[,;|\u2013\u2014-])+\s*$/, "")
    .trim();

  let parts = text.split(/\s+[-\u2013\u2014|]\s+/).map((part) => part.trim()).filter(Boolean);
  // No spaced dash: "B.Tech Computer Science, ABC University" is comma-separated.
  if (parts.length === 1 && text.includes(",")) {
    parts = text.split(/\s*,\s*/).map((part) => part.trim()).filter(Boolean);
  }
  const institution = parts.find((part) => INSTITUTE_REGEX.test(part)) || "";
  const qualification = parts.filter((part) => part !== institution).join(", ");

  let degree = "";
  let branch = "";
  const degreeToken = matchDegree(qualification);
  const levelToken = qualification.match(LEVEL_LABEL_REGEX);
  if (degreeToken) {
    degree = degreeToken.replace(/,+$/, "");
    const after = qualification
      .slice(qualification.indexOf(degreeToken) + degreeToken.length)
      .replace(/^[\s,:\u2013\u2014-]*(?:(?:in|of)\s+)?/i, "")
      .split(/[,(]/)[0]
      .trim();
    const bachelorBranch = degreeToken.match(/^(?:Bachelor|Master)(?:'?s)?\s+(?:of|in)\s+(.+)$/i);
    const candidate = bachelorBranch ? bachelorBranch[1].trim() : after;
    if (candidate && candidate.split(/\s+/).length <= 6) branch = cleanLine(candidate);
  } else if (levelToken) {
    degree = cleanLine(levelToken[0]);
  } else if (institution && qualification) {
    degree = cleanLine(qualification);
  }

  return {
    institution: cleanLine(institution),
    degree: cleanLine(degree),
    branch,
    grade: gradeMatch ? cleanLine(gradeMatch[1]) : "",
    startYear: dates.startYear,
    endYear: dates.endYear
  };
}

function extractEducation(sections = {}) {
  const source = [...(sections.education || []), ...(sections.additional || []).filter((line) => /cgpa|%|semester|higher secondary|secondary/i.test(line))];
  if (source.length === 0) return [];

  const items = [];
  let current = null;

  const flush = () => {
    if (!current) return;
    if (current.degree || current.institution || current.grade || current.startYear || current.endYear) {
      items.push({ ...current, raw: current.raw.filter(Boolean).join(" | ") });
    }
    current = null;
  };

  for (const line of source) {
    if (/demo\s*link|developed|built|trained|model|simulator|prediction/i.test(line)) continue;
    if (/detail-oriented|proven ability|eager to|data-driven/i.test(line)) continue;

    const info = parseEducationLine(line);
    const hasInstitution = Boolean(info.institution);
    const hasQualification = Boolean(info.degree);

    // CGPA / date-only lines hang under the entry above them.
    if (!hasInstitution && !hasQualification) {
      if (!current) continue;
      current.raw.push(line);
      if (!current.grade && info.grade) current.grade = info.grade;
      if (!current.startYear && info.startYear) current.startYear = info.startYear;
      if (!current.endYear && info.endYear) current.endYear = info.endYear;
      continue;
    }

    // Institution on one line and degree on the next (or vice versa) is ONE
    // entry; a line that carries both -- or a second institution -- starts a new one.
    const completesCurrent =
      current &&
      ((hasInstitution && !current.institution && !hasQualification) || (hasQualification && !current.degree && !hasInstitution));

    if (completesCurrent) {
      current.raw.push(line);
      current.institution = current.institution || info.institution;
      current.degree = current.degree || info.degree;
      current.branch = current.branch || info.branch;
      current.grade = current.grade || info.grade;
      current.startYear = current.startYear || info.startYear;
      current.endYear = current.endYear || info.endYear;
      continue;
    }

    flush();
    current = { ...info, raw: [line] };
  }
  flush();

  return items
    .map((item) => ({ ...item, graduationYear: item.endYear || item.startYear || "" }))
    .filter((item) => !/competition|innovation lounge|hackathon/i.test(item.raw))
    .filter((item) => !/detail-oriented|proven ability|student at/i.test(item.raw))
    .filter((item, idx, arr) => arr.findIndex((cmp) => cmp.raw === item.raw) === idx);
}

function splitTechnicalAndSoftSkills(skillList = []) {
  const technical = [];
  const soft = [];
  for (const skill of skillList) {
    const normalized = canonicalSkill(skill);
    if (!normalized) continue;
    if (SOFT_SKILL_SET.has(normalized)) soft.push(displaySkill(normalized));
    else technical.push(skill);
  }
  return {
    technicalSkills: [...new Set(technical)],
    softSkills: [...new Set(soft)]
  };
}

function categorizeSkills(skillList = [], labelBuckets = new Map()) {
  const groups = {};
  const add = (category, display) => {
    groups[category] = groups[category] || [];
    if (!groups[category].includes(display)) groups[category].push(display);
  };

  for (const display of skillList) {
    const resolved = resolveSkillItem(display);
    const key = resolved ? resolved.key : canonicalSkill(display);
    let placed = false;
    for (const [category, tokens] of Object.entries(SKILL_CATEGORIES)) {
      if (tokens.includes(key)) {
        add(category, display);
        placed = true;
      }
    }
    if (!placed) add(labelBuckets.get(display) || "other", display);
  }
  return groups;
}

function extractCertifications(sections = {}) {
  const lines = [
    ...(sections.certifications || []),
    ...((sections.additional || []).filter((line) => /cert|credential|course completion|workshop/i.test(line)))
  ];

  if (lines.length === 0) return [];

  return splitBlocks(lines)
    .slice(0, 12)
    .map((block) => {
      const text = block.join(" ");
      const years = text.match(YEAR_REGEX) || [];
      const issuer = (text.match(/coursera|udemy|nptel|edx|google|microsoft|aws|meta|ibm|oracle|linkedin/i) || [""])[0];
      return {
        name: text.replace(/(?:19|20)\d{2}/g, "").trim(),
        issuer,
        year: years[years.length - 1] || "",
        raw: text
      };
    })
    .filter((item) => item.name || item.raw);
}

// Compact "Apr 2026 - Jun 2026" from whatever spacing/dash the resume used.
function formatDateRange(match) {
  return `${match[1].replace(/\s+/g, " ").trim()} - ${match[2].replace(/\s+/g, " ").trim()}`;
}

function parseExperienceEntry(entry) {
  const headerText = [entry.header, entry.date].filter(Boolean).join(" ");
  let duration = "";
  let rest = headerText;

  const range = headerText.match(DATE_RANGE_REGEX);
  if (range) {
    duration = formatDateRange(range);
    rest = headerText.replace(range[0], " ");
  } else {
    const single = headerText.match(SINGLE_DATE_REGEX);
    if (single) {
      duration = single[1].replace(/\s+/g, " ").trim();
      rest = headerText.replace(single[0], " ");
    }
  }
  rest = rest.replace(/\(\s*\)/g, " ").replace(/\s+/g, " ").replace(/(?:\s*[,;|\u2013\u2014-])+\s*$/, "").trim();

  // "Role - Company", "Role at Company", "Role | Company", else "Role, Company".
  let pieces = rest.split(/\s+[-\u2013\u2014|@]\s+|\s+at\s+/i).map((part) => part.trim()).filter(Boolean);
  if (pieces.length === 1) pieces = rest.split(/\s*,\s+/).map((part) => part.trim()).filter(Boolean);

  const bullets = entry.bullets.filter((bullet) => !PROJECT_META_REGEX.test(bullet));
  return {
    role: pieces[0] || "",
    company: pieces.slice(1).join(", "),
    duration,
    description: bullets.length > 0 ? bullets.join("\n") : rest
  };
}

function extractExperience(sections = {}) {
  const lines = sections.experience || [];
  if (lines.length === 0) return [];

  return groupEntries(lines)
    .slice(0, 12)
    .map(parseExperienceEntry)
    .filter((item) => item.role || item.company || item.description);
}

function extractAchievementsAndLanguages(sections = {}) {
  const lines = [...(sections.achievements || []), ...(sections.additional || []), ...(sections.education || [])];

  const achievements = [];
  const languages = [];

  for (const raw of lines) {
    const line = raw.replace(/^[-*]\s*/, "").trim();
    if (!line) continue;

    if (/^languages?\s*:/i.test(line)) {
      const values = line
        .split(":")
        .slice(1)
        .join(":")
        .split(/[|,;/]/)
        .map((item) => cleanLine(item))
        .filter(Boolean);
      // A list of programming languages is skills content (see extractSkills).
      if (!isProgrammingLanguageList(values)) languages.push(...values);
      continue;
    }

    if (ACHIEVEMENT_REGEX.test(line)) {
      achievements.push(line);
    }
  }

  return {
    achievements: [...new Set(achievements)].slice(0, 20),
    languages: [...new Set(languages)].slice(0, 20)
  };
}

function parserDebugSnapshot(sections = {}, parsed = {}, rawText = "") {
  return {
    rawPreview: String(rawText || "").split(/\n/).slice(0, 60),
    sectionCounts: Object.fromEntries(Object.entries(sections).map(([key, value]) => [key, Array.isArray(value) ? value.length : 0])),
    extractionCounts: {
      skills: parsed.skills?.length || 0,
      projects: parsed.projects?.length || 0,
      education: parsed.education?.length || 0,
      certifications: parsed.certifications?.length || 0,
      experience: parsed.experience?.length || 0,
      achievements: parsed.achievements?.length || 0,
      languages: parsed.languages?.length || 0,
      links: parsed.links?.length || 0
    },
    sectionPreview: Object.fromEntries(
      Object.entries(sections).map(([key, value]) => [key, Array.isArray(value) ? value.slice(0, 12) : []])
    )
  };
}

function structuredResumeParse(text = "") {
  const rawText = String(text || "");
  const lines = toLines(rawText);
  const sections = splitSections(lines);

  const projects = extractProjects(sections);
  const projectText = projects.map((project) => `${project.title} ${project.tagline} ${project.description} ${project.techStack.join(" ")}`).join("\n");
  const skillResult = extractSkills(rawText, sections, projectText);
  const skills = skillResult.skills;
  const education = extractEducation(sections);
  const certs = extractCertifications(sections);
  const experience = extractExperience(sections);
  const { achievements, languages } = extractAchievementsAndLanguages(sections);
  const email = extractEmail(rawText);
  const links = extractLinks(rawText);
  const nameResult = extractFullName(lines, email, links);

  const parsed = {
    fullName: nameResult.value,
    fullNameConfidence: nameResult.confidence,
    email,
    mobile: extractMobile(rawText, lines),
    location: extractLocation(lines),
    summary: extractSummary(sections, lines),
    skills,
    projects,
    education,
    certifications: certs,
    experience,
    achievements,
    languages,
    links
  };
  const splitSkills = splitTechnicalAndSoftSkills(parsed.skills || []);
  parsed.technicalSkills = splitSkills.technicalSkills;
  parsed.softSkills = splitSkills.softSkills;
  parsed.skillCategories = categorizeSkills(parsed.skills || [], skillResult.labelBuckets);

  // Future integration point: replace/augment this with Gemini/OpenAI structured extraction.
  if (process.env.RESUME_PARSER_DEBUG === "true") {
    const snapshot = parserDebugSnapshot(sections, parsed, rawText);
    // eslint-disable-next-line no-console
    console.log("[resume-parser] debug", JSON.stringify(snapshot));
  }

  return parsed;
}

module.exports = {
  structuredResumeParse,
  canonicalSkill,
  displaySkill,
  parserDebugSnapshot
};
