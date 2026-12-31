import { betterAuth } from "better-auth";
import { adapter } from "./better-auth-adapter";
import { admin } from "better-auth/plugins/admin";
import { emailOTP } from "better-auth/plugins/email-otp";
import { sendEmail } from "@/lib/email";

const OTP_EXPIRY_MINUTES = 1;

export const auth = betterAuth({
  database: adapter,
  user: {
    additionalFields: {
      district: {
        type: "string",
      },
      upazila: {
        type: "string",
      },
    },
  },
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    },
    github: {
      clientId: process.env.GITHUB_CLIENT_ID || "",
      clientSecret: process.env.GITHUB_CLIENT_SECRET || "",
    },
  },
  plugins: [
    admin(),
    emailOTP({
      async sendVerificationOTP({ email, otp, type }) {
        let subject = "Flood Watch - Verification Code";
        let purpose = "verify your email address";
        if (type === "sign-in") {
          subject = "Flood Watch - Sign-in Verification Code";
          purpose = "sign in to your account";
        } else if (type === "email-verification") {
          subject = "Flood Watch - Email Verification Code";
          purpose = "verify your email address";
        } else if (type === "forget-password") {
          subject = "Flood Watch - Password Reset Code";
          purpose = "reset your password";
        }

        const text = `Your Flood Watch verification code is ${otp}.

Use this code to ${purpose}. The code expires in ${OTP_EXPIRY_MINUTES} minutes.

If you did not request this, you can ignore this email. Never share this code with anyone.`;

        const html = `<!DOCTYPE html>
<html>
<body style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#111;">
  <h2 style="margin:0 0 12px;">Flood Watch</h2>
  <p style="margin:0 0 12px;">Use the following code to ${purpose}:</p>
  <p style="font-size:28px;font-weight:bold;letter-spacing:4px;margin:16px 0;">${otp}</p>
  <p style="margin:0 0 12px;">This code expires in ${OTP_EXPIRY_MINUTES} minutes.</p>
  <p style="font-size:12px;color:#555;margin:16px 0 0;">If you did not request this, you can ignore this email. Never share this code with anyone.</p>
</body>
</html>`;

        try {
          await sendEmail({ to: email, subject, text, html });
        } catch (error) {
          console.error(`[Email] Failed to send ${type} OTP to ${email}:`, error instanceof Error ? error.message : error);
          throw error;
        }
      },
    }),
  ],
});
