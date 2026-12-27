const request = require("supertest");
const app = require("../../src/app");
const { createInternWithProfile, createCompanyWithProfile, authHeader } = require("../helpers/factories");

const CARD = `<li><div data-entity-urn="urn:li:jobPosting:111"><h3 class="base-search-card__title">React Intern</h3></div></li>`;
const BASE = "/api/intern/job-scout";

// LinkedIn and the model are never really called from tests.
let fetchSpy;
beforeEach(() => {
  fetchSpy = jest.spyOn(global, "fetch").mockImplementation(async (url) => {
    if (String(url).includes("linkedin.com")) return new Response(CARD, { status: 200 });
    throw new Error("offline");
  });
});
afterEach(() => fetchSpy.mockRestore());

describe("Job scout API", () => {
  test("is closed to signed-out users and to companies", async () => {
    expect((await request(app).get(BASE)).status).toBe(401);
    const { user: companyUser } = await createCompanyWithProfile();
    expect((await request(app).get(BASE).set(authHeader(companyUser))).status).toBe(403);
  });

  test("asks for details before the first search", async () => {
    const { user } = await createInternWithProfile();
    const res = await request(app).post(`${BASE}/message`).set(authHeader(user)).send({ text: "recent jobs" });
    expect(res.body.data).toEqual({ intent: "new" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  test("keeps earlier answers and searches with the chosen one", async () => {
    const { user } = await createInternWithProfile();
    const save = (body) => request(app).post(`${BASE}/profiles`).set(authHeader(user)).send(body);

    expect((await save({ roles: [], skills: [] })).status).toBe(400);
    const first = await save({ skills: ["React"], jobType: "internship", location: "Pune" });
    expect(first.status).toBe(201);
    const second = await save({ skills: ["Python"], jobType: "nonsense" });
    expect(second.body.data.profiles.map((profile) => profile.skills[0])).toEqual(["Python", "React"]);
    expect(second.body.data.profiles[0].jobType).toBe("any");

    const oldId = first.body.data.activeProfileId;
    const switched = await request(app).put(`${BASE}/active/${oldId}`).set(authHeader(user));
    expect(switched.body.data.activeProfileId).toBe(oldId);

    const res = await request(app).post(`${BASE}/message`).set(authHeader(user)).send({ text: "Recent jobs" });
    expect(res.status).toBe(200);
    expect(res.body.data.jobs).toEqual([
      expect.objectContaining({ title: "React Intern", matched: ["React"], url: "https://www.linkedin.com/jobs/view/111" })
    ]);
    expect(res.body.data.postsUrl).toContain("linkedin.com/search/results/content");
  });

  test("one user cannot use another user's saved search", async () => {
    const { user: owner } = await createInternWithProfile();
    const { user: other } = await createInternWithProfile();
    const saved = await request(app).post(`${BASE}/profiles`).set(authHeader(owner)).send({ skills: ["Go"] });
    const res = await request(app).put(`${BASE}/active/${saved.body.data.activeProfileId}`).set(authHeader(other));
    expect(res.status).toBe(404);
  });

  test("answers with help when a message is not understood", async () => {
    const { user } = await createInternWithProfile();
    const res = await request(app).post(`${BASE}/message`).set(authHeader(user)).send({ text: "hello there" });
    expect(res.body.data.intent).toBe("help");
  });
});
