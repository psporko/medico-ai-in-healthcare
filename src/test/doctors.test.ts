import { describe, expect, it } from "vitest";
import { checkSlot, getDoctor } from "@/lib/doctors";

const now = new Date(2026, 10, 30, 8, 0); // Mon 30 Nov 2026, 8:00
const at = (d: number, h: number, m = 0) => new Date(2026, 11, d, h, m); // December
const ananya = getDoctor("ananya-sharma")!;

describe("booking availability", () => {
  it("allows a free slot inside working hours", () => {
    expect(checkSlot(ananya, at(1, 10), now, new Set()).ok).toBe(true); // Tue 1 Dec 10:00
  });
  it("rejects a day the doctor doesn't work", () => {
    expect(checkSlot(ananya, at(5, 10), now, new Set())).toMatchObject({ ok: false, kind: "day" }); // Saturday
  });
  it("rejects times outside working hours, including the last half hour", () => {
    expect(checkSlot(ananya, at(1, 8, 30), now, new Set())).toMatchObject({ kind: "hours" });
    expect(checkSlot(ananya, at(1, 16), now, new Set())).toMatchObject({ kind: "hours" });
    expect(checkSlot(ananya, at(1, 15, 30), now, new Set()).ok).toBe(true);
  });
  it("rejects a slot someone already booked", () => {
    const s = at(1, 11);
    expect(checkSlot(ananya, s, now, new Set([s.getTime()]))).toMatchObject({ kind: "taken" });
  });
  it("rejects past times", () => {
    expect(checkSlot(ananya, new Date(2026, 10, 30, 7, 0), now, new Set())).toMatchObject({ kind: "past" });
  });
});
