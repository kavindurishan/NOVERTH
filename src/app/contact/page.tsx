"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Mail, MapPin, Phone, ArrowRight } from "lucide-react";
import type { StoreSettings } from "@/types";
import { PageHeroBanner } from "@/components/PageHeroBanner";

export default function ContactPage() {
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.settings) setSettings(data.settings);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send message");
      setSubmitted(true);
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white text-[#111111]">
      <PageHeroBanner
        image="/images/editorial/hero-contact.jpg"
        imageAlt="NOVERTH Studio Atelier"
        eyebrow="CUSTOMER SUPPORT"
        title="CONTACT NOVERTH"
        description="Questions about sizing, orders, chapter releases, or collaborations? Reach out below and our studio team will respond promptly."
        compact
      />

      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1200px] mx-auto grid lg:grid-cols-12 gap-12">
          {/* Contact Info */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 bg-[#F8F7F5] border border-[#E7E4DF] space-y-5">
              <h2 className="font-subheading text-xs font-bold uppercase tracking-[0.22em] text-[#C8102E]">
                DIRECT CHANNELS
              </h2>

              <div className="space-y-4 text-sm text-[#57534E]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 mt-1 text-[#C8102E] shrink-0" />
                  <div>
                    <p className="font-code text-[10px] uppercase tracking-widest text-[#8C8680]">
                      LOCATION
                    </p>
                    <p className="text-[#111111] font-medium">
                      {settings?.studioLocation || "KRM Group, Nugegoda, Sri Lanka"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 mt-1 text-[#C8102E] shrink-0" />
                  <div>
                    <p className="font-code text-[10px] uppercase tracking-widest text-[#8C8680]">
                      EMAIL
                    </p>
                    <a
                      href={`mailto:${settings?.contactEmail || "krmgroup.sl@gmail.com"}`}
                      className="text-[#111111] font-medium hover:text-[#C8102E] transition-colors"
                    >
                      {settings?.contactEmail || "krmgroup.sl@gmail.com"}
                    </a>
                  </div>
                </div>

                {(settings?.contactPhone || settings?.whatsappNumber) && (
                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 mt-1 text-[#C8102E] shrink-0" />
                    <div>
                      <p className="font-code text-[10px] uppercase tracking-widest text-[#8C8680]">
                        PHONE / WHATSAPP
                      </p>
                      <p className="text-[#111111] font-medium">
                        {settings.contactPhone || settings.whatsappNumber}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="p-6 bg-[#F8F7F5] border border-[#E7E4DF] space-y-3">
              <h3 className="font-subheading text-xs font-bold uppercase tracking-[0.22em] text-[#111111]">
                QUICK HELP
              </h3>
              <ul className="space-y-2 text-sm text-[#57534E]">
                <li>
                  <Link href="/track-order" className="hover:text-[#C8102E] transition-colors">
                    Track an Existing Order →
                  </Link>
                </li>
                <li>
                  <Link href="/policies/delivery" className="hover:text-[#C8102E] transition-colors">
                    Delivery Information →
                  </Link>
                </li>
                <li>
                  <Link href="/policies/returns" className="hover:text-[#C8102E] transition-colors">
                    Returns &amp; Exchanges Policy →
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-7">
            <div className="p-8 bg-[#F8F7F5] border border-[#E7E4DF]">
              {submitted ? (
                <div className="py-12 text-center space-y-4">
                  <CheckCircle2 className="w-10 h-10 text-[#C8102E] mx-auto" />
                  <h2 className="font-display text-2xl font-bold uppercase text-[#111111]">
                    MESSAGE RECEIVED
                  </h2>
                  <p className="text-sm text-[#57534E] max-w-md mx-auto">
                    Thank you for reaching out to NOVERTH. We have recorded your inquiry and will
                    follow up shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-4 px-6 py-3 bg-[#C8102E] text-white font-code text-xs uppercase tracking-widest cursor-pointer"
                  >
                    SEND ANOTHER MESSAGE
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <h2 className="font-subheading text-xs font-bold uppercase tracking-[0.22em] text-[#111111]">
                    SEND A MESSAGE
                  </h2>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-code text-[11px] uppercase text-[#57534E] mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-white border border-[#E7E4DF] px-4 py-3 text-sm text-[#111111] focus:outline-none focus:border-[#C8102E]"
                      />
                    </div>
                    <div>
                      <label className="block font-code text-[11px] uppercase text-[#57534E] mb-1.5">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-white border border-[#E7E4DF] px-4 py-3 text-sm text-[#111111] focus:outline-none focus:border-[#C8102E]"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-code text-[11px] uppercase text-[#57534E] mb-1.5">
                        Phone Number (Optional)
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="07X XXX XXXX"
                        className="w-full bg-white border border-[#E7E4DF] px-4 py-3 text-sm text-[#111111] focus:outline-none focus:border-[#C8102E]"
                      />
                    </div>
                    <div>
                      <label className="block font-code text-[11px] uppercase text-[#57534E] mb-1.5">
                        Subject *
                      </label>
                      <input
                        type="text"
                        required
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Order inquiry, sizing, drop question..."
                        className="w-full bg-white border border-[#E7E4DF] px-4 py-3 text-sm text-[#111111] focus:outline-none focus:border-[#C8102E]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-code text-[11px] uppercase text-[#57534E] mb-1.5">
                      Message *
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full bg-white border border-[#E7E4DF] px-4 py-3 text-sm text-[#111111] focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>

                  {error && <p className="text-xs font-code text-[#C8102E]">{error}</p>}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2.5 px-8 py-4 bg-[#C8102E] hover:bg-[#9E0B22] disabled:opacity-50 text-white font-subheading text-xs font-semibold uppercase tracking-[0.22em] transition-colors cursor-pointer"
                  >
                    <span>{submitting ? "SENDING..." : "SEND MESSAGE"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
