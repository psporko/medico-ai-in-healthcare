import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BellRing, CalendarCheck, MessageCircleHeart, ShieldCheck, Stethoscope, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CareMind AI — Healthcare guidance, faster and simpler" },
      { name: "description", content: "Check symptoms with an AI assistant, book appointments and never miss a medication. A design prototype." },
      { property: "og:title", content: "CareMind AI — Healthcare guidance, faster and simpler" },
      { property: "og:description", content: "Check symptoms with an AI assistant, book appointments and never miss a medication." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const features = [
  { icon: MessageCircleHeart, title: "AI symptom checker", text: "Describe how you feel in plain words. Get possible causes, an urgency level and a clear next step." },
  { icon: CalendarCheck, title: "Easy appointments", text: "Find the right doctor, see real-time availability and book a slot in a few taps." },
  { icon: BellRing, title: "Medication reminders", text: "Gentle daily reminders so you take the right dose at the right time." },
];

const steps = ["Tell CareMind your symptoms", "Answer a few quick questions", "Get guidance and the right next step"];

function Index() {
  return (
    <>
      <section className="bg-hero">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-[1.2fr_1fr] md:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-sm font-semibold text-primary shadow-soft"><ShieldCheck className="size-4" /> Your AI health companion</p>
            <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">Healthcare guidance, faster and simpler</h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground md:text-xl">CareMind AI listens to your symptoms, asks the right questions and helps you decide what to do next, while giving doctors clear summaries so they can focus on care.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-14 rounded-2xl px-7 text-lg"><Link to="/patient"><UserRound /> I'm a Patient</Link></Button>
              <Button asChild size="lg" variant="outline" className="h-14 rounded-2xl bg-card px-7 text-lg"><Link to="/doctor"><Stethoscope /> I'm a Doctor</Link></Button>
            </div>
          </div>
          <div className="rounded-3xl border bg-card p-6 shadow-soft">
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">How AI helps</p>
            <ol className="mt-4 space-y-4">
              {steps.map((s, i) => (
                <li key={s} className="flex items-center gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft font-bold text-primary">{i + 1}</span>
                  <span className="text-lg font-medium">{s}</span>
                </li>
              ))}
            </ol>
            <Link to="/symptom-checker" className="mt-6 inline-flex items-center gap-1 font-semibold text-primary hover:underline">Try the symptom checker <ArrowRight className="size-4" /></Link>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-3xl font-bold">Everything you need, in one calm place</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {features.map((f) => (
            <article key={f.title} className="rounded-3xl border bg-card p-7 shadow-soft">
              <span className="grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary"><f.icon className="size-6" /></span>
              <h3 className="mt-5 text-xl font-bold">{f.title}</h3>
              <p className="mt-2 text-muted-foreground">{f.text}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
