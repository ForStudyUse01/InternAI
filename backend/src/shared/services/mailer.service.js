const buildTransporter = require("../config/mailer");
const { buildEmailFromText } = require("../../modules/email/services/email-template.service");
const AppError = require("../utils/AppError");
const logger = require("../logger");

// Render's free plan blocks outgoing SMTP ports, so a live server sends through an email API over HTTPS instead.
async function sendViaBrevo({ to, subject, html, text }) {
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": process.env.BREVO_API_KEY, "content-type": "application/json" },
    body: JSON.stringify({
      sender: { name: "InternAI", email: process.env.EMAIL_FROM || process.env.EMAIL_USER },
      to: [{ email: to }],
      subject,
      htmlContent: html,
      textContent: text
    }),
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error(`Brevo ${response.status}: ${(await response.text()).slice(0, 200)}`);
}

async function sendEmail({ to, subject, text, type }) {
  const useBrevo = Boolean(process.env.BREVO_API_KEY);
  const transporter = useBrevo ? null : buildTransporter();

  if (!useBrevo && !transporter) {
    logger.error("Email not sent: EMAIL_USER/EMAIL_PASS are not configured", { to, subject });
    throw new AppError(
      process.env.NODE_ENV === "production"
        ? "Email service is not configured. Contact support."
        : "Email service is not configured: set EMAIL_USER and EMAIL_PASS (Gmail address + App Password) in backend/.env to send email via Gmail SMTP.",
      503
    );
  }

  const branded = buildEmailFromText({ subject, text, type });
  try {
    if (useBrevo) {
      await sendViaBrevo({ to, subject, html: branded.html, text: branded.text });
      logger.info("Email sent via Brevo", { to, subject });
      return { delivered: true };
    }
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to,
      subject,
      html: branded.html,
      text: branded.text
    });
    logger.info("Email sent via Gmail SMTP", { to, subject });
    return { delivered: true };
  } catch (error) {
    logger.error("Email delivery failed", { to, subject, error: error?.message });
    throw new AppError(
      process.env.NODE_ENV === "production"
        ? "Unable to send email. Please try again later."
        : `Email delivery failed: ${error?.message || "unknown error"}`,
      503
    );
  }
}

module.exports = { sendEmail };
