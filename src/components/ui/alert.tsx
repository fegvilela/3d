import { cn } from "@/lib/utils";

export function Alert({ tipo = "erro", className, ...props }: React.ComponentProps<"p"> & { tipo?: "erro" | "ok" }) {
  return (
    <p
      role={tipo === "erro" ? "alert" : "status"}
      className={cn(
        "rounded-lg px-3 py-2 text-sm",
        tipo === "erro" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700",
        className,
      )}
      {...props}
    />
  );
}
