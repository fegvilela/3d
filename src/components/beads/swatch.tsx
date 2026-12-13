import { cn } from "@/lib/utils";

// Bolinha com furo, como uma bead
export function Swatch({ hex, className }: { hex: string | null; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("relative inline-block size-6 shrink-0 rounded-full border border-black/10", className)}
      style={{ background: hex ?? "#ccc" }}
    >
      <span className="absolute inset-[34%] rounded-full bg-background/90" />
    </span>
  );
}
