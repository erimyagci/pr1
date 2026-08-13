import Link from "next/link";

import { MarketingNav } from "@/components/marketing/nav";
import { LinkButton } from "@/components/ui/button";

const capabilities = [
  {
    title: "Understands customer intent",
    description:
      "Reads every inbound message, identifies what the customer actually wants, and routes the conversation accordingly.",
  },
  {
    title: "Answers with company knowledge",
    description:
      "Responds using your services, FAQs and policies — never invents prices, availability or promises it can't keep.",
  },
  {
    title: "Qualifies leads automatically",
    description:
      "Asks the right questions, one or two at a time, and scores each lead so your team knows who to prioritize.",
  },
  {
    title: "Books appointments",
    description:
      "Suggests open slots and confirms bookings directly inside the conversation — no back and forth required.",
  },
  {
    title: "Knows when to hand off",
    description:
      "Escalates to a human employee the moment a customer needs a person, is upset, or asks for something outside policy.",
  },
  {
    title: "Reports on everything",
    description:
      "Every conversation, lead and appointment rolls up into a live dashboard your team can act on.",
  },
];

const steps = [
  {
    step: "1",
    title: "Connect a channel",
    description:
      "Start with your website chat widget. WhatsApp, Instagram and more connect the same way as you grow.",
  },
  {
    step: "2",
    title: "Teach it your business",
    description:
      "Add your services, pricing, FAQs and business hours. Your AI Employee only ever speaks from this knowledge.",
  },
  {
    step: "3",
    title: "Let it work",
    description:
      "Every conversation is greeted, qualified and moved toward a booked appointment — 24 hours a day.",
  },
  {
    step: "4",
    title: "Review and improve",
    description:
      "Track leads, appointments and conversion in one dashboard, and jump into any conversation at any time.",
  },
];

const industries = [
  {
    name: "Dental Clinics",
    description: "Implant, whitening, Invisalign and check-up inquiries qualified and booked automatically.",
  },
  {
    name: "Aesthetic Clinics",
    description: "Handle high-intent consultation requests without losing them to slow response times.",
  },
  {
    name: "More verticals soon",
    description: "The platform is built to extend to any appointment-driven service business.",
  },
];

const faqs = [
  {
    q: "Will the AI ever make up information about my business?",
    a: "No. Your AI Employee only answers using the services, FAQs and policies you provide in your Knowledge Base. If it doesn't have a confirmed answer, it says so and offers to connect the customer with your team.",
  },
  {
    q: "What happens when a customer wants to talk to a real person?",
    a: "The AI Employee immediately hands the conversation to your team, marks it for human follow-up, and stops responding automatically until a staff member returns control.",
  },
  {
    q: "Can each of my staff members see every conversation?",
    a: "Yes — your team gets a shared inbox with full conversation history, customer details and lead information, alongside dashboard analytics.",
  },
  {
    q: "Is my company's data isolated from other businesses on the platform?",
    a: "Yes. AI Digital Employee is built as a multi-tenant platform from the ground up — your customers, conversations, leads and knowledge base are never accessible to any other company.",
  },
  {
    q: "Do I need technical knowledge to set this up?",
    a: "No. Onboarding is a guided wizard — add your company details, services and FAQs, and your AI Employee is ready to talk to customers.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <MarketingNav />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-brand-light/60 to-white">
        <div className="mx-auto max-w-7xl px-6 py-24 text-center">
          <span className="inline-flex items-center rounded-full border border-border bg-white px-4 py-1.5 text-sm font-medium text-slate-600 shadow-sm">
            Built for service businesses — starting with dental &amp; aesthetic clinics
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-5xl font-semibold tracking-tight text-slate-900 sm:text-6xl">
            Your AI Sales Employee
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted">
            Turn customer conversations into qualified leads and appointments — 24/7.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <LinkButton href="/signup" size="lg">
              Start Free
            </LinkButton>
            <LinkButton href="#demo" variant="secondary" size="lg">
              See Demo
            </LinkButton>
          </div>
          <p className="mt-4 text-sm text-muted">No credit card required.</p>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto w-full max-w-7xl px-6 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold text-slate-900">How it works</h2>
          <p className="mt-3 text-muted">
            From first message to booked appointment, without adding headcount.
          </p>
        </div>
        <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <div key={s.step}>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand text-sm font-semibold text-white">
                {s.step}
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">{s.title}</h3>
              <p className="mt-2 text-sm text-muted">{s.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Capabilities */}
      <section id="capabilities" className="border-y border-border bg-surface-muted">
        <div className="mx-auto max-w-7xl px-6 py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold text-slate-900">
              A digital employee, not a chatbot
            </h2>
            <p className="mt-3 text-muted">
              Everything a great front-desk sales employee does — available around the clock.
            </p>
          </div>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {capabilities.map((c) => (
              <div key={c.title} className="rounded-xl border border-border bg-white p-6 shadow-sm">
                <h3 className="text-base font-semibold text-slate-900">{c.title}</h3>
                <p className="mt-2 text-sm text-muted">{c.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="mx-auto w-full max-w-7xl px-6 py-24">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-semibold text-slate-900">
              Never miss another inquiry
            </h2>
            <p className="mt-4 text-muted">
              Most SMEs lose leads simply because nobody answered fast enough. AI Digital
              Employee responds instantly, every time, and keeps qualifying while your team
              focuses on the customers already in the chair.
            </p>
            <ul className="mt-8 space-y-4">
              {[
                "Respond to every inquiry in seconds, day or night",
                "Consistent, on-brand answers every time",
                "Higher lead-to-appointment conversion",
                "Your team only steps in when it truly matters",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-slate-700">
                  <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-brand-light text-brand-dark">
                    ✓
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div id="demo" className="rounded-2xl border border-border bg-surface-muted p-6 shadow-sm">
            <div className="rounded-xl border border-border bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-muted">Nova Dental Clinic · Web Chat</p>
              <div className="mt-4 space-y-3 text-sm">
                <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-surface-muted px-4 py-2.5 text-slate-800">
                  Merhaba, Nova Dental&apos;a hoş geldiniz. Size nasıl yardımcı olabilirim?
                </div>
                <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-brand px-4 py-2.5 text-white">
                  Merhaba, implant yaptırmayı düşünüyorum.
                </div>
                <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-surface-muted px-4 py-2.5 text-slate-800">
                  Anladım, size yardımcı olabilirim. İmplant tedavisini hangi bölge için
                  düşünüyorsunuz?
                </div>
                <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-brand px-4 py-2.5 text-white">
                  Sol alt tarafta bir dişim eksik.
                </div>
                <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-surface-muted px-4 py-2.5 text-slate-800">
                  Dilerseniz doktorumuzla ilk değerlendirme için uygun randevu saatlerine
                  bakabilirim.
                </div>
              </div>
            </div>
            <p className="mt-4 text-center text-xs text-muted">
              Sample conversation handled entirely by an AI Employee
            </p>
          </div>
        </div>
      </section>

      {/* Industries */}
      <section id="industries" className="border-y border-border bg-surface-muted">
        <div className="mx-auto max-w-7xl px-6 py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold text-slate-900">Built for your industry</h2>
            <p className="mt-3 text-muted">
              We start deep in one vertical instead of shallow across many.
            </p>
          </div>
          <div className="mt-14 grid gap-6 sm:grid-cols-3">
            {industries.map((ind) => (
              <div key={ind.name} className="rounded-xl border border-border bg-white p-6 shadow-sm">
                <h3 className="text-base font-semibold text-slate-900">{ind.name}</h3>
                <p className="mt-2 text-sm text-muted">{ind.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto w-full max-w-7xl px-6 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold text-slate-900">Simple, transparent pricing</h2>
          <p className="mt-3 text-muted">Pricing plans are being finalized — get early access now.</p>
        </div>
        <div className="mx-auto mt-14 grid max-w-4xl gap-6 sm:grid-cols-3">
          {[
            { name: "Starter", price: "Coming soon", blurb: "For solo clinics getting started" },
            { name: "Growth", price: "Coming soon", blurb: "For growing multi-location teams" },
            { name: "Enterprise", price: "Talk to us", blurb: "Custom volumes and integrations" },
          ].map((tier) => (
            <div key={tier.name} className="rounded-xl border border-border bg-white p-6 text-center shadow-sm">
              <h3 className="text-base font-semibold text-slate-900">{tier.name}</h3>
              <p className="mt-3 text-2xl font-semibold text-slate-900">{tier.price}</p>
              <p className="mt-2 text-sm text-muted">{tier.blurb}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-border bg-surface-muted">
        <div className="mx-auto max-w-3xl px-6 py-24">
          <h2 className="text-center text-3xl font-semibold text-slate-900">
            Frequently asked questions
          </h2>
          <div className="mt-12 space-y-6">
            {faqs.map((f) => (
              <div key={f.q} className="rounded-xl border border-border bg-white p-6 shadow-sm">
                <h3 className="text-sm font-semibold text-slate-900">{f.q}</h3>
                <p className="mt-2 text-sm text-muted">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto w-full max-w-7xl px-6 py-24 text-center">
        <h2 className="text-3xl font-semibold text-slate-900">
          Ready to put an AI Employee to work?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-muted">
          Set up your company in minutes and start converting conversations into appointments today.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <LinkButton href="/signup" size="lg">
            Start Free
          </LinkButton>
          <LinkButton href="/login" variant="secondary" size="lg">
            Login
          </LinkButton>
        </div>
      </section>

      <footer className="border-t border-border py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 text-sm text-muted sm:flex-row">
          <span>© {new Date().getFullYear()} AI Digital Employee. All rights reserved.</span>
          <div className="flex gap-6">
            <Link href="/login" className="hover:text-slate-900">
              Login
            </Link>
            <Link href="/signup" className="hover:text-slate-900">
              Sign up
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
