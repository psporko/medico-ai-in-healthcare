// Simulated symptom-checker logic. Mock rules only — not medical advice.
export type Urgency = "Low" | "Medium" | "High";

export interface Answers {
  symptom: string;
  duration?: string;
  severity?: string;
  other?: string;
  conditions?: string;
}

export interface Question {
  key: Exclude<keyof Answers, "symptom">;
  text: string;
  chips: string[];
}

export const QUESTIONS: Question[] = [
  { key: "duration", text: "How long have you had this?", chips: ["Less than a day", "1–3 days", "4–7 days", "More than a week"] },
  { key: "severity", text: "On a scale of mild to severe, how bad is it right now?", chips: ["Mild", "Moderate", "Severe"] },
  { key: "other", text: "Are you noticing any other symptoms?", chips: ["Nausea", "Body aches", "Sore throat", "Dizziness", "None"] },
  { key: "conditions", text: "Last one: do you have any ongoing health conditions?", chips: ["None", "Asthma", "Diabetes", "High blood pressure"] },
];

const EMERGENCY = ["chest pain", "difficulty breathing", "can't breathe", "cannot breathe", "shortness of breath", "trouble breathing"];

export function isEmergency(text: string): boolean {
  const t = text.toLowerCase();
  return EMERGENCY.some((k) => t.includes(k));
}

const CAUSES: Record<string, string[]> = {
  headache: ["Tension headache", "Dehydration", "Migraine"],
  fever: ["Viral infection (e.g. flu)", "Common cold", "Bacterial infection"],
  cough: ["Upper respiratory infection", "Allergies", "Post-nasal drip"],
  "chest pain": ["Heart-related cause (needs urgent check)", "Muscle strain", "Acid reflux"],
  breathing: ["Asthma flare-up", "Respiratory infection", "Heart or lung problem (needs urgent check)"],
};

export interface Result {
  causes: string[];
  urgency: Urgency;
  nextStep: "Self-care at home" | "Book a doctor" | "Seek emergency care now";
  advice: string;
  reasons: string[];
}

export function assess(a: Answers): Result {
  const all = `${a.symptom} ${a.other ?? ""}`.toLowerCase();
  const key = all.includes("chest") ? "chest pain" : all.includes("breath") ? "breathing" : Object.keys(CAUSES).find((k) => all.includes(k)) ?? "headache";
  const causes = CAUSES[key] ?? CAUSES["headache"]!;
  const reasons: string[] = [`You described "${a.symptom}", which is commonly linked to: ${causes.join(", ").toLowerCase()}.`];

  if (isEmergency(all)) {
    reasons.push("Chest pain or difficulty breathing can signal a serious condition, so these are always flagged as high urgency.");
    return { causes, urgency: "High", nextStep: "Seek emergency care now", advice: "Call your local emergency number or go to the nearest emergency department.", reasons };
  }

  let score = 0;
  if (a.severity === "Severe") { score += 2; reasons.push("You rated it as severe, which raises urgency."); }
  else if (a.severity === "Moderate") { score += 1; reasons.push("Moderate severity suggests it's worth monitoring closely."); }
  else reasons.push("Mild severity usually responds well to self-care.");
  if (a.duration === "More than a week" || a.duration === "4–7 days") { score += 1; reasons.push(`Symptoms lasting ${a.duration?.toLowerCase()} are worth a doctor's review.`); }
  if (a.conditions && a.conditions !== "None") { score += 1; reasons.push(`An ongoing condition (${a.conditions.toLowerCase()}) can make symptoms more significant.`); }

  if (score >= 3) return { causes, urgency: "High", nextStep: "Book a doctor", advice: "Please see a doctor today. If you feel worse, seek emergency care.", reasons };
  if (score >= 1) return { causes, urgency: "Medium", nextStep: "Book a doctor", advice: "Book an appointment in the next 1–2 days and rest meanwhile.", reasons };
  return { causes, urgency: "Low", nextStep: "Self-care at home", advice: "Rest, drink plenty of fluids and check again if things change.", reasons };
}
