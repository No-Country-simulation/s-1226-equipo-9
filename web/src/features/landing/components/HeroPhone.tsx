import {
  Bell,
  CalendarDays,
  Check,
  ChevronRight,
  HeartPulse,
  LayoutDashboard,
  PawPrint,
  Pill,
  Plus,
  Syringe,
} from 'lucide-react';

const PETS = [
  { name: 'Luna', photo: '/landing/foto-luna.webp', isPending: true },
  { name: 'Toby', photo: '/landing/foto-toby.webp', isPending: true },
  { name: 'Max', photo: '/landing/foto-max.webp', isPending: false },
  { name: 'Kira', photo: '/landing/foto-kira.webp', isPending: false },
  { name: 'Rocky', photo: null, isPending: false },
];

const ACTIONS = [
  { icon: Plus, label: 'Agregar registro', color: 'bg-brand-green-light text-accent-foreground' },
  { icon: PawPrint, label: 'Agregar mascota', color: 'bg-alert-soft text-alert-foreground' },
];

const WEEK = [
  { icon: Syringe, label: 'Vacuna de Toby', date: '24 dic', color: 'bg-primary-soft text-accent-foreground' },
  { icon: Pill, label: 'Desparasitar a Luna', date: '26 dic', color: 'bg-alert-soft text-alert-foreground' },
];

const TABS = [
  { icon: LayoutDashboard, label: 'Resumen', isActive: true },
  { icon: PawPrint, label: 'Mascotas', isActive: false },
  { icon: CalendarDays, label: 'Calendario', isActive: false },
];

/** Dibujo de la app: mide siempre 304x656 y en celular se achica entero. */
export function HeroPhone() {
  return (
    <div className="relative h-[33.6rem] w-[15.6rem] shrink-0 lg:h-[41rem] lg:w-[19rem]">
      <div
        role="img"
        aria-label="Pantalla de resumen de Pet Health: la vacuna antirrábica de Luna es mañana"
        className="absolute left-0 top-0 flex h-[41rem] w-[19rem] origin-top-left scale-[0.82] flex-col overflow-hidden rounded-[2.4rem] border-8 border-foreground bg-background lg:scale-100"
      >
        <PhoneTop />
        <NextVaccine />
        <div className="mt-3 grid grid-cols-2 gap-3.5 px-3">
          {ACTIONS.map(({ icon: Icon, label, color }) => (
            <div
              key={label}
              className="flex flex-col items-center gap-1.5 rounded-xl border border-border bg-white py-2.5"
            >
              <span className={`flex size-8 items-center justify-center rounded-full ${color}`}>
                <Icon size={16} />
              </span>
              <span className="text-[0.625rem] font-bold">{label}</span>
            </div>
          ))}
        </div>
        <ThisWeek />
        <PhoneTabs />
      </div>
    </div>
  );
}

function PhoneTop() {
  return (
    <>
      <div className="flex items-center gap-2 px-3 pt-4">
        <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-white">
          <HeartPulse size={17} />
        </span>
        <span className="text-[0.8rem] font-bold">Pet Health</span>
        <span className="relative ml-auto flex size-8 items-center justify-center rounded-full border border-border bg-white">
          <Bell size={15} />
          <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-destructive" />
        </span>
        <span className="flex size-8 items-center justify-center rounded-full bg-brand-green-light text-xs font-bold text-accent-foreground">
          A
        </span>
      </div>
      <p className="mt-2 px-3 text-lg font-extrabold leading-tight tracking-tight">
        Hola, Ana
      </p>
      <p className="px-3 text-[0.7rem] text-muted-foreground">
        ¿Cómo están tus mascotas hoy?
      </p>
      <ul className="mt-2.5 flex gap-3 pl-3">
        {PETS.map(({ name, photo, isPending }) => (
          <li key={name} className="w-[3.1rem] shrink-0 text-center">
            <span
              className={`relative block size-[3.1rem] rounded-full border-2 bg-white p-0.5 ${
                isPending ? 'border-destructive' : 'border-brand-green-light'
              }`}
            >
              {photo ? (
                <img src={photo} alt="" className="size-full rounded-full" />
              ) : (
                <span className="flex size-full items-center justify-center rounded-full bg-primary-soft text-primary">
                  <PawPrint size={18} />
                </span>
              )}
              {isPending && (
                <span className="absolute -bottom-0.5 -right-1 flex size-5 items-center justify-center rounded-full border-2 border-white bg-destructive text-white">
                  <Syringe size={9} />
                </span>
              )}
            </span>
            <span className="mt-1 block text-[0.6rem] font-semibold">{name}</span>
            {isPending ? (
              <span className="block text-[0.6rem] text-destructive">Pendiente</span>
            ) : (
              <span className="flex items-center justify-center gap-0.5 whitespace-nowrap text-[0.6rem] text-accent-foreground">
                <Check size={9} strokeWidth={3} /> Al día
              </span>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

function NextVaccine() {
  return (
    <div className="mx-3 mt-3 rounded-2xl bg-brand-green-light p-3">
      <div className="flex items-center gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-accent-foreground">
          <Syringe size={20} />
        </span>
        <div>
          <span className="rounded-full bg-brand-pending-soft px-2 py-0.5 text-[0.6rem] font-bold text-destructive">
            Mañana
          </span>
          <p className="mt-1 text-sm font-bold leading-tight">Vacuna de Luna</p>
          <p className="text-[0.65rem] text-foreground/70">Antirrábica</p>
        </div>
      </div>
      <div className="mt-2.5 flex h-9 items-center justify-center gap-1.5 rounded-xl bg-accent-foreground text-[0.7rem] font-bold text-white">
        Ver recordatorio <ChevronRight size={13} />
      </div>
    </div>
  );
}

function ThisWeek() {
  return (
    <div className="min-h-0 flex-1 overflow-hidden px-3 pt-3.5">
      <div className="flex items-baseline justify-between">
        <span className="text-[0.8rem] font-bold">Esta semana</span>
        <span className="text-[0.625rem] font-bold text-accent-foreground">
          Ver todo
        </span>
      </div>
      <ul className="mt-1.5 divide-y divide-border rounded-xl border border-border bg-white">
        {WEEK.map(({ icon: Icon, label, date, color }) => (
          <li key={label} className="flex items-center gap-2.5 px-3 py-2">
            <span className={`flex size-8 items-center justify-center rounded-full ${color}`}>
              <Icon size={14} />
            </span>
            <span className="text-[0.7rem] font-semibold">{label}</span>
            <span className="ml-auto text-[0.6rem] text-muted-foreground">
              {date}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PhoneTabs() {
  return (
    <div className="border-t border-border bg-white pb-2.5 pt-2">
      <div className="grid grid-cols-3">
        {TABS.map(({ icon: Icon, label, isActive }) => (
          <div
            key={label}
            className={`flex flex-col items-center gap-1 text-[0.6rem] ${
              isActive ? 'font-bold text-accent-foreground' : 'text-muted-foreground'
            }`}
          >
            <span
              className={`flex h-6 w-11 items-center justify-center rounded-full ${
                isActive ? 'bg-brand-green-light' : ''
              }`}
            >
              <Icon size={16} />
            </span>
            {label}
          </div>
        ))}
      </div>
      <div className="mx-auto mt-3 h-[3px] w-20 rounded-full bg-foreground" />
    </div>
  );
}
