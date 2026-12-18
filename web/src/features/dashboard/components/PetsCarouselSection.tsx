// Carrusel Horizontal + botón de "Agregar mascota"
import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/router/paths";

export function PetsCarouselSection() {
  const navigate = useNavigate();

  return (
    <section aria-labelledby="pets-carousel" className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 id="pets-carousel" className="text-lg font-bold">
          Tus mascotas
        </h2>
        <button
          type="button"
          onClick={() => navigate(ROUTES.pets)}
          className="text-sm font-medium text-primary hover:underline"
        >
          Ver todas
        </button>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => navigate(ROUTES.pets)}
          className="flex w-28 shrink-0 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-primary/40 bg-primary-soft/50 p-3 text-center text-primary outline-none transition-colors hover:bg-primary-soft focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="flex size-16 items-center justify-center rounded-full bg-card">
            <Plus className="size-6" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold">Agregar Mascota</span>
        </button>

        <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-border bg-card/50 p-4 text-sm text-muted-foreground">
          [Slot: Tarjetas de mascotas]
        </div>
      </div>
    </section>
  );
}
