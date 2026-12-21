import { useAuthStore } from "@/store/authStore";
import { DashboardKpis } from "../components/DashboardKpis";
import { PetsCarouselSection } from "../components/PetsCarouselSection";
import { UpcomingRemindersSlot } from "../components/UpcomingRemindersSlot";

export function DashboardPlaceholder() {
  const user = useAuthStore((state) => state.user);

  const todayFormatted = new Intl.DateTimeFormat("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground capitalize">
          {todayFormatted}
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-balance">
          Hola, <span className="capitalize">{user?.name || "Usuario"}</span>.
          Así están tus mascotas.
        </h1>
      </section>

      <DashboardKpis />
      <PetsCarouselSection />
      <UpcomingRemindersSlot />
    </div>
  );
}
