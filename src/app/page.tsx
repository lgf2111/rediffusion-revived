import Link from "next/link";
import { DemoProvider } from "@/components/demo/DemoStore";
import { DemoStage } from "@/components/demo/DemoStage";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-teak-950 font-sans text-amber-50">
      {/* Night sky with a faint lamp glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,170,40,0.12),transparent_60%)]" />

      <section className="relative mx-auto max-w-5xl px-6 pt-14 pb-10 text-center">
        <p className="text-xs uppercase tracking-[0.35em] text-brass-500">Kiroween 2026 · Resurrection</p>
        <h1 className="mt-4 font-serif text-4xl leading-tight sm:text-6xl">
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

      <section className="relative mx-auto grid max-w-5xl gap-4 px-6 pb-16 sm:grid-cols-3">
        {[
          ["📻", "It plays by itself", "8am news, 2pm story, 7pm family messages. No app, no menus, no login."],
          ["🎛️", "One knob, one button", "Turn for News 新闻 · Stories 讲古 · Family 家人. Press 我好好 for the daily check-in."],
          ["💌", "Family does the setup", "Type in English. Ah Ma hears it in dialect. Miss a check-in and the family is told."],
        ].map(([icon, title, body]) => (
          <div key={title} className="rounded-2xl bg-white/5 p-5 ring-1 ring-amber-200/10">
            <p className="text-2xl">{icon}</p>
            <p className="mt-2 font-semibold text-brass-300">{title}</p>
            <p className="mt-1 text-sm text-amber-100/70">{body}</p>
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
