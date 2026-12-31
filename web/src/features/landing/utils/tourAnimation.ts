import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TOUR_STEPS } from '../constants/tourSteps';

gsap.registerPlugin(ScrollTrigger);

/** Cada paso dura 1: quieto hasta HOLD y el resto es el cambio al siguiente. */
const HOLD = 0.5;
const CHANGE = 1 - HOLD;
const HALF = CHANGE / 2;
const LAST = TOUR_STEPS.length - 1;
const DURATION = LAST + HOLD;

/** Avance del recorrido (0 a 1) en la mitad del tramo quieto de un paso. */
export const getStepProgress = (index: number) =>
  index === 0 ? 0 : (index + HOLD / 2) / DURATION;

const getActiveStep = (time: number) =>
  Math.min(LAST, Math.floor(time + HALF));

/** Si el scroll se detiene a mitad de un cambio, lo completa hacia donde iba. */
const snapToStep = (progress: number, trigger?: ScrollTrigger) => {
  const time = progress * DURATION;
  const index = Math.floor(time);
  if (time - index <= HOLD) return progress;
  const target =
    trigger?.direction === -1 ? index + HOLD - 0.05 : index + 1.05;
  return target / DURATION;
};

const getElements = (section: HTMLElement) => {
  const all = (name: string) =>
    gsap.utils.toArray<HTMLElement>(`[data-tour="${name}"]`, section);
  return {
    stage: all('stage')[0],
    phone: all('phone')[0],
    thumb: all('thumb')[0],
    titles: all('title'),
    texts: all('text'),
    screens: all('screen'),
    details: all('detail'),
  };
};

type TourElements = ReturnType<typeof getElements>;

/** El celular gira hacia el lado contrario al del recorte que sale. */
const getPhonePose = (index: number, isDesktop: boolean) => {
  const side = index % 2 ? -1 : 1;
  return isDesktop
    ? { rotationY: -16 * side, rotationZ: 3 * side }
    : { rotationY: 0, rotationZ: 1.5 * side };
};

const getHiddenDetail = (index: number, isDesktop: boolean) => ({
  autoAlpha: 0,
  scale: 0.8,
  xPercent: isDesktop ? (index % 2 ? 30 : -30) : 0,
  yPercent: isDesktop ? 0 : 40,
});

const setInitialState = (elements: TourElements, isDesktop: boolean) => {
  const { stage, phone, titles, texts, screens, details } = elements;
  gsap.set(stage, { backgroundColor: TOUR_STEPS[0].color });
  gsap.set(phone, {
    transformPerspective: 1300,
    ...getPhonePose(0, isDesktop),
  });
  gsap.set([...titles.slice(1), ...texts.slice(1)], { autoAlpha: 0, y: 40 });
  gsap.set(screens.slice(1), { yPercent: 100 });
  details.forEach((detail, index) => {
    if (index > 0) gsap.set(detail, getHiddenDetail(index, isDesktop));
  });
};

const addStepChange = (
  timeline: gsap.core.Timeline,
  elements: TourElements,
  index: number,
  isDesktop: boolean,
) => {
  const { stage, phone, thumb, titles, texts, screens, details } = elements;
  const next = index + 1;
  const start = index + HOLD;
  // El texto nuevo empieza a entrar antes de que el anterior termine de irse.
  const enter = start + HALF * 0.75;
  const leave = { duration: HALF, ease: 'power2.in' };
  const change = { duration: CHANGE };

  timeline
    .to([titles[index], texts[index]], { autoAlpha: 0, y: -40, ...leave }, start)
    .to(details[index], { ...getHiddenDetail(index, isDesktop), ...leave }, start)
    .to(stage, { backgroundColor: TOUR_STEPS[next].color, ...change }, start)
    .to(phone, { ...getPhonePose(next, isDesktop), ...change }, start)
    .to(thumb, { xPercent: 100 * next, ...change }, start)
    .to(screens[index], { yPercent: -100, ...change }, start)
    .to(screens[next], { yPercent: 0, ...change }, start)
    .to(
      [titles[next], texts[next]],
      { autoAlpha: 1, y: 0, duration: HALF, ease: 'power2.out' },
      enter,
    )
    .to(
      details[next],
      {
        autoAlpha: 1,
        scale: 1,
        xPercent: 0,
        yPercent: 0,
        duration: HALF,
        ease: 'power2.out',
      },
      enter,
    );
};

/** Ata el recorrido al scroll. Quien lo usa debe llamar a `revert()`. */
export const animateTour = (
  section: HTMLElement,
  onStepChange: (index: number) => void,
) => {
  const media = gsap.matchMedia(section);
  media.add(
    { isDesktop: '(min-width: 1024px)', isMobile: '(max-width: 1023px)' },
    (context) => {
      const isDesktop = Boolean(context.conditions?.isDesktop);
      const elements = getElements(section);
      setInitialState(elements, isDesktop);

      const timeline = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        onUpdate: () => onStepChange(getActiveStep(timeline.time())),
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.8,
          // En táctil no: pelearía con la inercia del dedo.
          snap: isDesktop
            ? {
                snapTo: snapToStep,
                inertia: false,
                delay: 0.08,
                duration: { min: 0.25, max: 0.6 },
                ease: 'power2.out',
              }
            : undefined,
        },
      });
      for (let index = 0; index < LAST; index += 1)
        addStepChange(timeline, elements, index, isDesktop);
      timeline.to({}, { duration: HOLD }, LAST);
    },
  );
  return media;
};
