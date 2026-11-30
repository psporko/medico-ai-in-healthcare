import { describe, expect, it } from "vitest";
import { ADMIN, adminTelHref, adminWhatsAppHref } from "@/lib/contact";

describe("admin contact", () => {
  it("names Satheeswaran A as the admin", () => {
    expect(ADMIN.name).toBe("Satheeswaran A");
  });
  it("uses the admin's number 8056902171 with the +91 country code", () => {
    expect(ADMIN.phoneDigits).toBe("918056902171");
    expect(ADMIN.phoneDisplay).toBe("+91 8056902171");
  });
  it("builds call and WhatsApp links from that number", () => {
    expect(adminTelHref).toBe("tel:+918056902171");
    expect(adminWhatsAppHref).toBe("https://wa.me/918056902171");
  });
});
