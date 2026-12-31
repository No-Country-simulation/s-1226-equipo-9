import type { ComponentProps } from 'react';

/** Marco de celular; las capturas van dentro con `absolute inset-0`. */
export function PhoneFrame({ children, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className="rounded-[2.9rem] bg-foreground p-2.5 shadow-[0_40px_70px_-30px_rgb(16_48_43/0.6)]"
      {...props}
    >
      <div className="relative aspect-[390/844] overflow-hidden rounded-[2.3rem] bg-white">
        {children}
      </div>
    </div>
  );
}
