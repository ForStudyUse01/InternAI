const HiringScoringTemplate = require("../../src/models/HiringScoringTemplate");
const {
  DEFAULT_TEMPLATES,
  listActiveTemplates
} = require("../../src/modules/ats-scoring/services/hiring-scoring-config.service");

// Regression test for a real bug: seeding ran countDocuments() then insertMany(),
// so two requests hitting an empty collection both inserted and the second one
// failed with E11000 on the unique roleKey index.
describe("Hiring scoring templates — first-load seeding", () => {
  test("concurrent first requests all succeed and seed each default once", async () => {
    // Open several pool connections first, like a running server has. On a cold
    // pool the calls below queue behind one another and the race never happens.
    await Promise.all(Array.from({ length: 5 }, () => HiringScoringTemplate.countDocuments()));

    const results = await Promise.all([listActiveTemplates(), listActiveTemplates(), listActiveTemplates()]);

    for (const templates of results) {
      expect(templates).toHaveLength(DEFAULT_TEMPLATES.length);
    }
    expect(await HiringScoringTemplate.countDocuments()).toBe(DEFAULT_TEMPLATES.length);
  });
});
