import { useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { MessageSquareHeart, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function FeedbackWidget() {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const { pathname } = useLocation();

  const submit = () => {
    if (!rating) { toast.error("Please choose a star rating first"); return; }
    toast.success("Thanks for your feedback!", { description: `${rating}/5 on ${pathname}` });
    setOpen(false); setRating(0); setComment("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="fixed bottom-5 right-5 z-50 rounded-full shadow-soft"><MessageSquareHeart /> Feedback</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>How was your experience?</DialogTitle>
          <DialogDescription>Your rating helps us improve this prototype.</DialogDescription>
        </DialogHeader>
        <div className="flex justify-center gap-2" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setRating(n)} className="rounded-lg p-1 focus-visible:outline-2 focus-visible:outline-ring">
              <Star className={cn("size-9", n <= rating ? "fill-warning text-warning" : "text-muted-foreground")} />
            </button>
          ))}
        </div>
        <div className="space-y-2">
          <Label htmlFor="fb-comment">Comment (optional)</Label>
          <Textarea id="fb-comment" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="What worked well? What was confusing?" />
        </div>
        <Button size="lg" onClick={submit}>Send feedback</Button>
      </DialogContent>
    </Dialog>
  );
}
