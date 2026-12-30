import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";

export interface SendEmailOptions {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) {
    throw new Error("SMTP is not configured: SMTP_USER and SMTP_PASS are required");
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
    });
  }
  return transporter;
}

export async function sendEmail({ to, subject, text, html }: SendEmailOptions) {
  const t = getTransporter();
  const from = `"Flood Watch" <${process.env.SMTP_USER}>`;
  return t.sendMail({ from, to, subject, text, html });
}
