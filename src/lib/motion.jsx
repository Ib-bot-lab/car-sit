import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
// Phones resize the viewport when the address bar shows/hides; don't re-measure pins on that.
ScrollTrigger.config({ ignoreMobileResize: true });
export { gsap, ScrollTrigger };

export const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis = null;
export const getLenis = () => lenis;

/** Smooth scrolling (Lenis) driven by GSAP's ticker so ScrollTrigger stays in sync. */
export function useSmoothScroll(enabled = true) {
  useEffect(() => {
    if (!enabled || prefersReduced()) return;
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenis = null;
    };
  }, [enabled]);
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true });
  else window.scrollTo(0, 0);
}

/** Fade/slide in every `.reveal` inside the container as it enters the viewport. */
export function useReveal(deps = []) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const els = root.querySelectorAll('.reveal');
    if (prefersReduced()) {
      gsap.set(els, { opacity: 1, y: 0 });
      return;
    }
    const ctx = gsap.context(() => {
      ScrollTrigger.batch(els, {
        start: 'top 92%',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, overwrite: true }),
      });
    }, root);
    const t = setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => {
      clearTimeout(t);
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
}

/** Splits text into masked characters that slide up. */
export function SplitText({ text, className = '', delay = 0, stagger = 0.035, as: Tag = 'span', trigger = 'mount' }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const chars = ref.current.querySelectorAll('.ch');
    if (prefersReduced()) return;
    const ctx = gsap.context(() => {
      gsap.set(chars, { yPercent: 115, rotate: 6 });
      const anim = { yPercent: 0, rotate: 0, duration: 1.2, ease: 'expo.out', stagger, delay };
      if (trigger === 'scroll') {
        gsap.to(chars, { ...anim, scrollTrigger: { trigger: ref.current, start: 'top 88%', once: true } });
      } else {
        gsap.to(chars, anim);
      }
    }, ref);
    return () => ctx.revert();
  }, [text, delay, stagger, trigger]);

  const words = String(text).split(' ');
  return (
    <Tag ref={ref} className={`split ${className}`} aria-label={text}>
      {words.map((w, wi) => (
        <span key={wi} aria-hidden="true" style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
          {[...w].map((c, ci) => (
            <span className="ch-wrap" key={ci}>
              <span className="ch">{c}</span>
            </span>
          ))}
          {wi < words.length - 1 && <span className="ch-wrap">&nbsp;</span>}
        </span>
      ))}
    </Tag>
  );
}

/** Statement text whose words light up as you scroll through it. Supports *emphasis*. */
export function WordReveal({ text, className = '' }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const words = ref.current.querySelectorAll('.w');
    if (prefersReduced()) {
      gsap.set(words, { opacity: 1 });
      return;
    }
    const ctx = gsap.context(() => {
      gsap.to(words, {
        opacity: 1,
        stagger: 0.1,
        ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top 80%', end: 'bottom 45%', scrub: true },
      });
    }, ref);
    return () => ctx.revert();
  }, [text]);

  const parts = text.split(' ');
  return (
    <p ref={ref} className={`statement word-reveal ${className}`}>
      {parts.map((p, i) => {
        const em = p.startsWith('*') && p.replace(/[.,!?]$/, '').endsWith('*');
        const clean = p.replace(/\*/g, '');
        return (
          <span key={i} className="w">
            {em ? <em className="serif-i">{clean}</em> : clean}{' '}
          </span>
        );
      })}
    </p>
  );
}

/** Counts up to `to` when scrolled into view. */
export function Counter({ to, duration = 2, suffix = '' }) {
  const ref = useRef(null);
  const [val, setVal] = useState(prefersReduced() ? to : 0);
  useEffect(() => {
    if (prefersReduced()) return;
    const obj = { v: 0 };
    const st = ScrollTrigger.create({
      trigger: ref.current,
      start: 'top 90%',
      once: true,
      onEnter: () => gsap.to(obj, { v: to, duration, ease: 'power3.out', onUpdate: () => setVal(Math.round(obj.v)) }),
    });
    return () => st.kill();
  }, [to, duration]);
  return (
    <span ref={ref}>
      {val.toLocaleString('en-US')}
      {suffix && <sup>{suffix}</sup>}
    </span>
  );
}

/** Element gently follows the cursor while hovered. */
export function useMagnetic(strength = 0.35) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(hover: none)').matches) return;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    const move = (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const leave = () => {
      xTo(0);
      yTo(0);
    };
    el.addEventListener('mousemove', move);
    el.addEventListener('mouseleave', leave);
    return () => {
      el.removeEventListener('mousemove', move);
      el.removeEventListener('mouseleave', leave);
    };
  }, [strength]);
  return ref;
}
