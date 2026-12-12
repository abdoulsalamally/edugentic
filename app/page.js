"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  AudioLines,
  BookOpenCheck,
  Check,
  Headphones,
  Languages,
  Menu,
  MessageCircle,
  Mic2,
  NotebookPen,
  Sparkles,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserButton, useUser } from "@stackframe/stack";

const coachingModes = [
  {
    number: "01",
    icon: MessageCircle,
    title: "Practice out loud",
    description:
      "Have a real back-and-forth with a voice coach instead of studying from another static page.",
  },
  {
    number: "02",
    icon: BookOpenCheck,
    title: "Learn your way",
    description:
      "Explore a topic, rehearse interview answers, work through questions, or build a language habit.",
  },
  {
    number: "03",
    icon: NotebookPen,
    title: "Keep the useful bits",
    description:
      "Wrap up with feedback and session notes you can use to decide what to practice next.",
  },
];

const practiceModes = [
  { icon: BookOpenCheck, label: "Topic lessons" },
  { icon: Mic2, label: "Interview practice" },
  { icon: MessageCircle, label: "Q&A preparation" },
  { icon: Languages, label: "Language learning" },
];

const plans = [
  {
    name: "Free",
    eyebrow: "A good place to begin",
    price: "$0",
    cadence: "free",
    description:
      "Try a voice-coached learning session and find a practice style that works for you.",
    credits: "5,000 credits",
    features: [
      "AI voice conversations",
      "Choose from available coaching modes",
      "Session feedback and notes",
    ],
    featured: false,
  },
  {
    name: "Pro",
    eyebrow: "For a steady practice habit",
    price: "$10",
    cadence: "per month",
    description:
      "More room for conversations, deliberate practice, and spoken feedback.",
    credits: "50,000 credits",
    features: [
      "Everything in Free",
      "A larger credit allowance",
      "Keep up your learning momentum",
    ],
    featured: true,
  },
];

export default function Home() {
  const user = useUser();
  const [isNavOpen, setIsNavOpen] = useState(false);
  const startHref = user ? "/dashboard" : "/auth/sign_in";

  const closeNav = () => setIsNavOpen(false);

  return (
    <main className="min-h-screen bg-[#f7f6f2] text-[#20251f]">
      <header className="relative z-20 border-b border-[#20251f]/10 bg-[#f7f6f2]">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link
            href="/"
            className="flex items-center gap-2.5"
            aria-label="Edugentic home"
            onClick={closeNav}
          >
            <Image
              src="/logo.png"
              width={185}
              height={25}
              alt="Edugentic"
              className="h-[25px] w-[185px] object-contain"
              priority
            />
          </Link>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
            <a className="text-sm text-[#62665f] transition hover:text-[#20251f]" href="#approach">
              How it works
            </a>
            <a className="text-sm text-[#62665f] transition hover:text-[#20251f]" href="#modes">
              Practice modes
            </a>
            <a className="text-sm text-[#62665f] transition hover:text-[#20251f]" href="#plans">
              Plans
            </a>
            {user ? (
              <div className="flex items-center gap-3">
                <Button
                  asChild
                  className="h-10 rounded-full bg-[#263d32] px-5 text-sm text-white hover:bg-[#344e41]"
                >
                  <Link href="/dashboard">
                    Dashboard <ArrowUpRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
                <UserButton />
              </div>
            ) : (
              <Button
                asChild
                className="h-10 rounded-full bg-[#263d32] px-5 text-sm text-white hover:bg-[#344e41]"
              >
                <Link href="/auth/sign_in">
                  Get started <ArrowUpRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            )}
          </nav>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#20251f]/15 md:hidden"
            aria-label={isNavOpen ? "Close menu" : "Open menu"}
            aria-expanded={isNavOpen}
            onClick={() => setIsNavOpen((open) => !open)}
          >
            {isNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {isNavOpen && (
          <nav
            className="absolute left-0 right-0 top-full flex flex-col gap-1 border-b border-[#20251f]/10 bg-[#f7f6f2] px-5 py-4 shadow-lg md:hidden"
            aria-label="Mobile navigation"
          >
            <a className="rounded-lg px-3 py-3 text-sm hover:bg-black/5" href="#approach" onClick={closeNav}>
              How it works
            </a>
            <a className="rounded-lg px-3 py-3 text-sm hover:bg-black/5" href="#modes" onClick={closeNav}>
              Practice modes
            </a>
            <a className="rounded-lg px-3 py-3 text-sm hover:bg-black/5" href="#plans" onClick={closeNav}>
              Plans
            </a>
            {user ? (
              <div className="flex items-center gap-3 px-3 py-2">
                <Button
                  asChild
                  className="h-11 flex-1 rounded-full bg-[#263d32] text-white hover:bg-[#344e41]"
                >
                  <Link href="/dashboard" onClick={closeNav}>
                    Dashboard <ArrowUpRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
                <UserButton />
              </div>
            ) : (
              <Button
                asChild
                className="mt-2 h-11 rounded-full bg-[#263d32] text-white hover:bg-[#344e41]"
              >
                <Link href="/auth/sign_in" onClick={closeNav}>
                  Get started <ArrowUpRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            )}
          </nav>
        )}
      </header>

      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-16 sm:px-8 sm:pb-24 sm:pt-20 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:pb-28 lg:pt-24">
          <div className="relative z-10">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#263d32]/15 bg-white/70 px-3.5 py-2 text-xs font-medium tracking-wide text-[#43554a]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#e1785a]" />
              A more human way to learn
            </div>
            <h1 className="max-w-2xl text-[clamp(3.2rem,7vw,5.8rem)] font-medium leading-[0.98] tracking-[-0.075em]">
              Learn it by
              <br />
              <span className="font-serif font-normal italic text-[#d66f52]">
                talking it through.
              </span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-[#62665f] sm:text-lg sm:leading-8">
              Build confidence through real conversations. Practice a skill,
              explore a subject, or find the words—in your own voice and at
              your own pace.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                asChild
                className="h-12 rounded-full bg-[#263d32] px-6 text-[15px] text-white shadow-sm transition hover:bg-[#344e41]"
              >
                <Link href={startHref}>
                  Start a free session <ArrowUpRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
              <a
                href="#approach"
                className="inline-flex h-12 items-center justify-center rounded-full px-5 text-sm font-medium text-[#555b54] transition hover:bg-black/5"
              >
                See how it works
              </a>
            </div>
            <div className="mt-9 flex items-center gap-3 text-sm text-[#777a73]">
              <div className="flex -space-x-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#f7f6f2] bg-[#e7c4a8] text-[10px] font-semibold text-[#684a3d]">L</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#f7f6f2] bg-[#b9c9b8] text-[10px] font-semibold text-[#3d5140]">I</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#f7f6f2] bg-[#d8c8dd] text-[10px] font-semibold text-[#55455d]">Q</span>
              </div>
              <span>Learn, rehearse, and reflect—all in one place.</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[560px] lg:mr-0">
            <div className="absolute -right-7 -top-8 h-40 w-40 rounded-full bg-[#e9c5a5]/50 blur-3xl" />
            <div className="absolute -bottom-8 -left-8 h-48 w-48 rounded-full bg-[#b9c9b8]/60 blur-3xl" />
            <div className="relative rounded-[28px] border border-white/80 bg-white p-3 shadow-[0_30px_90px_-40px_rgba(38,61,50,0.35)] sm:p-4">
              <div className="overflow-hidden rounded-[20px] bg-[#263d32] text-white">
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-7">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#c2cdbd]">
                      Your practice room
                    </p>
                    <p className="mt-1 text-sm font-medium">Interview practice</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] text-[#dce4d9]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#b8d395]" />
                    In session
                  </span>
                </div>

                <div className="px-5 pb-6 pt-7 sm:px-7 sm:pb-8">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e5bda2] text-sm font-semibold text-[#543e32]">
                      E
                    </div>
                    <div>
                      <p className="text-sm font-medium">Your voice coach</p>
                      <p className="mt-0.5 text-xs text-[#b8c5b5]">Listening and ready</p>
                    </div>
                    <AudioLines className="ml-auto h-5 w-5 text-[#b8d395]" />
                  </div>

                  <div className="mt-7 rounded-2xl rounded-tl-sm bg-white/10 px-4 py-3.5">
                    <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#c2cdbd]">
                      Coach
                    </p>
                    <p className="mt-2 text-sm leading-6 text-white/90">
                      Tell me about a challenge you solved and what you learned
                      from it.
                    </p>
                  </div>

                  <div className="ml-8 mt-3 rounded-2xl rounded-tr-sm bg-[#f3eee4] px-4 py-3.5 text-[#263d32]">
                    <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#72776e]">
                      You
                    </p>
                    <p className="mt-2 text-sm leading-6">
                      I had to bring a project back on schedule after we lost a
                      key supplier...
                    </p>
                  </div>

                  <div className="mt-7 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#d9785a]">
                        <Mic2 className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-xs font-medium">Voice conversation</p>
                        <p className="mt-0.5 text-[11px] text-[#b8c5b5]">Speak naturally. Learn as you go.</p>
                      </div>
                    </div>
                    <div className="hidden items-center gap-[3px] sm:flex" aria-hidden="true">
                      {[10, 17, 12, 22, 14, 26, 13, 19, 9].map((height, index) => (
                        <span
                          key={index}
                          className="w-[3px] rounded-full bg-[#b8d395]"
                          style={{ height }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-4 hidden items-center gap-2 rounded-full border border-[#20251f]/5 bg-white px-4 py-3 text-xs font-medium text-[#4c554d] shadow-lg sm:flex">
              <Sparkles className="h-4 w-4 text-[#d9785a]" />
              Feedback that helps you grow
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[#20251f]/10 bg-[#eeede7]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-5 py-5 text-xs font-medium uppercase tracking-[0.14em] text-[#777a73] sm:justify-between sm:px-8">
          <span>Make space to practice</span>
          <span className="hidden h-1 w-1 rounded-full bg-[#d9785a] sm:block" />
          <span>Get a thoughtful response</span>
          <span className="hidden h-1 w-1 rounded-full bg-[#d9785a] sm:block" />
          <span>Leave with a next step</span>
        </div>
      </section>

      <section id="approach" className="scroll-mt-20 px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#d16f52]">
                A little less studying alone
              </p>
              <h2 className="mt-4 max-w-xl text-3xl font-medium leading-tight tracking-[-0.055em] sm:text-5xl">
                Progress sounds different for everyone.
              </h2>
            </div>
            <p className="max-w-xl text-base leading-7 text-[#686d65] md:justify-self-end">
              Edugentic turns learning into a conversation—so you can ask
              questions, try out your ideas, and build confidence one session
              at a time.
            </p>
          </div>

          <div className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-[#20251f]/10 bg-[#20251f]/10 md:grid-cols-3">
            {coachingModes.map(({ number, icon: Icon, title, description }) => (
              <article key={number} className="bg-[#f7f6f2] p-7 sm:p-9">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium tracking-[0.14em] text-[#92958d]">
                    {number}
                  </span>
                  <Icon className="h-5 w-5 text-[#d16f52]" strokeWidth={1.7} />
                </div>
                <h3 className="mt-10 text-xl font-medium tracking-[-0.03em]">
                  {title}
                </h3>
                <p className="mt-3 max-w-sm text-sm leading-6 text-[#686d65]">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="modes" className="scroll-mt-20 bg-[#e9e9df] px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#d16f52]">
              Find your focus
            </p>
            <h2 className="mt-4 max-w-lg text-3xl font-medium leading-tight tracking-[-0.055em] sm:text-5xl">
              One coach. A lot of ways forward.
            </h2>
            <p className="mt-5 max-w-lg text-base leading-7 text-[#686d65]">
              Start with what you want to get better at. Your session is shaped
              around the topic—not the other way around.
            </p>
            <Link
              href={startHref}
              className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#263d32] transition hover:text-[#d16f52]"
            >
              Choose a practice mode <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {practiceModes.map(({ icon: Icon, label }, index) => (
              <div
                key={label}
                className={`flex min-h-36 flex-col justify-between rounded-2xl border border-[#20251f]/10 p-5 ${
                  index === 0 || index === 3 ? "bg-[#f7f6f2]" : "bg-white/55"
                }`}
              >
                <Icon className="h-5 w-5 text-[#d16f52]" strokeWidth={1.7} />
                <span className="text-lg font-medium tracking-[-0.03em]">{label}</span>
              </div>
            ))}
            <div className="flex min-h-36 items-center gap-4 rounded-2xl bg-[#263d32] p-5 text-white sm:col-span-2">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10">
                <Headphones className="h-5 w-5 text-[#c7d7b2]" />
              </span>
              <div>
                <p className="font-medium">Listen, respond, reflect.</p>
                <p className="mt-1 text-sm leading-6 text-white/65">
                  Spoken coaching with helpful feedback after your session.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="plans" className="scroll-mt-20 px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#d16f52]">
              Simple plans
            </p>
            <h2 className="mt-4 text-3xl font-medium tracking-[-0.055em] sm:text-5xl">
              Make room to keep growing.
            </h2>
            <p className="mt-4 text-base leading-7 text-[#686d65]">
              Start for free. Upgrade when you want more credits for your
              learning and voice-coaching sessions.
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-4xl gap-4 md:grid-cols-2">
            {plans.map((plan) => (
              <article
                key={plan.name}
                className={`relative flex flex-col rounded-3xl border p-7 sm:p-9 ${
                  plan.featured
                    ? "border-[#263d32] bg-[#263d32] text-white shadow-[0_24px_70px_-35px_rgba(38,61,50,0.65)]"
                    : "border-[#20251f]/10 bg-white/70"
                }`}
              >
                {plan.featured && (
                  <span className="absolute right-6 top-6 rounded-full bg-[#d9e3ca] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#263d32]">
                    More room to practice
                  </span>
                )}
                <p className={`text-xs font-medium uppercase tracking-[0.14em] ${plan.featured ? "text-white/60" : "text-[#858981]"}`}>
                  {plan.eyebrow}
                </p>
                <h3 className="mt-3 text-2xl font-medium tracking-[-0.04em]">
                  {plan.name}
                </h3>
                <p className={`mt-3 min-h-[48px] max-w-sm text-sm leading-6 ${plan.featured ? "text-white/70" : "text-[#686d65]"}`}>
                  {plan.description}
                </p>
                <div className="mt-7 flex items-end gap-2">
                  <span className="text-4xl font-medium tracking-[-0.06em]">{plan.price}</span>
                  <span className={`pb-1 text-sm ${plan.featured ? "text-white/60" : "text-[#777a73]"}`}>
                    {plan.cadence}
                  </span>
                </div>
                <div className={`mt-6 rounded-xl px-4 py-3 text-sm font-medium ${plan.featured ? "bg-white/10 text-white" : "bg-[#eeede7] text-[#263d32]"}`}>
                  {plan.credits}
                  {plan.featured ? " included" : " to get started"}
                </div>
                <ul className="mt-6 flex-1 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-sm">
                      <Check className={`mt-0.5 h-4 w-4 shrink-0 ${plan.featured ? "text-[#c7d7b2]" : "text-[#738a68]"}`} />
                      <span className={plan.featured ? "text-white/80" : "text-[#555b54]"}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
                {plan.featured ? (
                  <Button
                    type="button"
                    disabled
                    className="mt-8 h-12 w-full rounded-full bg-white/15 text-white/70"
                  >
                    PayPal checkout coming soon
                  </Button>
                ) : (
                  <Button
                    asChild
                    className="mt-8 h-12 w-full rounded-full bg-[#263d32] text-white hover:bg-[#344e41]"
                  >
                    <Link href={startHref}>
                      {user ? "Go to your dashboard" : "Start for free"}
                      <ArrowUpRight className="ml-1 h-4 w-4" />
                    </Link>
                  </Button>
                )}
              </article>
            ))}
          </div>
          <p className="mx-auto mt-5 max-w-2xl text-center text-xs leading-5 text-[#858981]">
            Credits are used for AI coaching and voice responses. Pro checkout
            is not available yet; no payment will be taken from this page.
          </p>
        </div>
      </section>

      <footer className="bg-[#202b25] px-5 py-12 text-white sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.7fr_0.9fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <Image
                src="/logo.png"
                width={160}
                height={22}
                alt="Edugentic"
                className="h-[22px] w-[160px] object-contain"
              />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-white/60">
              A thoughtful space to practice, ask questions, and learn through
              conversation.
            </p>
          </div>
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-white/45">
              Explore
            </h2>
            <div className="mt-4 flex flex-col items-start gap-3 text-sm text-white/75">
              <a className="transition hover:text-white" href="#approach">How it works</a>
              <a className="transition hover:text-white" href="#modes">Practice modes</a>
              <a className="transition hover:text-white" href="#plans">Plans</a>
            </div>
          </div>
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-white/45">
              Say hello
            </h2>
            <a
              className="mt-4 inline-block text-sm text-white/75 transition hover:text-white"
              href="mailto:abdelsalami2016@gmail.com"
            >
              abdelsalami2016@gmail.com
            </a>
            <div className="mt-4 flex gap-4 text-sm text-white/55">
              <a className="transition hover:text-white" href="https://linkedin.com/in/abdoulsalamally/">LinkedIn</a>
              <a className="transition hover:text-white" href="https://github.com/abdoulsalamally/">GitHub</a>
            </div>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-7xl border-t border-white/10 pt-5 text-xs text-white/40">
          © {new Date().getFullYear()} Edugentic. Learn by doing, one conversation at a time.
        </div>
      </footer>
    </main>
  );
}
