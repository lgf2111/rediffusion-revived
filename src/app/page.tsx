import Link from "next/link";
import { DemoProvider } from "@/components/demo/DemoStore";
import { DemoStage } from "@/components/demo/DemoStage";

const svg = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className: "h-6 w-6",
  "aria-hidden": true,
};
const PlayIcon = () => (
  <svg {...svg}>
    <circle cx="12" cy="12" r="8" />
    <path d="M10 9.2 15 12l-5 2.8V9.2Z" />
  </svg>
);
const DialIcon = () => (
  <svg {...svg}>
    <circle cx="12" cy="12" r="8" />
    <path d="M12 12 12 6.5" />
    <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
  </svg>
);
const MailIcon = () => (
  <svg {...svg}>
    <path d="M4 7a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7Z" />
    <path d="m5 7 7 5 7-5" />
  </svg>
);

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-teak-950 font-sans text-amber-50">
      {/* Night sky with a faint lamp glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,170,40,0.12),transparent_60%)]" />

      <section className="relative mx-auto max-w-5xl px-6 pt-14 pb-10 text-center">
        <h1 className="mt-2 font-display text-5xl font-medium uppercase leading-[0.95] tracking-tight sm:text-7xl">
          Rediffusion Revived <span className="text-brass-300">丽的呼声</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-amber-100/85 sm:text-xl">
          The radio that still speaks Ah Ma&apos;s language.
        </p>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-amber-100/60">
          From 1949 to 2012, Singapore&apos;s wired Rediffusion box brought news and dialect storytelling into
          500,000 homes. After the 1979 Speak Mandarin Campaign the dialect shows went quiet. We brought the box back
          as an old phone on Ah Ma&apos;s shelf: one knob, one big button, and AI voices in Cantonese and Hokkien.
        </p>
        <p
          className="motion-safe-anim mt-6 font-serif text-sm italic text-amber-200/50"
          style={{ animation: "ghost-drift 6s ease-in-out infinite" }}
        >
          ~ ghost voices from the wire ~
        </p>
      </section>

      <section className="relative px-4 pb-16" aria-label="Live demo">
        <DemoProvider>
          <DemoStage />
        </DemoProvider>
      </section>

      <section className="relative mx-auto grid max-w-5xl gap-5 px-6 pb-16 sm:grid-cols-3">
        {[
          [
            <PlayIcon key="i" />,
            "It plays by itself",
            "8am news, 2pm story, 7pm family messages. No app, no menus, no login.",
          ],
          [
            <DialIcon key="i" />,
            "One knob, one button",
            "Turn for News 新闻 · Stories 讲古 · Family 家人. Press 我好好 for the daily check-in.",
          ],
          [
            <MailIcon key="i" />,
            "Family does the setup",
            "Type in English. Ah Ma hears it in dialect. Miss a check-in and the family is told.",
          ],
        ].map(([icon, title, body]) => (
          <div key={title as string} className="border-t border-brass-500/25 pt-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brass-500/15 text-brass-300 ring-1 ring-brass-500/25">
              {icon}
            </span>
            <p className="mt-4 font-display text-lg font-medium uppercase tracking-wide text-brass-300">{title}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-amber-100/70">{body}</p>
          </div>
        ))}
      </section>

      <footer className="relative pb-10 text-center text-xs text-amber-100/40">
        Mockup with sample data ·{" "}
        <Link href="/box" className="underline hover:text-amber-100">
          /box
        </Link>{" "}
        ·{" "}
        <Link href="/family" className="underline hover:text-amber-100">
          /family
        </Link>
      </footer>
    </main>
  );
}
