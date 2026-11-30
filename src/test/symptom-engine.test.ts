import { describe, expect, it } from "vitest";
import { assess, isEmergency } from "@/lib/symptom-engine";

describe("symptom engine", () => {
  it("flags chest pain and difficulty breathing as emergencies", () => {
    expect(isEmergency("I have chest pain")).toBe(true);
    expect(isEmergency("Difficulty breathing since morning")).toBe(true);
    expect(isEmergency("mild headache")).toBe(false);
    expect(assess({ symptom: "chest pain" }).urgency).toBe("High");
  });
  it("mild short symptoms are low urgency self-care", () => {
    const r = assess({ symptom: "headache", duration: "Less than a day", severity: "Mild", conditions: "None" });
    expect(r.urgency).toBe("Low");
    expect(r.nextStep).toBe("Self-care at home");
  });
  it("severe, long-lasting symptoms are high urgency", () => {
    expect(assess({ symptom: "fever", duration: "More than a week", severity: "Severe", conditions: "None" }).urgency).toBe("High");
  });
});
