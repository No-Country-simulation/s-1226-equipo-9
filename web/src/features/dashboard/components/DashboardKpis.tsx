// Trajetas de Resumen(mascotas,alertas,comida)
import { BellRing, PawPrint, UtensilsCrossed } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/router/paths";
import { usePetStore } from "@/store/petStore";

export function DashboardKpis() {
  const navigate = useNavigate();
  const petsCount = usePetStore((state) => state.pets.length);
  const isLoading = usePetStore((state) => state.isLoading);

  return (
    <section
      aria-label="Resumen"
      className="grid grid-cols-1 gap-3 sm:grid-cols-3"
    >
      <button
        type="button"
        onClick={() => navigate(ROUTES.pets)}
        className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 text-left outline-none transition-colors hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <PawPrint className="size-5" aria-hidden="true" />
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="text-2xl font-bold leading-tight">
            {" "}
            {isLoading ? "--" : petsCount}
          </span>
          <span className="text-sm text-muted-foreground">
            Mascotas registradas
          </span>
        </span>
      </button>

      <button
        type="button"
        onClick={() => navigate(ROUTES.calendar)}
        className="flex items-center gap-4 rounded-2xl border border-alert/50 bg-alert-soft p-4 text-left outline-none transition-colors hover:border-alert focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-alert text-card">
          <BellRing className="size-5" aria-hidden="true" />
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="text-2xl font-bold leading-tight">--</span>
          <span className="text-sm text-alert-foreground">
            Alertas de salud (7 días)
          </span>
        </span>
      </button>

      <button
        type="button"
        onClick={() => navigate(ROUTES.calendar)}
        className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 text-left outline-none transition-colors hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <UtensilsCrossed className="size-5" aria-hidden="true" />
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="text-2xl font-bold leading-tight">--</span>
          <span className="text-sm text-muted-foreground">
            Recordatorios de comida hoy
          </span>
        </span>
      </button>
    </section>
  );
}
