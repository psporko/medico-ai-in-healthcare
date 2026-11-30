import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Area, AreaChart, Bar, BarChart, ResponsiveContainer, XAxis } from "recharts";
import { CalendarDays, Footprints, HeartPulse, MapPin, MessageCircleHeart, Moon, Pill, CalendarPlus, ShieldCheck, Video } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { useDemoMode } from "@/lib/demo-mode";
import { useAuth } from "@/lib/auth";
import { appointment, heartRate, medications, sleep, steps } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { getDoctor } from "@/lib/doctors";

export const Route = createFileRoute("/patient")({
  head: () => ({
    meta: [
      { title: "My dashboard — CareMind AI" },
      { name: "description", content: "Your appointments, medication reminders and health summary in one place." },
      { property: "og:title", content: "My dashboard — CareMind AI" },
      { property: "og:description", content: "Your appointments, medication reminders and health summary in one place." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PatientDashboard,
});

const card = "rounded-3xl border bg-card p-6 shadow-soft";

function PatientDashboard() {
  const { patient: demoPatient } = useDemoMode();
  const { user } = useAuth();
  const patient = user ?? demoPatient;
  const [loading, setLoading] = useState(true);
  const [taken, setTaken] = useState<Record<string, boolean>>({ m1: true });
  useEffect(() => { const t = setTimeout(() => setLoading(false), 800); return () => clearTimeout(t); }, []);

  const toggle = (id: string, name: string, v: boolean) => {
    setTaken((p) => ({ ...p, [id]: v }));
    if (v) toast.success(`${name} marked as taken`);
  };
  const nextQ = useQuery({
    queryKey: ["my-appointments", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("appointments").select("doctor_id, slot_start").gte("slot_start", new Date().toISOString()).order("slot_start").limit(1);
      if (error) throw error;
      return data[0] ?? null;
    },
  });
  const next = nextQ.data ? { doc: getDoctor(nextQ.data.doctor_id), at: new Date(nextQ.data.slot_start) } : null;
  const appt = next?.doc
    ? { doctor: next.doc.name, specialty: next.doc.specialty, initials: next.doc.initials, date: format(next.at, "EEE, d MMM"), time: format(next.at, "h:mm a"), location: "CareMind Clinic" }
    : { ...appointment, initials: "SA" };
  const doneCount = medications.filter((m) => taken[m.id]).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="text-muted-foreground">Monday, 30 November</p>
      <h1 className="mt-1 text-3xl font-extrabold md:text-4xl">Good morning, {patient.name} 👋</h1>
      <p className="mt-2 text-lg text-muted-foreground">Here's your health at a glance.</p>

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        <QuickAction to="/symptom-checker" icon={MessageCircleHeart} label="Check symptoms" primary />
        <QuickAction to="/book" icon={CalendarPlus} label="Book appointment" primary={false} />
        <QuickAction onClick={() => toast("Privacy & Trust page coming next")} icon={ShieldCheck} label="Privacy & data" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {loading || nextQ.isLoading ? <Skeleton className="h-56 rounded-3xl" /> : (
          <section className={card} aria-labelledby="appt">
            <h2 id="appt" className="flex items-center gap-2 text-lg font-bold"><CalendarDays className="size-5 text-primary" /> Upcoming appointment</h2>
            <div className="mt-4 flex items-center gap-4">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-accent text-lg font-bold text-accent-foreground">{appt.initials}</span>
              <div className="min-w-0">
                <p className="text-lg font-semibold">{appt.doctor}</p>
                <p className="text-muted-foreground">{appt.specialty}</p>
              </div>
            </div>
            <p className="mt-4 text-xl font-bold">{appt.date} · {appt.time}</p>
            <p className="mt-1 flex items-center gap-1 text-muted-foreground"><MapPin className="size-4" /> {appt.location}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button onClick={() => toast.success("Joining video call (simulated)")}><Video /> Join video call</Button>
              <Button variant="outline" onClick={() => toast("Reschedule request sent (simulated)")}>Reschedule</Button>
            </div>
          </section>
        )}

        {loading ? <Skeleton className="h-56 rounded-3xl" /> : (
          <section className={card} aria-labelledby="meds">
            <div className="flex items-center justify-between gap-2">
              <h2 id="meds" className="flex items-center gap-2 text-lg font-bold"><Pill className="size-5 text-primary" /> Today's medications</h2>
              <span className="rounded-full bg-primary-soft px-3 py-1 text-sm font-semibold text-primary">{doneCount}/{medications.length} taken</span>
            </div>
            <ul className="mt-4 space-y-2">
              {medications.map((m) => (
                <li key={m.id}>
                  <label htmlFor={m.id} className={cn("flex cursor-pointer items-center gap-4 rounded-2xl border p-4 transition-colors", taken[m.id] ? "bg-success-soft" : "hover:bg-muted")}>
                    <Checkbox id={m.id} className="size-6" checked={!!taken[m.id]} onCheckedChange={(v) => toggle(m.id, m.name, v === true)} />
                    <span className="min-w-0 flex-1">
                      <span className={cn("block font-semibold", taken[m.id] && "line-through opacity-70")}>{m.name} · {m.dose}</span>
                      <span className="text-sm text-muted-foreground">{m.time}</span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <h2 className="mt-10 text-2xl font-bold">Health summary · last 7 days</h2>
      <div className="mt-4 grid gap-6 md:grid-cols-3">
        {loading ? [0, 1, 2].map((i) => <Skeleton key={i} className="h-48 rounded-3xl" />) : (
          <>
            <Metric icon={HeartPulse} label="Heart rate" value="73" unit="bpm avg" note="Within normal range">
              <AreaChart data={heartRate}><XAxis dataKey="d" hide /><Area dataKey="v" stroke="var(--chart-5)" fill="var(--destructive-soft)" strokeWidth={2} /></AreaChart>
            </Metric>
            <Metric icon={Moon} label="Sleep" value="7.1" unit="hrs avg" note="Good, aim for 7–9 hrs">
              <BarChart data={sleep}><XAxis dataKey="d" tickLine={false} axisLine={false} fontSize={12} /><Bar dataKey="v" fill="var(--chart-2)" radius={[6, 6, 0, 0]} /></BarChart>
            </Metric>
            <Metric icon={Footprints} label="Steps" value="8,171" unit="daily avg" note="82% of 10k goal">
              <AreaChart data={steps}><XAxis dataKey="d" hide /><Area dataKey="v" stroke="var(--chart-1)" fill="var(--primary-soft)" strokeWidth={2} /></AreaChart>
            </Metric>
          </>
        )}
      </div>
    </div>
  );
}

function QuickAction({ to, onClick, icon: Icon, label, primary }: { to?: "/symptom-checker" | "/book"; onClick?: () => void; icon: typeof Pill; label: string; primary?: boolean }) {
  const cls = cn("flex h-auto items-center justify-start gap-3 rounded-2xl p-5 text-lg font-semibold", !primary && "bg-card");
  const inner = <><Icon className="size-6" /> {label}</>;
  return to ? (
    <Button asChild size="lg" variant={primary ? "default" : "outline"} className={cls}><Link to={to}>{inner}</Link></Button>
  ) : (
    <Button size="lg" variant="outline" className={cls} onClick={onClick}>{inner}</Button>
  );
}

function Metric({ icon: Icon, label, value, unit, note, children }: { icon: typeof Pill; label: string; value: string; unit: string; note: string; children: React.ReactElement }) {
  return (
    <section className={card}>
      <p className="flex items-center gap-2 font-semibold text-muted-foreground"><Icon className="size-5 text-primary" /> {label}</p>
      <p className="mt-2 text-3xl font-extrabold">{value} <span className="text-base font-medium text-muted-foreground">{unit}</span></p>
      <div className="mt-3 h-20"><ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer></div>
      <p className="mt-2 text-sm text-muted-foreground">{note}</p>
    </section>
  );
}
