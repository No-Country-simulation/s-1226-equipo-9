import type { MouseEvent } from 'react';

/**
 * Desplazamiento suave para los enlaces internos. Va por JS porque
 * `scroll-behavior: smooth` en CSS choca con el ajuste de ScrollTrigger.
 */
export const scrollToSection = (event: MouseEvent<HTMLAnchorElement>) => {
  const { hash } = event.currentTarget;
  const section = document.getElementById(hash.slice(1));
  const isModified = event.ctrlKey || event.metaKey || event.shiftKey;
  if (!section || isModified) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  event.preventDefault();
  window.history.pushState(window.history.state, '', hash);
  section.scrollIntoView({ behavior: 'smooth' });
};
