//Slot para @Abbidev para conectar calendario.
import { CalendarDays } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/router/paths";

export function UpcomingRemindersSlot() {
  const navigate = useNavigate();

  return (
    <section aria-labelledby="upcoming" className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 id="upcoming" className="text-lg font-bold">
          Próximos Recordatorios
        </h2>
        <button
          type="button"
          onClick={() => navigate(ROUTES.calendar)}
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          <CalendarDays className="size-4" aria-hidden="true" />
          <span>Calendario</span>
        </button>
      </div>

      {/* TODO (Calendario): Reemplazar este contenedor con la lista <ol> de próximos recordatorios */}
      <div className="rounded-2xl border border-dashed border-border bg-card/50 p-8 text-center text-sm text-muted-foreground">
        Próximos recordatorios de comida, vacunas y citas
      </div>
    </section>
  );
}
