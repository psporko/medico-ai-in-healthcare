import { Link } from "@tanstack/react-router";
import { HeartPulse, Menu } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/lib/auth";
import { LogOut } from "lucide-react";
import { useIsAdmin } from "@/lib/admin";

const links = [
  { to: "/", label: "Home" },
  { to: "/patient", label: "My dashboard" },
  { to: "/symptom-checker", label: "Symptom checker" },
  { to: "/book", label: "Book" },
  { to: "/doctor", label: "For doctors" },
] as const;

function AccountButton() {
  const { user, signOut } = useAuth();
  if (!user) return <Button asChild><Link to="/login">Sign in</Link></Button>;
  return <Button variant="outline" onClick={() => { void signOut().then(() => toast("Signed out")); }}><LogOut /> <span className="hidden sm:inline">Sign out {user.name}</span></Button>;
}

function AdminLink() {
  const admin = useIsAdmin();
  if (!admin.data) return null;
  return <Button asChild variant="outline"><Link to="/manage-bookings">Manage bookings</Link></Button>;
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold">
          <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground"><HeartPulse className="size-5" aria-hidden /></span>
          CareMind AI
        </Link>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((l) => (
            <Link key={l.to} to={l.to} activeOptions={{ exact: true }} className="rounded-full px-3 py-2 text-[0.95rem] font-medium text-muted-foreground hover:bg-muted hover:text-foreground" activeProps={{ className: "bg-primary-soft text-primary" }}>{l.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <AdminLink />
          <AccountButton />
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="lg:hidden" aria-label="Open menu"><Menu /></Button>
            </SheetTrigger>
            <SheetContent>
              <SheetTitle>Menu</SheetTitle>
              <nav className="mt-6 flex flex-col gap-1" aria-label="Mobile">
                {links.map((l) => (
                  <Link key={l.to} to={l.to} className="rounded-xl px-3 py-3 text-lg font-medium hover:bg-muted">{l.label}</Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

export function Disclaimer() {
  return (
    <div className="bg-warning-soft px-4 py-2 text-center text-sm font-medium text-foreground" role="note">
      Prototype only. Not a substitute for professional medical advice.
    </div>
  );
}
