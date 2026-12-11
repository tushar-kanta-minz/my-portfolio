"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle, Check, Copy, Mail, Send } from "lucide-react";
import { SocialIcon } from "@/components/BrandIcon";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactSection({ contact, socials, personal }) {
  const reducedMotion = useReducedMotionSafe();

  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({
    type: "idle",
    message: "",
    showEmailHandoff: false,
    snapshot: null,
  });
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  const recipientEmail = contact?.email || personal?.email || "tusharminz71@gmail.com";

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = "Please enter your name.";
    if (!EMAIL_RE.test(form.email.trim())) next.email = "Please enter a valid email address.";
    if (form.subject.trim().length < 2) next.subject = "Please enter a subject.";
    if (form.message.trim().length < 10)
      next.message = "Message should be at least 10 characters.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (status.type !== "idle") {
      setStatus({ type: "idle", message: "", showEmailHandoff: false, snapshot: null });
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(recipientEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const buildGmailComposeHref = (snap) => {
    const src = snap || form;
    const subj = encodeURIComponent(src.subject.trim() || "Portfolio Inquiry");
    const body = encodeURIComponent(
      `Hi ${personal?.name || "Tushar"},\n\n${src.message.trim()}\n\n— ${src.name.trim()} (${src.email.trim()})`
    );
    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      recipientEmail
    )}&su=${subj}&body=${body}`;
  };

  const buildMailtoHref = (snap) => {
    const src = snap || form;
    const subj = encodeURIComponent(src.subject.trim() || "Portfolio Inquiry");
    const body = encodeURIComponent(
      `Hi ${personal?.name || "Tushar"},\n\n${src.message.trim()}\n\n— ${src.name.trim()} (${src.email.trim()})`
    );
    return `mailto:${recipientEmail}?subject=${subj}&body=${body}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const snapshot = { ...form };
    setSubmitting(true);
    setStatus({ type: "idle", message: "", showEmailHandoff: false, snapshot: null });

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (res.ok && data.ok) {
        if (data.emailDelivered) {
          setStatus({
            type: "success",
            message: "Message delivered directly to Gmail! Thank you for reaching out.",
            showEmailHandoff: false,
            snapshot: null,
          });
        } else {
          setStatus({
            type: "inbox",
            message:
              data.message ||
              "Message saved to the portfolio inbox. You can also open Gmail below to send directly.",
            showEmailHandoff: true,
            snapshot,
          });
        }
        setForm({ name: "", email: "", subject: "", message: "" });
      } else {
        setStatus({
          type: "error",
          message: data.error || "Could not send message right now.",
          showEmailHandoff: true,
          snapshot,
        });
      }
    } catch {
      setStatus({
        type: "error",
        message: "Network error while attempting to send your message.",
        showEmailHandoff: true,
        snapshot,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative py-20 sm:py-28 bg-[#080909] border-t border-[#F5F3EF]/10 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/2 -translate-x-1/2 w-[680px] h-[520px] rounded-full theme-halo opacity-55"
      />

      <div className="relative z-10 w-full px-5 sm:px-8 lg:px-14 xl:px-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Invitation Column */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5 space-y-6"
          >
            <div>
              <p className="text-xs font-mono-code uppercase tracking-[0.22em] text-[#D6A45C] mb-2">
                {contact?.eyebrow}
              </p>
              {contact?.annotation && (
                <span className="font-annotation text-sm text-[#E8C99A] block mb-3">
                  {contact.annotation}
                </span>
              )}
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#F5F3EF] leading-[1.15]">
                {contact?.heading}
              </h2>
            </div>

            <p className="text-sm sm:text-base text-[#999999] leading-relaxed">
              {contact?.subheading}
            </p>

            {/* Direct Email Box */}
            <div className="p-5 rounded-2xl glass-panel space-y-3">
              <span className="text-[11px] font-mono-code uppercase tracking-[0.18em] text-[#999999]">
                Direct Email
              </span>
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <a
                  href={`mailto:${recipientEmail}`}
                  className="text-base sm:text-lg font-medium text-[#D6A45C] hover:text-[#E8C99A] transition-colors break-all"
                >
                  {recipientEmail}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs bg-[#202020] border border-[#F5F3EF]/15 text-[#F5F3EF] hover:border-[#D6A45C] transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#D6A45C]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#999999]" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs text-[#999999]">{contact?.responseNote}</p>
            </div>

            <div className="flex flex-wrap gap-3">
              {(socials || []).map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  target={s.id === "email" ? undefined : "_blank"}
                  rel={s.id === "email" ? undefined : "noopener noreferrer"}
                  className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full glass-panel text-xs sm:text-sm text-[#F5F3EF] hover:border-[#D6A45C] hover:text-[#D6A45C] transition-all"
                >
                  <SocialIcon id={s.id} className="w-4 h-4 text-[#D6A45C]" />
                  <span>{s.label}</span>
                </a>
              ))}
            </div>
          </motion.div>

          {/* Right Form Column */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="lg:col-span-7"
          >
            <form
              onSubmit={handleSubmit}
              noValidate
              className="p-6 sm:p-8 rounded-3xl glass-panel-strong shadow-[0_24px_70px_rgba(0,0,0,0.5)] space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs uppercase tracking-[0.14em] text-[#999999] mb-2"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    placeholder="Your name"
                    aria-invalid={Boolean(errors.name)}
                    className="w-full px-4 py-3 rounded-xl bg-[#0E0F11] border border-[#F5F3EF]/15 text-sm text-[#F5F3EF] placeholder:text-[#999999]/50 focus:outline-none focus:border-[#D6A45C] transition-colors"
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-[#D6A45C]">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs uppercase tracking-[0.14em] text-[#999999] mb-2"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    className="w-full px-4 py-3 rounded-xl bg-[#0E0F11] border border-[#F5F3EF]/15 text-sm text-[#F5F3EF] placeholder:text-[#999999]/50 focus:outline-none focus:border-[#D6A45C] transition-colors"
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-[#D6A45C]">{errors.email}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-xs uppercase tracking-[0.14em] text-[#999999] mb-2"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  value={form.subject}
                  onChange={(e) => handleChange("subject", e.target.value)}
                  placeholder="Collaboration, internship, or project inquiry"
                  aria-invalid={Boolean(errors.subject)}
                  className="w-full px-4 py-3 rounded-xl bg-[#0E0F11] border border-[#F5F3EF]/15 text-sm text-[#F5F3EF] placeholder:text-[#999999]/50 focus:outline-none focus:border-[#D6A45C] transition-colors"
                />
                {errors.subject && (
                  <p className="mt-1.5 text-xs text-[#D6A45C]">{errors.subject}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs uppercase tracking-[0.14em] text-[#999999] mb-2"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  value={form.message}
                  onChange={(e) => handleChange("message", e.target.value)}
                  placeholder="Tell me a little about what you're building or looking to explore..."
                  aria-invalid={Boolean(errors.message)}
                  className="w-full px-4 py-3 rounded-xl bg-[#0E0F11] border border-[#F5F3EF]/15 text-sm text-[#F5F3EF] placeholder:text-[#999999]/50 focus:outline-none focus:border-[#D6A45C] transition-colors resize-y"
                />
                {errors.message && (
                  <p className="mt-1.5 text-xs text-[#D6A45C]">{errors.message}</p>
                )}
              </div>

              {status.type !== "idle" && (
                <div
                  role="status"
                  className={`p-4 rounded-2xl border text-xs sm:text-sm space-y-3 ${
                    status.type === "success" || status.type === "inbox"
                      ? "bg-[#D6A45C]/10 border-[#D6A45C]/40 text-[#F5F3EF]"
                      : "bg-[#202020] border-[#E8C99A]/45 text-[#F5F3EF]"
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {status.type === "success" || status.type === "inbox" ? (
                      <Check className="w-4 h-4 text-[#D6A45C] shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-[#E8C99A] shrink-0 mt-0.5" />
                    )}
                    <p>{status.message}</p>
                  </div>

                  {status.showEmailHandoff && (
                    <div className="flex flex-wrap items-center gap-2.5">
                      <a
                        href={buildGmailComposeHref(status.snapshot)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-[#D6A45C] text-[#080909] hover:bg-[#E2B26B] transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Send via Gmail</span>
                      </a>
                      <a
                        href={buildMailtoHref(status.snapshot)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium bg-[#202020] border border-[#F5F3EF]/15 text-[#F5F3EF] hover:border-[#E8C99A]"
                      >
                        <span>Open Mail App</span>
                      </a>
                    </div>
                  )}
                </div>
              )}

              <div className="pt-2 flex items-center justify-between gap-4 flex-wrap">
                <span className="text-xs text-[#999999]">
                  Validated client & server-side.
                </span>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full text-sm font-semibold bg-[#D6A45C] text-[#080909] shadow-[0_10px_28px_rgba(214,164,92,0.24)] hover:bg-[#E2B26B] disabled:opacity-60 transition-all"
                >
                  <span>{submitting ? "Sending..." : "Send Message"}</span>
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
