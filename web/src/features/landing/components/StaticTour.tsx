import { TOUR_STEPS } from '../constants/tourSteps';
import { PhoneFrame } from './PhoneFrame';

/** Misma información, sin movimiento, para quien lo pide en su sistema. */
export function StaticTour() {
  return (
    <section aria-label="La app por dentro">
      {TOUR_STEPS.map(({ id, title, text, color, screen, screenAlt }) => (
        <div key={id} style={{ backgroundColor: color }}>
          <div className="mx-auto grid max-w-5xl items-center gap-10 px-5 py-16 sm:px-8 md:grid-cols-[1fr_18rem]">
            <div>
              <h2 className="landing-display text-4xl leading-none sm:text-6xl">
                {title}
              </h2>
              <p className="mt-4 max-w-md text-lg leading-relaxed">{text}</p>
            </div>
            <div className="mx-auto w-full max-w-72">
              <PhoneFrame>
                <img
                  src={screen}
                  alt={screenAlt}
                  width={780}
                  height={1688}
                  loading="lazy"
                  className="absolute inset-0 size-full"
                />
              </PhoneFrame>
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
