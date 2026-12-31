import { AppTour } from './AppTour';
import { SectionHeading } from './SectionHeading';

export function AppSection() {
  return (
    <div id="app">
      <div className="mx-auto max-w-[77.5rem] px-4 py-14 lg:px-5 lg:py-24">
        <SectionHeading
          title="Toda la información de tus mascotas bien organizada"
          text="Revisa sus datos, mira en el calendario las fechas de sus vacunas y visitas, y recibe recordatorios."
        />
      </div>
      <AppTour />
    </div>
  );
}
