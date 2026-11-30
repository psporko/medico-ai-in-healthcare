import { MessageCircle, PhoneCall } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ADMIN, adminTelHref, adminWhatsAppHref } from "@/lib/contact";

export function AdminContact() {
  return (
    <footer className="mt-16 border-t bg-primary-soft/60">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border bg-card p-6 shadow-soft md:flex-row md:items-center md:p-8">
          <div className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary">
              <PhoneCall className="size-6" aria-hidden />
            </span>
            <div>
              <h2 className="text-xl font-bold">Any doubt? Call our admin</h2>
              <p className="mt-1 max-w-xl text-muted-foreground">
                <span className="font-semibold text-foreground">{ADMIN.name}</span>, our {ADMIN.role.toLowerCase()}, is happy to help with questions about appointments, your account or this prototype.
              </p>
            </div>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Button asChild size="lg" className="h-12 rounded-2xl px-6 text-base">
              <a href={adminTelHref}>
                <PhoneCall className="size-5" aria-hidden /> Call {ADMIN.phoneDisplay}
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 rounded-2xl bg-card px-6 text-base">
              <a href={adminWhatsAppHref} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="size-5" aria-hidden /> Message on WhatsApp
              </a>
            </Button>
          </div>
        </div>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          CareMind AI · Design prototype · Admin: {ADMIN.name} · {ADMIN.phoneDisplay}
        </p>
      </div>
    </footer>
  );
}
