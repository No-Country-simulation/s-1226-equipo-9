import { HeartPulse } from 'lucide-react';
import { scrollToSection } from '../utils/scrollToSection';

export function BrandLogo() {
  return (
    <a
      href="#inicio"
      onClick={scrollToSection}
      className="flex min-h-11 items-center gap-3"
    >
      <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-white shadow-md shadow-primary/25 lg:size-12 lg:rounded-2xl">
        <HeartPulse className="size-6 lg:size-7" aria-hidden="true" />
      </span>
      <span className="text-lg font-bold tracking-tight lg:text-xl">
        Pet Health
      </span>
    </a>
  );
}
