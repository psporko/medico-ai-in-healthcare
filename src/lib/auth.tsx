import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

// Username-only accounts: each username maps to an internal address that never receives email.
export const usernameToEmail = (u: string) => `${u.trim().toLowerCase()}@caremind.app`;
export const validUsername = (u: string) => /^[a-z0-9_.-]{3,30}$/.test(u.trim().toLowerCase());

interface SessionUser { id: string; username: string; name: string }
interface AuthCtx {
  user: SessionUser | null;
  signIn: (username: string, password: string) => Promise<string | null>;
  signUp: (name: string, username: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
}
const Ctx = createContext<AuthCtx | null>(null);

async function loadUser(id: string, fallback: string): Promise<SessionUser> {
  const { data } = await supabase.from("profiles").select("username, display_name").eq("id", id).maybeSingle();
  return { id, username: data?.username ?? fallback, name: data?.display_name ?? fallback };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "INITIAL_SESSION" && event !== "USER_UPDATED") return;
      const u = session?.user;
      if (!u) { setUser(null); return; }
      const meta = u.user_metadata as { username?: string; display_name?: string };
      setUser({ id: u.id, username: meta.username ?? "", name: meta.display_name ?? meta.username ?? "" });
      setTimeout(() => { void loadUser(u.id, meta.username ?? "").then(setUser); }, 0);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const signIn: AuthCtx["signIn"] = async (username, password) => {
    if (!validUsername(username)) return "Wrong username or password";
    const { error } = await supabase.auth.signInWithPassword({ email: usernameToEmail(username), password });
    return error ? "Wrong username or password" : null;
  };
  const signUp: AuthCtx["signUp"] = async (name, username, password) => {
    if (!name.trim()) return "Please enter your name";
    if (!validUsername(username)) return "Username must be 3–30 characters: letters, numbers, . _ or -";
    if (password.length < 6) return "Password must be at least 6 characters";
    const { error } = await supabase.auth.signUp({
      email: usernameToEmail(username), password,
      options: { data: { username: username.trim().toLowerCase(), display_name: name.trim() } },
    });
    if (error) return /registered|exists/i.test(error.message) ? "That username is already taken" : error.message;
    return null;
  };
  const signOut = async () => { await supabase.auth.signOut(); };

  return <Ctx.Provider value={{ user, signIn, signUp, signOut }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be inside AuthProvider");
  return c;
}
