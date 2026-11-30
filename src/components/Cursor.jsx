import { useEffect, useRef } from 'react';
import { gsap } from '../lib/motion';

/** Custom cursor: a dot + a trailing ring that grows over links and shows "View" over cars. */
export default function Cursor() {
  const ring = useRef(null);
  const dot = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(hover: none)').matches) return;
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.5, ease: 'power3.out' });
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.5, ease: 'power3.out' });
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.08 });
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.08 });

    const move = (e) => {
      rx(e.clientX);
      ry(e.clientY);
      dx(e.clientX);
      dy(e.clientY);
    };
    const over = (e) => {
      const view = e.target.closest('[data-cursor="view"]');
      const link = e.target.closest('a, button, select, input[type=range], [data-cursor="link"]');
      ring.current.classList.toggle('is-view', !!view);
      ring.current.classList.toggle('is-link', !view && !!link);
      ring.current.textContent = view ? view.dataset.cursorLabel || 'View' : '';
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseover', over);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseover', over);
    };
  }, []);

  return (
    <>
      <div className="cursor" ref={ring} />
      <div className="cursor-dot" ref={dot} />
    </>
  );
}
