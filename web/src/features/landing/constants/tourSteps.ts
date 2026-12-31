export interface TourStep {
  id: string;
  label: string;
  title: string;
  text: string;
  /** Fondo, de la paleta de la app; en hex para poder animarlo. */
  color: string;
  screen: string;
  screenAlt: string;
  detail: string;
  detailAlt: string;
  /** Alto del recorte para un ancho de 100 unidades. */
  detailRatio: number;
}

/** Las capturas son pantallas reales de la app con datos de ejemplo. */
export const TOUR_STEPS: TourStep[] = [
  {
    id: 'salud',
    label: 'Salud',
    title: 'Su libreta, sin el papel',
    text: 'Vacunas, desparasitaciones y visitas quedan en su perfil, con la fecha de la próxima dosis y la foto del certificado.',
    color: '#ccf0ea', // brand-green-light
    screen: '/landing/app-salud.webp',
    screenAlt: 'Perfil de Luna en la app, con su historial de vacunas',
    detail: '/landing/app-salud-detalle.webp',
    detailAlt: 'Vacuna antirrábica: próxima dosis el 14 de enero, en 2 días',
    detailRatio: 37.4,
  },
  {
    id: 'comidas',
    label: 'Comidas',
    title: 'Cuánto come y a qué hora',
    text: 'Guarda el alimento, la porción y los horarios de cada mascota. Así cualquiera en casa sabe qué darle.',
    color: '#fef3c7', // alert-soft
    screen: '/landing/app-comidas.webp',
    screenAlt: 'Planes nutricionales de Toby en la app',
    detail: '/landing/app-comidas-detalle.webp',
    detailAlt: 'Alimento seco, 55 gramos, a las 08:00 y a las 19:30',
    detailRatio: 58.6,
  },
  {
    id: 'calendario',
    label: 'Calendario',
    title: 'Todo el mes de un vistazo',
    text: 'Turnos, vacunas y desparasitaciones de todas tus mascotas en el mismo calendario. Toca un día y mira qué hay.',
    color: '#e6f4f2', // primary-soft
    screen: '/landing/app-calendario.webp',
    screenAlt: 'Calendario de enero en la app, con los cuidados marcados',
    detail: '/landing/app-calendario-detalle.webp',
    detailAlt: 'Cuidado del jueves 14 de enero: vacuna antirrábica de Luna',
    detailRatio: 21.5,
  },
  {
    id: 'avisos',
    label: 'Avisos',
    title: 'La campana se acuerda por ti',
    text: 'Al abrir la app ves lo que está por vencer y lo que ya se pasó, con los días que faltan.',
    color: '#fdecea', // brand-pending-soft
    screen: '/landing/app-avisos.webp',
    screenAlt: 'Panel de notificaciones de la app con tres avisos',
    detail: '/landing/app-avisos-detalle.webp',
    detailAlt: 'Aviso de vacunación de Luna: en 2 días, jueves 14 de enero',
    detailRatio: 28.8,
  },
];
