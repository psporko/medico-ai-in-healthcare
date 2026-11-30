// Doctor profiles and working-hours rules for booking. Days: 0 = Sunday … 6 = Saturday.
export interface Doctor {
  id: string; name: string; initials: string; specialty: string; experience: number;
  rating: number; reviews: number; days: number[]; startHour: number; endHour: number; hoursLabel: string;
}

export const DOCTORS: Doctor[] = [
  { id: "ananya-sharma", name: "Dr. Ananya Sharma", initials: "AS", specialty: "General Physician (Primary Care)", experience: 12, rating: 4.8, reviews: 312, days: [1, 2, 3, 4, 5], startHour: 9, endHour: 16, hoursLabel: "Mon to Fri, 9 AM to 4 PM" },
  { id: "rajesh-menon", name: "Dr. Rajesh Menon", initials: "RM", specialty: "Cardiologist", experience: 18, rating: 4.9, reviews: 428, days: [2, 4, 6], startHour: 9, endHour: 17, hoursLabel: "Tue, Thu, Sat, 9 AM to 5 PM" },
  { id: "priya-nair", name: "Dr. Priya Nair", initials: "PN", specialty: "Pediatrician", experience: 9, rating: 4.7, reviews: 205, days: [1, 2, 3, 4, 5, 6], startHour: 10, endHour: 18, hoursLabel: "Mon to Sat, 10 AM to 6 PM" },
  { id: "michael-carter", name: "Dr. Michael Carter", initials: "MC", specialty: "Neurologist", experience: 15, rating: 4.8, reviews: 276, days: [1, 3, 5], startHour: 9, endHour: 17, hoursLabel: "Mon, Wed, Fri, 9 AM to 5 PM" },
  { id: "fatima-rahman", name: "Dr. Fatima Rahman", initials: "FR", specialty: "Dermatologist", experience: 8, rating: 4.6, reviews: 158, days: [2, 3, 4, 5, 6], startHour: 11, endHour: 17, hoursLabel: "Tue to Sat, 11 AM to 5 PM" },
];

export const getDoctor = (id: string) => DOCTORS.find((d) => d.id === id);

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Every half-hour slot shown in the picker for a day (8:00 AM to 6:30 PM). */
export function daySlots(day: Date): Date[] {
  const out: Date[] = [];
  for (let h = 8; h < 19; h++) for (const m of [0, 30]) {
    const d = new Date(day); d.setHours(h, m, 0, 0); out.push(d);
  }
  return out;
}

export type SlotCheck = { ok: true } | { ok: false; kind: "past" | "day" | "hours" | "taken"; message: string };

export function checkSlot(doc: Doctor, slot: Date, now: Date, taken: Set<number>): SlotCheck {
  if (slot.getTime() <= now.getTime()) return { ok: false, kind: "past", message: "This time has already passed. Please choose a later time." };
  if (!doc.days.includes(slot.getDay())) return { ok: false, kind: "day", message: `${doc.name} doesn't see patients on ${DAY_NAMES[slot.getDay()]}s. Available ${doc.hoursLabel}.` };
  const mins = slot.getHours() * 60 + slot.getMinutes();
  if (mins < doc.startHour * 60 || mins + 30 > doc.endHour * 60) return { ok: false, kind: "hours", message: `That's outside ${doc.name}'s working hours (${doc.hoursLabel}). Please pick another time.` };
  if (taken.has(slot.getTime())) return { ok: false, kind: "taken", message: `Sorry, ${doc.name} is already booked at this time. Please choose another slot.` };
  return { ok: true };
}
