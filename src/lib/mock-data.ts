export const patients = {
  default: { name: "Alex", fullName: "Alex Morgan" },
  demo: { name: "Priya", fullName: "Priya Sharma" },
};

export const appointment = {
  doctor: "Dr. Satheeswaran A",
  specialty: "General Practitioner",
  date: "Thu, 3 Dec",
  time: "10:30 AM",
  location: "CareMind Clinic, Room 4 · or video call",
};

export const medications = [
  { id: "m1", name: "Vitamin D", dose: "1000 IU", time: "8:00 AM" },
  { id: "m2", name: "Metformin", dose: "500 mg", time: "1:00 PM" },
  { id: "m3", name: "Lisinopril", dose: "10 mg", time: "8:00 PM" },
];

export const heartRate = [72, 75, 70, 78, 74, 71, 73].map((v, i) => ({ d: ["M", "T", "W", "T", "F", "S", "S"][i], v }));
export const sleep = [6.5, 7.2, 5.8, 7.8, 6.9, 8.1, 7.4].map((v, i) => ({ d: ["M", "T", "W", "T", "F", "S", "S"][i], v }));
export const steps = [6200, 8400, 5100, 9800, 7600, 11200, 8900].map((v, i) => ({ d: ["M", "T", "W", "T", "F", "S", "S"][i], v }));

export const DEMO_SYMPTOM = "I've had a headache and a mild fever since yesterday";
