import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { getDoctor } from "@/lib/doctors";
import { useIsAdmin } from "@/lib/admin";

export const Route = createFileRoute("/manage-bookings")({
  head: () => ({ meta: [{ title: "Manage bookings — CareMind AI" }, { name: "robots", content: "noindex" }] }),
  component: ManageBookings,
});

function ManageBookings() {
  const { user } = useAuth();
  const admin = useIsAdmin();
  const qc = useQueryClient();
  const list = useQuery({
    queryKey: ["all-appointments"],
    enabled: admin.data === true,
    queryFn: async () => {
      const { data, error } = await supabase.from("appointments").select("id, doctor_id, slot_start, reason").order("slot_start");
      if (error) throw error;
      return data;
    },
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("appointments").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Booking removed"); void qc.invalidateQueries(); },
    onError: () => toast.error("Couldn't remove that booking. Please try again."),
  });

  if (!user) return <Wrap><p className="text-lg">Please <Link to="/login" className="font-semibold text-primary underline">sign in</Link> first.</p></Wrap>;
  if (admin.isLoading) return <Wrap><p>Loading…</p></Wrap>;
  if (!admin.data) return <Wrap><p className="text-lg">Only the admin can manage bookings.</p></Wrap>;

  return (
    <Wrap>
      {list.isLoading ? <p>Loading bookings…</p> : !list.data?.length ? <p className="text-lg text-muted-foreground">No bookings yet.</p> : (
        <ul className="space-y-3">
          {list.data.map((a) => {
            const d = getDoctor(a.doctor_id);
            return (
              <li key={a.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-3xl border bg-card p-5 shadow-soft">
                <div className="min-w-0">
                  <p className="font-semibold">{d?.name ?? a.doctor_id}</p>
                  <p className="text-muted-foreground">{format(new Date(a.slot_start), "EEE, d MMM yyyy · h:mm a")}</p>
                  {a.reason && <p className="truncate text-sm text-muted-foreground">{a.reason}</p>}
                </div>
                <Button variant="destructive" disabled={remove.isPending} onClick={() => { if (confirm("Remove this booking?")) remove.mutate(a.id); }}><Trash2 /> Remove</Button>
              </li>
            );
          })}
        </ul>
      )}
    </Wrap>
  );
}

function Wrap({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-3xl px-4 py-10"><h1 className="mb-6 text-3xl font-extrabold">Manage bookings</h1>{children}</div>;
}
