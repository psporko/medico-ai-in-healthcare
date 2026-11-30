import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { HeartPulse } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — CareMind AI" },
      { name: "description", content: "Sign in or create your CareMind AI account." },
      { property: "og:title", content: "Sign in — CareMind AI" },
      { property: "og:description", content: "Sign in or create your CareMind AI account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Login,
});

function Field({ id, label, ...p }: { id: string; label: string } & React.ComponentProps<typeof Input>) {
  return <div className="space-y-2"><Label htmlFor={id} className="text-base">{label}</Label><Input id={id} className="h-12 rounded-2xl text-base" required {...p} /></div>;
}

function Login() {
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const done = async (p: Promise<string | null>, msg: string) => {
    setBusy(true); setError("");
    const err = await p; setBusy(false);
    if (err) { setError(err); return; }
    toast.success(msg); navigate({ to: "/patient" });
  };

  return (
    <div className="bg-hero min-h-[80vh] px-4 py-12">
      <div className="mx-auto max-w-md rounded-3xl border bg-card p-7 shadow-soft">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground"><HeartPulse /></span>
        <h1 className="mt-4 text-center text-2xl font-extrabold">Welcome to CareMind AI</h1>
        <Tabs defaultValue="signin" className="mt-6" onValueChange={() => setError("")}>
          <TabsList className="grid w-full grid-cols-2"><TabsTrigger value="signin">Sign in</TabsTrigger><TabsTrigger value="signup">Sign up</TabsTrigger></TabsList>
          <TabsContent value="signin">
            <form className="mt-4 space-y-4" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); void done(signIn(String(f.get("username")), String(f.get("password"))), "Signed in"); }}>
              <Field id="si-user" name="username" label="Username" autoComplete="username" />
              <Field id="si-pass" name="password" label="Password" type="password" autoComplete="current-password" />
              {error && <p role="alert" className="font-medium text-destructive">{error}</p>}
              <Button type="submit" size="lg" disabled={busy} className="h-12 w-full rounded-2xl text-base">Sign in</Button>
            </form>
          </TabsContent>
          <TabsContent value="signup">
            <form className="mt-4 space-y-4" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); void done(signUp(String(f.get("name")), String(f.get("username")), String(f.get("password"))), "Account created"); }}>
              <Field id="su-name" name="name" label="Your name" autoComplete="name" />
              <Field id="su-user" name="username" label="Username" autoComplete="username" />
              <Field id="su-pass" name="password" label="Password (6+ characters)" type="password" autoComplete="new-password" />
              {error && <p role="alert" className="font-medium text-destructive">{error}</p>}
              <Button type="submit" size="lg" disabled={busy} className="h-12 w-full rounded-2xl text-base">Create account</Button>
            </form>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
