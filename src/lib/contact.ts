export const ADMIN = {
  name: "Satheeswaran A",
  role: "Admin",
  phoneDisplay: "+91 8056902171",
  phoneDigits: "918056902171",
} as const;

export const adminTelHref = `tel:+${ADMIN.phoneDigits}`;
export const adminWhatsAppHref = `https://wa.me/${ADMIN.phoneDigits}`;
