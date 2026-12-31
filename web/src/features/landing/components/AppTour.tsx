import { useLayoutEffect, useRef, useState } from 'react';
import { TOUR_STEPS } from '../constants/tourSteps';
import { animateTour, getStepProgress } from '../utils/tourAnimation';
import { PhoneFrame } from './PhoneFrame';
import { StaticTour } from './StaticTour';
import { TourNav } from './TourNav';

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function AppTour() {
  const [isStatic] = useState(prefersReducedMotion);
  return isStatic ? <StaticTour /> : <ScrollTour />;
}

function ScrollTour() {
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const media = animateTour(section, setActive);
    return () => media.revert();
  }, []);

  const goTo = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const distance = section.offsetHeight - window.innerHeight;
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + distance * getStepProgress(index), behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      aria-label="La app por dentro"
      className="relative"
      style={{ height: `${TOUR_STEPS.length * 110}svh` }}
    >
      <div
        data-tour="stage"
        className="sticky top-0 h-svh overflow-hidden"
        style={{ backgroundColor: TOUR_STEPS[0].color }}
      >
        <div className="relative mx-auto h-full max-w-[77.5rem] px-4 lg:px-5">
          {TOUR_STEPS.map(({ id, title, text }) => (
            <div
              key={id}
              className="absolute inset-x-4 top-20 lg:inset-x-5 lg:bottom-0 lg:top-14 lg:grid lg:grid-cols-[1fr_22rem_1fr] lg:items-center lg:gap-14"
            >
              <h2
                data-tour="title"
                className="landing-display text-[clamp(2rem,4.4vw,3.9rem)] leading-[1.04] md:max-lg:text-5xl"
              >
                {title}
              </h2>
              <p
                data-tour="text"
                className="mt-3 max-w-md text-base leading-relaxed md:max-w-xl md:text-lg lg:col-start-3 lg:mt-0 lg:max-w-xs lg:text-xl"
              >
                {text}
              </p>
            </div>
          ))}

          <div className="absolute left-1/2 top-[max(34svh,15.75rem)] w-[min(19rem,74vw)] -translate-x-1/2 md:portrait:top-[23svh] md:portrait:w-[33svh] lg:portrait:top-[calc(50%+1.75rem)] lg:portrait:w-[min(21rem,35svh)] lg:top-[calc(50%+1.75rem)] lg:w-[min(21rem,35svh)] lg:-translate-y-1/2">
            <PhoneFrame data-tour="phone">
              {TOUR_STEPS.map(({ id, screen, screenAlt }) => (
                <img
                  key={id}
                  data-tour="screen"
                  src={screen}
                  alt={screenAlt}
                  width={780}
                  height={1688}
                  className="absolute inset-0 size-full will-change-transform"
                />
              ))}
            </PhoneFrame>

            {TOUR_STEPS.map(({ id, detail, detailAlt, detailRatio }, index) => (
              <img
                key={id}
                data-tour="detail"
                src={detail}
                alt={detailAlt}
                width={712}
                height={Math.round(7.12 * detailRatio)}
                className={`absolute w-[112%] max-w-none lg:[@media(max-height:700px)]:w-[94%] rounded-2xl shadow-[0_18px_40px_-12px_rgb(16_48_43/0.45)] max-lg:-left-[6%] max-lg:top-[34svh] ${
                  index % 2
                    ? 'lg:right-[62%] lg:top-[70%]'
                    : 'lg:left-[62%] lg:top-[70%]'
                }`}
              />
            ))}
          </div>

          <TourNav active={active} onSelect={goTo} />
        </div>
      </div>
    </section>
  );
}
