import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip);

let lenisInstance: Lenis | null = null;

export function setSmoothScrollPaused(paused: boolean): void {
  if (!lenisInstance) return;
  if (paused) {
    lenisInstance.stop();
  } else {
    lenisInstance.start();
  }
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function animateFlipChange(targets: Element[], mutate: () => void): void {
  if (prefersReducedMotion() || targets.length === 0) {
    mutate();
    return;
  }

  const state = Flip.getState(targets, { props: 'opacity' });
  mutate();
  Flip.from(state, {
    duration: 0.44,
    ease: 'power2.out',
    stagger: 0.03,
    simple: true,
    onEnter: (elements) =>
      gsap.fromTo(
        elements,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.36, ease: 'power2.out' }
      ),
  });
}

export function initMotion(): gsap.MatchMedia {
  const mm = gsap.matchMedia();

  // Top scroll-progress hairline (works lightly even on mobile)
  const progressBar = document.querySelector<HTMLElement>('.scroll-progress');
  const updateProgress = () => {
    if (!progressBar) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    progressBar.style.transform = `scaleX(${ratio})`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  updateProgress();

  mm.add(
    {
      reduceMotion: '(prefers-reduced-motion: reduce)',
      desktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
      mobile: '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
    },
    (context) => {
      const { reduceMotion, desktop } = context.conditions ?? {};
      if (reduceMotion) {
        gsap.set('[data-curtain], [data-curtain] img', {
          clearProps: 'all',
          opacity: 1,
          clipPath: 'none',
          scale: 1,
        });
        return;
      }

      let tickerCb: ((time: number) => void) | null = null;
      let splitInstance: SplitText | null = null;

      if (desktop && window.matchMedia('(pointer: fine)').matches) {
        lenisInstance = new Lenis({
          duration: 1.0,
          smoothWheel: true,
          lerp: 0.11,
        });
        lenisInstance.on('scroll', () => {
          ScrollTrigger.update();
          updateProgress();
        });
        tickerCb = (time: number) => {
          lenisInstance?.raf(time * 1000);
        };
        gsap.ticker.add(tickerCb);
        gsap.ticker.lagSmoothing(0);
      }

      // 1. Hero masked line reveal via GSAP SplitText once fonts are ready
      const heroTitle = document.querySelector<HTMLElement>('[data-split-hero]');
      const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
      let cancelled = false;

      fontsReady.then(() => {
        if (cancelled || !heroTitle) return;
        splitInstance = SplitText.create(heroTitle, {
          type: 'lines',
          mask: 'lines',
          linesClass: 'split-line',
          autoSplit: true,
          onSplit(self) {
            return gsap.from(self.lines, {
              yPercent: 105,
              duration: 0.82,
              stagger: 0.075,
              ease: 'power3.out',
              clearProps: 'transform',
            });
          },
        });
      });

      // 2. Photographic curtain reveal for Flagship Spotlight
      const curtain = document.querySelector<HTMLElement>('[data-curtain]');
      if (curtain) {
        const innerImg = curtain.querySelector<HTMLImageElement>('img');
        gsap.fromTo(
          curtain,
          { clipPath: 'inset(10% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.9,
            ease: 'power3.out',
            clearProps: 'clipPath',
            scrollTrigger: {
              trigger: curtain,
              start: 'top 86%',
              once: true,
            },
          }
        );

        if (innerImg) {
          gsap.fromTo(
            innerImg,
            { scale: 1.06 },
            {
              scale: 1,
              duration: 1.05,
              ease: 'power3.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: curtain,
                start: 'top 86%',
                once: true,
              },
            }
          );
        }
      }

      return () => {
        cancelled = true;
        splitInstance?.revert();
        if (tickerCb) gsap.ticker.remove(tickerCb);
        lenisInstance?.destroy();
        lenisInstance = null;
      };
    }
  );

  return mm;
}
