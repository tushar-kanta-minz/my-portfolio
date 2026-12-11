import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { getCmsSetting, saveCmsContactMessage } from "@/lib/cms";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const name = String(payload?.name || "").trim();
  const email = String(payload?.email || "").trim();
  const subject = String(payload?.subject || "").trim();
  const message = String(payload?.message || "").trim();

  if (name.length < 2) {
    return NextResponse.json(
      { ok: false, error: "Please enter your name (at least 2 characters)." },
      { status: 400 }
    );
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please provide a valid email address." },
      { status: 400 }
    );
  }
  if (subject.length < 2) {
    return NextResponse.json(
      { ok: false, error: "Please enter a brief subject." },
      { status: 400 }
    );
  }
  if (message.length < 10) {
    return NextResponse.json(
      { ok: false, error: "Please enter a message of at least 10 characters." },
      { status: 400 }
    );
  }

  const [contactSetting, personalSetting] = await Promise.all([
    getCmsSetting("contact"),
    getCmsSetting("personal"),
  ]);
  const fallbackTo =
    contactSetting?.email || personalSetting?.email || "tusharminz71@gmail.com";

  const gmailUser = process.env.GMAIL_USER || fallbackTo;
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD;
  const resendKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.CONTACT_TO_EMAIL || gmailUser;
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL;

  if (gmailUser && gmailAppPassword) {
    try {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: gmailUser,
          pass: gmailAppPassword.replace(/\s+/g, ""),
        },
      });

      await transporter.sendMail({
        from: `"${name} via Portfolio" <${gmailUser}>`,
        to: toEmail,
        replyTo: email,
        subject: `[Portfolio] ${subject}`,
        text: `From: ${name} <${email}>\nSubject: ${subject}\n\n${message}`,
      });

      await saveCmsContactMessage({
        name,
        email,
        subject,
        message,
        deliveredVia: "gmail",
      });

      return NextResponse.json({
        ok: true,
        emailDelivered: true,
        mode: "gmail",
      });
    } catch (err) {
      console.error("Gmail SMTP error:", err);
      return NextResponse.json(
        {
          ok: false,
          configured: true,
          error: "Gmail SMTP rejected the message. Check GMAIL_USER and GMAIL_APP_PASSWORD.",
        },
        { status: 502 }
      );
    }
  }

  if (resendKey && toEmail) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from:
            process.env.CONTACT_FROM_EMAIL ||
            "Portfolio Contact <onboarding@resend.dev>",
          to: [toEmail],
          reply_to: email,
          subject: `[Portfolio] ${subject}`,
          text: `From: ${name} <${email}>\nSubject: ${subject}\n\n${message}`,
        }),
      });

      if (!res.ok) {
        return NextResponse.json(
          { ok: false, configured: true, error: "Email service rejected the message." },
          { status: 502 }
        );
      }

      await saveCmsContactMessage({
        name,
        email,
        subject,
        message,
        deliveredVia: "resend",
      });

      return NextResponse.json({ ok: true, emailDelivered: true, mode: "resend" });
    } catch {
      return NextResponse.json(
        { ok: false, configured: true, error: "Unable to reach email service." },
        { status: 502 }
      );
    }
  }

  if (webhookUrl) {
    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });

      if (!res.ok) {
        return NextResponse.json(
          { ok: false, configured: true, error: "Contact webhook returned an error." },
          { status: 502 }
        );
      }

      await saveCmsContactMessage({
        name,
        email,
        subject,
        message,
        deliveredVia: "webhook",
      });

      return NextResponse.json({ ok: true, emailDelivered: true, mode: "webhook" });
    } catch {
      return NextResponse.json(
        { ok: false, configured: true, error: "Unable to reach contact webhook." },
        { status: 502 }
      );
    }
  }

  await saveCmsContactMessage({
    name,
    email,
    subject,
    message,
    deliveredVia: "inbox",
  });

  return NextResponse.json({
    ok: true,
    emailDelivered: false,
    mode: "inbox",
    recipientEmail: toEmail,
    message:
      "Your message has been saved to the portfolio inbox. You can also send it directly via Gmail below.",
  });
}
