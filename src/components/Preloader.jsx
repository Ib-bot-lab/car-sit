import { useLayoutEffect, useRef, useState } from 'react';
import { gsap, prefersReduced } from '../lib/motion';

/** Lusion-style loader: giant counter bottom-left, a bar in the middle, then a curtain lift. */
export default function Preloader({ onDone, name = 'Nova Motors' }) {
  const ref = useRef(null);
  const [count, setCount] = useState(0);

  useLayoutEffect(() => {
    if (prefersReduced() || sessionStorage.getItem('nova.loaded')) {
      onDone();
      return;
    }
    const obj = { v: 0 };
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          sessionStorage.setItem('nova.loaded', '1');
          onDone();
        },
      });
      tl.to(obj, {
        v: 100,
        duration: 2.1,
        ease: 'power2.inOut',
        onUpdate: () => setCount(Math.round(obj.v)),
      })
        .to('.preloader-bar span', { scaleX: 1, duration: 2.1, ease: 'power2.inOut' }, 0)
        .to('.preloader-bar', { scaleX: 0, transformOrigin: 'right', duration: 0.5, ease: 'expo.in' })
        .to('.preloader-count, .preloader-word, .preloader-tag', { yPercent: 100, opacity: 0, duration: 0.6, ease: 'expo.in' }, '<')
        .to(ref.current, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' });
    }, ref);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="preloader" ref={ref} style={{ clipPath: 'inset(0 0 0% 0)' }}>
      <div className="preloader-tag">{name} — Est. 2009</div>
      <div className="preloader-bar">
        <span />
      </div>
      <div className="preloader-count">{String(count).padStart(3, '0')}</div>
      <div className="preloader-word">warming up the engine…</div>
    </div>
  );
}
