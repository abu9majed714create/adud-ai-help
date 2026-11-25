import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

const phases = [
  { label: "شهيق", secs: 4, scale: "scale-100" },
  { label: "حبس", secs: 4, scale: "scale-100" },
  { label: "زفير", secs: 6, scale: "scale-50" },
];

export function BreathingDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [p, setP] = useState(0);
  const [left, setLeft] = useState(phases[0]!.secs);
  useEffect(() => {
    if (!open) { setP(0); setLeft(phases[0]!.secs); return; }
    const t = setInterval(() => {
      setLeft((l) => {
        if (l > 1) return l - 1;
        setP((x) => { const n = (x + 1) % phases.length; setLeft(phases[n]!.secs); return n; });
        return l;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [open]);
  const ph = phases[p]!;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent dir="rtl" className="text-center">
        <DialogHeader>
          <DialogTitle className="text-center">تمرين تنفس وهدوء</DialogTitle>
          <DialogDescription className="text-center">تابع الدائرة بهدوء: شهيق ٤ • حبس ٤ • زفير ٦</DialogDescription>
        </DialogHeader>
        <div className="flex h-64 items-center justify-center">
          <div className={`flex h-52 w-52 items-center justify-center rounded-full bg-primary/20 ring-4 ring-primary/40 transition-transform ease-in-out ${p === 0 ? "scale-100 duration-[4000ms]" : p === 1 ? "scale-100 duration-0" : "scale-50 duration-[6000ms]"} ${ph.scale}`}>
            <div className="scale-100">
              <div className="text-2xl font-bold text-primary">{ph.label}</div>
              <div className="text-4xl font-extrabold text-foreground">{left}</div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
