import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";

export function getReportRecipient(): string {
  return (
    process.env.REPORT_EMAIL ??
    process.env.ADMIN_EMAIL ??
    process.env.SMTP_USER ??
    ""
  );
}

export function getGmailUser(): string {
  return process.env.SMTP_USER?.trim() || getReportRecipient();
}

export function hasGoogleOAuthCredentials(): boolean {
  return !!(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
    process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
}

async function getGmailRefreshToken(): Promise<string | null> {
  if (process.env.GMAIL_REFRESH_TOKEN?.trim()) {
    return process.env.GMAIL_REFRESH_TOKEN.trim();
  }

  const email = getReportRecipient();
  if (!email) return null;

  const user = await prisma.user.findUnique({
    where: { email },
    select: { gmailRefreshToken: true },
  });

  return user?.gmailRefreshToken ?? null;
}

export function isLikelyGoogleClientSecret(value: string): boolean {
  return value.startsWith("GOCSPX-") || value.endsWith(".apps.googleusercontent.com");
}

export async function isEmailConfigured(): Promise<boolean> {
  if (!getReportRecipient()) return false;

  const smtpPassword = process.env.SMTP_PASSWORD?.trim();
  if (smtpPassword && !isLikelyGoogleClientSecret(smtpPassword)) {
    return !!(process.env.SMTP_HOST && getGmailUser());
  }

  if (!hasGoogleOAuthCredentials()) return false;

  return !!(await getGmailRefreshToken());
}

export async function getEmailSetupStatus() {
  const refreshToken = await getGmailRefreshToken();
  const configured = await isEmailConfigured();

  return {
    configured,
    recipient: getReportRecipient() || null,
    gmailUser: getGmailUser() || null,
    smtpHost: process.env.SMTP_HOST ?? null,
    googleOAuthReady: hasGoogleOAuthCredentials(),
    gmailConnected: !!refreshToken,
    usingAppPassword: !!(
      process.env.SMTP_PASSWORD?.trim() &&
      !isLikelyGoogleClientSecret(process.env.SMTP_PASSWORD.trim())
    ),
  };
}

async function createTransport() {
  if (!(await isEmailConfigured())) {
    if (!hasGoogleOAuthCredentials()) {
      throw new Error(
        "Email not configured. Add GOOGLE_CLIENT_SECRET to .env (from Google Cloud Console), then connect Gmail in Settings.",
      );
    }
    throw new Error(
      "Email not configured. Open Settings → Connect Gmail for sending, or add a Gmail App Password as SMTP_PASSWORD in .env.",
    );
  }

  const user = getGmailUser();
  const smtpPassword = process.env.SMTP_PASSWORD?.trim();

  if (smtpPassword) {
    if (isLikelyGoogleClientSecret(smtpPassword)) {
      throw new Error(
        "SMTP_PASSWORD contains your Google Client Secret (GOCSPX-...). Put that in GOOGLE_CLIENT_SECRET instead, then use Settings → Connect Gmail for sending.",
      );
    }

    const port = parseInt(process.env.SMTP_PORT ?? "587", 10);
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST ?? "smtp.gmail.com",
      port,
      secure: process.env.SMTP_SECURE === "true" || port === 465,
      auth: {
        user,
        pass: smtpPassword,
      },
    });
  }

  const refreshToken = await getGmailRefreshToken();
  if (!refreshToken) {
    throw new Error(
      "Gmail is not connected. Go to Settings and click Connect Gmail for sending.",
    );
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      type: "OAuth2",
      user,
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      refreshToken,
    },
  });
}

export type EmailAttachment = {
  filename: string;
  content: Buffer;
  contentType?: string;
};

export async function sendEmail(options: {
  to?: string;
  subject: string;
  html: string;
  text?: string;
  attachments?: EmailAttachment[];
}) {
  const transport = await createTransport();
  const fromUser = getGmailUser();
  const to = options.to ?? getReportRecipient();

  await transport.sendMail({
    from: `"CoinKeeper" <${fromUser}>`,
    to,
    subject: options.subject,
    html: options.html,
    text: options.text,
    attachments: options.attachments?.map((a) => ({
      filename: a.filename,
      content: a.content,
      contentType: a.contentType ?? "application/pdf",
    })),
  });

  return to;
}
