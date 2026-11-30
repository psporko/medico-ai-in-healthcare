import { createContext, useContext, useState, type ReactNode } from "react";
import { patients } from "./mock-data";

interface DemoCtx { demo: boolean; setDemo: (v: boolean) => void; patient: { name: string; fullName: string } }
const Ctx = createContext<DemoCtx | null>(null);

export function DemoModeProvider({ children }: { children: ReactNode }) {
  const [demo, setDemo] = useState(false);
  return <Ctx.Provider value={{ demo, setDemo, patient: demo ? patients.demo : patients.default }}>{children}</Ctx.Provider>;
}

export function useDemoMode() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useDemoMode must be inside DemoModeProvider");
  return c;
}
