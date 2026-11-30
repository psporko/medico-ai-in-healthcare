import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { ArrowLeft, CalendarCheck, CalendarDays, CheckCircle2, Clock, Info, MessageCircle, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { checkSlot, daySlots, DOCTORS, type Doctor } from "@/lib/doctors";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/book")({
  head: () => ({
    meta: [
      { title: "Book an appointment — CareMind AI" },
      { name: "description", content: "Choose a doctor, pick an available time and book your appointment." },
      { property: "og:title", content: "Book an appointment — CareMind AI" },
      { property: "og:description", content: "Choose a doctor, pick an available time and book your appointment." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Book,
});

const card = "rounded-3xl border bg-card p-6 shadow-soft";

function Book() {
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [booked, setBooked] = useState<{ doctor: Doctor; slot: Date } | null>(null);

  if (booked) return <Confirmation {...booked} onAgain={() => { setBooked(null); setDoctor(null); }} />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-extrabold md:text-4xl">Book an appointment</h1>
      <p className="mt-2 text-lg text-muted-foreground">{doctor ? "Pick a date and an available time." : "Step 1 of 2: choose a doctor."}</p>
      {doctor ? (
        <SlotPicker doctor={doctor} onBack={() => setDoctor(null)} onBooked={(slot) => setBooked({ doctor, slot })} />
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {DOCTORS.map((d) => (
            <article key={d.id} className={card}>
              <div className="flex items-center gap-4">
                <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-accent text-xl font-bold text-accent-foreground" aria-hidden>{d.initials}</span>
                <div className="min-w-0">
                  <h2 className="text-xl font-bold">{d.name}</h2>
                  <p className="text-muted-foreground">{d.specialty}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[0.95rem]">
                <span className="flex items-center gap-1"><Star className="size-4 fill-warning text-warning" /> {d.rating} ({d.reviews})</span>
                <span>{d.experience} years experience</span>
              </div>
              <p className="mt-2 flex items-center gap-2 rounded-xl bg-primary-soft px-3 py-2 font-medium text-primary"><Clock className="size-4 shrink-0" /> {d.hoursLabel}</p>
              <Button size="lg" className="mt-5 w-full" onClick={() => setDoctor(d)}>Choose {d.name}</Button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function SlotPicker({ doctor, onBack, onBooked }: { doctor: Doctor; onBack: () => void; onBooked: (s: Date) => void }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [day, setDay] = useState<Date>(() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; });
  const [slot, setSlot] = useState<Date | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const slots = useMemo(() => daySlots(day), [day]);
  const dayKey = day.toDateString();

  const takenQ = useQuery({
    queryKey: ["taken", doctor.id, dayKey],
    queryFn: async () => {
      const to = new Date(day); to.setDate(to.getDate() + 1);
      const { data, error } = await supabase.rpc("taken_slots", { _doctor_id: doctor.id, _from: day.toISOString(), _to: to.toISOString() });
      if (error) throw error;
      return new Set((data ?? []).map((t: string) => new Date(t).getTime()));
    },
  });
  const taken = takenQ.data ?? new Set<number>();

  const book = useMutation({
    mutationFn: async (s: Date) => {
      const { error } = await supabase.from("appointments").insert({ doctor_id: doctor.id, slot_start: s.toISOString(), reason: reason.trim() || null });
      if (error) throw error;
    },
    onSuccess: (_, s) => { void qc.invalidateQueries({ queryKey: ["my-appointments"] }); void qc.invalidateQueries({ queryKey: ["taken", doctor.id] }); toast.success("Appointment booked"); onBooked(s); },
    onError: (e: { code?: string; message?: string }) => {
      void qc.invalidateQueries({ queryKey: ["taken", doctor.id, dayKey] });
      setSlot(null);
      setNotice(e.code === "23505" ? `Sorry, someone just booked ${doctor.name} at that time. Please choose another slot.` : e.message ?? "Booking failed. Please try again.");
    },
  });

  const pick = (s: Date) => {
    const c = checkSlot(doctor, s, new Date(), taken);
    if (c.ok) { setSlot(s); setNotice(null); }
    else { setSlot(null); setNotice(c.message); toast.error("That time isn't available"); }
  };

  return (
    <div className="mt-6">
      <Button variant="ghost" onClick={onBack}><ArrowLeft /> Choose a different doctor</Button>
      <div className="mt-3 flex items-center gap-4 rounded-3xl border bg-card p-5 shadow-soft">
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-accent text-lg font-bold text-accent-foreground" aria-hidden>{doctor.initials}</span>
        <div className="min-w-0">
          <p className="text-lg font-bold">{doctor.name}</p>
          <p className="text-muted-foreground">{doctor.specialty} · {doctor.hoursLabel}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[auto_1fr]">
        <section className={cn(card, "p-3")} aria-label="Choose a date">
          <Calendar mode="single" selected={day} onSelect={(d) => { if (d) { setDay(d); setSlot(null); setNotice(null); } }} disabled={{ before: new Date(new Date().setHours(0, 0, 0, 0)) }} className="pointer-events-auto p-3" />
        </section>
        <section className={card} aria-labelledby="times">
          <h2 id="times" className="flex items-center gap-2 text-lg font-bold"><CalendarDays className="size-5 text-primary" /> {format(day, "EEEE, d MMMM")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">Greyed-out times aren't available. Tap one to see why.</p>
          {takenQ.isLoading ? (
            <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">{Array.from({ length: 12 }, (_, i) => <Skeleton key={i} className="h-11 rounded-xl" />)}</div>
          ) : (
            <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {slots.map((s) => {
                const ok = checkSlot(doctor, s, new Date(), taken).ok;
                const sel = slot?.getTime() === s.getTime();
                return (
                  <button key={s.getTime()} type="button" onClick={() => pick(s)} aria-pressed={sel}
                    className={cn("h-11 rounded-xl border font-semibold transition-colors",
                      sel ? "border-primary bg-primary text-primary-foreground" : ok ? "hover:border-primary hover:bg-primary-soft" : "bg-muted text-muted-foreground line-through opacity-70")}>
                    {format(s, "h:mm a")}
                  </button>
                );
              })}
            </div>
          )}
          {notice && (
            <p role="alert" className="mt-4 flex gap-2 rounded-2xl bg-warning-soft p-4 font-medium"><Info className="mt-0.5 size-5 shrink-0 text-warning" /> {notice}</p>
          )}
          {slot && (
            <div className="mt-5 space-y-3 rounded-2xl bg-primary-soft p-4">
              <p className="text-lg font-bold">{format(slot, "EEE, d MMM")} at {format(slot, "h:mm a")}</p>
              <div className="space-y-2">
                <Label htmlFor="reason">Reason for visit (optional)</Label>
                <Textarea id="reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Headache for 3 days" className="bg-card" />
              </div>
              {user ? (
                <Button size="lg" className="w-full" disabled={book.isPending} onClick={() => book.mutate(slot)}><CalendarCheck /> {book.isPending ? "Booking…" : "Confirm booking"}</Button>
              ) : (
                <Button asChild size="lg" className="w-full"><Link to="/login">Sign in to book this time</Link></Button>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function Confirmation({ doctor, slot, onAgain }: { doctor: Doctor; slot: Date; onAgain: () => void }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <span className="mx-auto grid size-20 place-items-center rounded-full bg-success-soft text-success"><CheckCircle2 className="size-10" /></span>
      <h1 className="mt-6 text-3xl font-extrabold">You're booked!</h1>
      <div className="mt-6 rounded-3xl border bg-card p-6 text-left shadow-soft">
        <p className="text-lg font-bold">{doctor.name}</p>
        <p className="text-muted-foreground">{doctor.specialty}</p>
        <p className="mt-4 text-xl font-bold">{format(slot, "EEEE, d MMMM")} · {format(slot, "h:mm a")}</p>
        <p className="mt-1 text-muted-foreground">CareMind Clinic · please arrive 10 minutes early</p>
      </div>
      <Button asChild size="lg" className="mt-6 w-full bg-[#25D366] text-white hover:bg-[#1ebe5b]">
        <a href={`https://wa.me/918056902171?text=${encodeURIComponent(`New CareMind booking confirmed:\n${doctor.name} (${doctor.specialty})\n${format(slot, "EEEE, d MMMM yyyy")} at ${format(slot, "h:mm a")}\nCareMind Clinic`)}`} target="_blank" rel="noopener noreferrer"><MessageCircle /> Send confirmation on WhatsApp</a>
      </Button>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button asChild size="lg"><Link to="/patient">Go to my dashboard</Link></Button>
        <Button size="lg" variant="outline" onClick={onAgain}>Book another</Button>
      </div>
    </div>
  );
}
