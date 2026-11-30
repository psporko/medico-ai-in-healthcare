import { createFileRoute, Link } from "@tanstack/react-router";
import { Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/doctor")({
  head: () => ({
    meta: [
      { title: "Doctor dashboard — CareMind AI" },
      { name: "description", content: "AI triage and patient summaries for doctors. Coming soon in this prototype." },
      { property: "og:title", content: "Doctor dashboard — CareMind AI" },
      { property: "og:description", content: "AI triage and patient summaries for doctors." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Doctor,
});

function Doctor() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-primary-soft text-primary"><Stethoscope className="size-8" /></span>
      <h1 className="mt-6 text-3xl font-bold">Doctor dashboard coming next</h1>
      <p className="mt-3 text-lg text-muted-foreground">The AI triage queue and patient summaries will live here. AI suggests, doctor decides.</p>
      <Button asChild size="lg" className="mt-8"><Link to="/patient">See the patient view</Link></Button>
    </div>
  );
}
