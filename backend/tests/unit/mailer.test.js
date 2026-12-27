const { sendEmail } = require("../../src/shared/services/mailer.service");

const mail = { to: "student@example.com", subject: "Your code", text: "123456" };

describe("sending through Brevo when a key is set", () => {
  const saved = { ...process.env };
  const realFetch = global.fetch;

  beforeEach(() => {
    process.env.BREVO_API_KEY = "test-key";
    process.env.EMAIL_FROM = "sender@example.com";
  });

  afterEach(() => {
    process.env = { ...saved };
    global.fetch = realFetch;
  });

  test("posts the message over HTTPS", async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true });

    await expect(sendEmail(mail)).resolves.toEqual({ delivered: true });

    const [url, options] = global.fetch.mock.calls[0];
    const body = JSON.parse(options.body);
    expect(url).toBe("https://api.brevo.com/v3/smtp/email");
    expect(options.headers["api-key"]).toBe("test-key");
    expect(body.sender.email).toBe("sender@example.com");
    expect(body.to).toEqual([{ email: "student@example.com" }]);
    expect(body.textContent).toContain("123456");
  });

  test("reports a rejected message as unavailable", async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 401, text: async () => "unauthorised" });

    await expect(sendEmail(mail)).rejects.toMatchObject({ statusCode: 503 });
  });
});
