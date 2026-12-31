import { BrandLogo } from './BrandLogo';

export function LandingFooter() {
  return (
    <footer className="mx-auto flex max-w-[77.5rem] flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between lg:px-5">
      <BrandLogo />
      <p className="text-muted-foreground">
        Proyecto desarrollado en No Country.
      </p>
    </footer>
  );
}
