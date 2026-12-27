const { intentFromRules, parseListings, buildQueries, matchedSkills } = require("../../src/modules/students/services/job-scout.service");

// Trimmed copy of one card from LinkedIn's public search markup.
const CARD = `<li>
  <div class="base-card" data-entity-urn="urn:li:jobPosting:4505172457">
    <a class="base-card__full-link" href="https://in.linkedin.com/jobs/view/x-4505172457?trackingId=abc"></a>
    <h3 class="base-search-card__title">
      React &amp; Node Intern
    </h3>
    <h4 class="base-search-card__subtitle"><a href="#">Acme &#39;Labs&#39;</a></h4>
    <span class="job-search-card__location">Pune, India</span>
    <time class="job-search-card__listdate" datetime="2026-12-22">3 days ago</time>
  </div>
</li>`;

describe("job scout: listing parser", () => {
  test("reads a card and builds a link without tracking parameters", () => {
    expect(parseListings(CARD)).toEqual([
      {
        id: "4505172457",
        title: "React & Node Intern",
        company: "Acme 'Labs'",
        location: "Pune, India",
        postedAt: "2026-12-22",
        url: "https://www.linkedin.com/jobs/view/4505172457"
      }
    ]);
  });

  test("returns nothing for a page without job cards", () => {
    expect(parseListings("<html><li>Sign in</li></html>")).toEqual([]);
    expect(parseListings("")).toEqual([]);
  });
});

describe("job scout: message rules", () => {
  test.each([
    ["Recent Jobs", "search"],
    ["new jobs", "search"],
    ["any openings today?", "search"],
    ["what have you got for me?", "search"],
    ["any opportunities", "search"],
    ["anything new?", "search"],
    ["new", "new"],
    ["New!", "new"],
    ["start over", "new"],
    ["I want to change my skills", "new"],
    ["new search", "new"],
    ["hello there", null]
  ])("%s", (text, intent) => {
    expect(intentFromRules(text)).toBe(intent);
  });
});

describe("job scout: queries and matches", () => {
  test("internship searches say intern once", () => {
    expect(buildQueries({ roles: ["Frontend intern", "Data analyst"], skills: ["React"], jobType: "internship" })).toEqual([
      "Frontend intern",
      "Data analyst intern",
      "React intern"
    ]);
  });

  test("falls back to skills when no role was chosen", () => {
    expect(buildQueries({ roles: [], skills: ["Java", "SQL", "AWS", "Git"], jobType: "any" })).toEqual(["Java", "SQL", "AWS"]);
  });

  test("matches whole skills, including ones with symbols", () => {
    expect(matchedSkills("Senior C++ / .NET Developer", ["C", "C++", ".NET", "Java"])).toEqual(["C++", ".NET"]);
    expect(matchedSkills("JavaScript Engineer", ["Java"])).toEqual([]);
  });
});
