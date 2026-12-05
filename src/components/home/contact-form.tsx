"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { isEmail, isPhone, type Errors } from "@/lib/validation";
import { Field } from "@/components/ui/misc";
import { useAction } from "@/components/ui/toast";

const blank = { name: "", phone: "", email: "", message: "" };
export function ContactForm() {
  const [v, setV] = useState(blank);
  const [err, setErr] = useState<Errors<typeof blank>>({});
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const run = useAction();
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const x: Errors<typeof blank> = {};
    if (v.name.trim().length < 2) x.name = "Enter your name.";
    if (!v.phone.trim() && !v.email.trim()) x.phone = "Add a phone number or an email.";
    else if (v.phone.trim() && !isPhone(v.phone)) x.phone = "Enter a valid phone number.";
    if (v.email.trim() && !isEmail(v.email)) x.email = "Enter a valid email.";
    if (v.message.trim().length < 5) x.message = "Write a short message.";
    setErr(x);
    if (Object.keys(x).length) return;
    setBusy(true);
    const ok = await run(() => api("/api/contact", { method: "POST", body: v }), "Message sent. We will get back to you.");
    setBusy(false);
    if (ok) { setV(blank); setSaved(true); }
  }
  const bind = (k: keyof typeof blank) => ({ className: "field", value: v[k], "aria-invalid": !!err[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setV({ ...v, [k]: e.target.value }); setSaved(false); } });
  return (
    <form noValidate onSubmit={submit} className="panel space-y-4 p-5 sm:p-7">
      <h2 className="text-2xl">Send a message</h2>
      <p className="border-l-2 border-brand pl-3 text-xs text-fog">Your message goes straight to the shop. Add a phone number or email so we can reply.</p>
      <Field label="Name" error={err.name}><input autoComplete="name" {...bind("name")} /></Field>
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Phone" error={err.phone}><input type="tel" autoComplete="tel" {...bind("phone")} /></Field><Field label="Email" error={err.email}><input type="email" autoComplete="email" {...bind("email")} /></Field></div>
      <Field label="Message" error={err.message}><textarea rows={5} maxLength={1000} {...bind("message")} /></Field>
      <button className="btn btn-primary" disabled={busy}>{busy ? "Sending…" : "Send message"}</button>
      <p className="text-xs text-fog">We use your details only to reply. <Link href="/privacy" className="underline">Privacy</Link></p>
      {saved && <p role="status" className="text-sm text-brand-light">Thank you. Your message has been sent.</p>}
    </form>
  );
}
