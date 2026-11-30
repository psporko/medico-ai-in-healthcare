import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, Bot, CalendarPlus, ChevronDown, Home, Phone, RotateCcw, Send, Siren } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useDemoMode } from "@/lib/demo-mode";
import { useAuth } from "@/lib/auth";
import { DEMO_SYMPTOM } from "@/lib/mock-data";
import { assess, isEmergency, QUESTIONS, type Answers, type Result } from "@/lib/symptom-engine";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/symptom-checker")({
  head: () => ({
    meta: [
      { title: "AI Symptom Checker — CareMind AI" },
      { name: "description", content: "Describe your symptoms and get simulated AI guidance on urgency and next steps." },
      { property: "og:title", content: "AI Symptom Checker — CareMind AI" },
      { property: "og:description", content: "Describe your symptoms and get simulated AI guidance on urgency and next steps." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SymptomChecker,
});

interface Msg { from: "bot" | "user"; text: string }
const START_CHIPS = ["Headache", "Fever", "Cough", "Chest pain"];

function SymptomChecker() {
  const { demo, patient: demoPatient } = useDemoMode();
  const { user } = useAuth();
  const patient = user ?? demoPatient;
  const greeting = `Hi ${patient.name}, I'm CareMind. Tell me what's bothering you, in your own words, or tap a common symptom below.`;
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "bot", text: greeting }]);
  const [typing, setTyping] = useState(false);
  const [step, setStep] = useState(-1); // -1 = waiting for symptom, 0..n = question index
  const [answers, setAnswers] = useState<Answers>({ symptom: "" });
  const [result, setResult] = useState<Result | null>(null);
  const [emergency, setEmergency] = useState(false);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (demo && step === -1) setInput(DEMO_SYMPTOM); }, [demo, step]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs, typing, result]);

  const botSay = (text: string, after?: () => void) => {
    setTyping(true);
    setTimeout(() => { setTyping(false); setMsgs((m) => [...m, { from: "bot", text }]); after?.(); }, 1100);
  };

  const finish = (a: Answers) => {
    setTyping(true);
    setTimeout(() => { setTyping(false); setResult(assess(a)); setMsgs((m) => [...m, { from: "bot", text: "Thanks. Here's what I found based on your answers." }]); }, 1500);
  };

  const send = (raw: string) => {
    const text = raw.trim();
    if (!text || typing || result) return;
    setInput("");
    setMsgs((m) => [...m, { from: "user", text }]);
    const urgent = isEmergency(text);
    if (urgent) { setEmergency(true); toast.error("Possible emergency symptoms detected"); }

    if (step === -1) {
      const a = { symptom: text };
      setAnswers(a);
      if (urgent) { finish(a); setStep(QUESTIONS.length); return; }
      setStep(0);
      botSay(`I'm sorry you're dealing with that. I'll ask a few quick questions. ${QUESTIONS[0]!.text}`);
      return;
    }
    const q = QUESTIONS[step];
    if (!q) return;
    const a = { ...answers, [q.key]: text };
    setAnswers(a);
    const next = step + 1;
    setStep(next);
    if (urgent || next >= QUESTIONS.length) finish(a);
    else botSay(QUESTIONS[next]!.text);
  };

  const reset = () => {
    setMsgs([{ from: "bot", text: greeting }]); setStep(-1); setAnswers({ symptom: "" }); setResult(null); setEmergency(false); setInput("");
  };

  const chips = step === -1 ? START_CHIPS : QUESTIONS[step]?.chips ?? [];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-3xl font-extrabold">AI Symptom Checker</h1>
          <p className="mt-1 text-muted-foreground">Simulated guidance. Takes about a minute.</p>
        </div>
        <Button variant="outline" onClick={reset} className="shrink-0"><RotateCcw /> Start over</Button>
      </div>

      {emergency && (
        <div role="alert" className="mt-6 flex gap-4 rounded-3xl bg-destructive p-5 text-destructive-foreground shadow-soft">
          <Siren className="size-8 shrink-0" />
          <div>
            <p className="text-xl font-bold">This could be an emergency</p>
            <p className="mt-1">Chest pain or difficulty breathing needs immediate attention. Call your local emergency number now or go to the nearest emergency department.</p>
            <Button variant="secondary" className="mt-3" onClick={() => toast("Calling emergency services (simulated)")}><Phone /> Call emergency services</Button>
          </div>
        </div>
      )}

      <div className="mt-6 rounded-3xl border bg-card shadow-soft">
        <div className="max-h-[55vh] min-h-80 space-y-4 overflow-y-auto p-5" aria-live="polite">
          {msgs.map((m, i) => (
            <div key={i} className={cn("flex gap-3", m.from === "user" && "justify-end")}>
              {m.from === "bot" && <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-primary"><Bot className="size-5" /></span>}
              <p className={cn("max-w-[80%] rounded-3xl px-4 py-3 text-[1.05rem]", m.from === "bot" ? "rounded-tl-md bg-muted" : "rounded-tr-md bg-primary text-primary-foreground")}>{m.text}</p>
            </div>
          ))}
          {typing && (
            <div className="flex gap-3" aria-label="CareMind is typing">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-primary"><Bot className="size-5" /></span>
              <span className="flex items-center gap-1 rounded-3xl rounded-tl-md bg-muted px-4 py-4">
                {[0, 1, 2].map((d) => <span key={d} className="typing-dot size-2 rounded-full bg-muted-foreground" style={{ animationDelay: `${d * 0.15}s` }} />)}
              </span>
            </div>
          )}
          {result && <ResultCard r={result} />}
          <div ref={endRef} />
        </div>

        {!result && (
          <div className="border-t p-4">
            {!typing && chips.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-2">
                {chips.map((c) => (
                  <button key={c} type="button" onClick={() => send(c)} className={cn("rounded-full border px-4 py-2 font-medium transition-colors hover:bg-primary-soft hover:text-primary", c === "Chest pain" && "border-destructive/40 text-destructive hover:bg-destructive-soft hover:text-destructive")}>{c}</button>
                ))}
              </div>
            )}
            <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2">
              <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder={step === -1 ? "e.g. I've had a sore throat since Monday" : "Type your answer…"} aria-label="Your message" className="h-12 rounded-2xl text-base" disabled={typing} />
              <Button type="submit" size="lg" className="h-12 rounded-2xl" disabled={typing || !input.trim()}><Send /> <span className="sr-only sm:not-sr-only">Send</span></Button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

const urgencyStyle = {
  Low: "bg-success-soft text-success border-success/30",
  Medium: "bg-warning-soft text-warning border-warning/30",
  High: "bg-destructive-soft text-destructive border-destructive/30",
} as const;

function ResultCard({ r }: { r: Result }) {
  const [open, setOpen] = useState(false);
  return (
    <section className="animate-in fade-in slide-in-from-bottom-2 rounded-3xl border-2 bg-background p-5" aria-label="Assessment result">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold">Your result</h2>
        <span className={cn("inline-flex items-center gap-1 rounded-full border px-3 py-1 font-bold", urgencyStyle[r.urgency])}>
          {r.urgency !== "Low" && <AlertTriangle className="size-4" />} Urgency: {r.urgency}
        </span>
      </div>
      <h3 className="mt-4 font-semibold text-muted-foreground">Possible causes</h3>
      <ul className="mt-2 space-y-1">
        {r.causes.map((c) => <li key={c} className="flex gap-2"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" />{c}</li>)}
      </ul>
      <h3 className="mt-4 font-semibold text-muted-foreground">Recommended next step</h3>
      <p className="mt-1 text-lg font-bold">{r.nextStep}</p>
      <p className="text-muted-foreground">{r.advice}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {r.nextStep === "Seek emergency care now" ? (
          <Button variant="destructive" size="lg" onClick={() => toast("Calling emergency services (simulated)")}><Phone /> Call emergency services</Button>
        ) : r.nextStep === "Book a doctor" ? (
          <Button size="lg" onClick={() => toast.success("Booking opens in the next prototype step")}><CalendarPlus /> Book a doctor</Button>
        ) : (
          <Button asChild size="lg"><Link to="/patient"><Home /> Back to dashboard</Link></Button>
        )}
      </div>
      <Collapsible open={open} onOpenChange={setOpen} className="mt-5 rounded-2xl bg-muted">
        <CollapsibleTrigger className="flex w-full items-center justify-between p-4 text-left font-semibold">
          Why am I seeing this? <ChevronDown className={cn("size-5 transition-transform", open && "rotate-180")} />
        </CollapsibleTrigger>
        <CollapsibleContent className="px-4 pb-4">
          <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
            {r.reasons.map((x) => <li key={x}>{x}</li>)}
          </ul>
          <p className="mt-3 text-sm text-muted-foreground">This is a simulated AI result based on simple rules and mock data. It cannot diagnose you. Always check with a qualified professional.</p>
        </CollapsibleContent>
      </Collapsible>
    </section>
  );
}
