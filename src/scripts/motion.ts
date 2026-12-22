import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export function initAureliaMotion() {
  const win = window as unknown as { __aureliaMotionInited?: boolean };
  if (win.__aureliaMotionInited) return;
  win.__aureliaMotionInited = true;

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced) {
    document.querySelectorAll('.reveal-up').forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const isInternalNav = document.documentElement.dataset.internalNav === '1';
  if (isInternalNav) {
    delete document.documentElement.dataset.internalNav;
  }

  document.documentElement.classList.add('motion-ready');

  // 1. Lenis Smooth Inertia Scroll synced to GSAP
  const lenis = new Lenis({
    lerp: 0.085,
    smoothWheel: true,
    wheelMultiplier: 0.92,
    touchMultiplier: 1.5,
  });

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // Smooth anchor scrolling for in-page hashes
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        lenis.scrollTo(target as HTMLElement, { offset: -86, duration: 1.05 });
      }
    });
  });

  // 2. Scroll Progress Hairline
  const progressBar = document.getElementById('scroll-progress');
  if (progressBar) {
    gsap.to(progressBar, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.15,
      },
    });
  }

  // 3. Elastic Dripping Navbar stretch reacting to scroll velocity
  const dripSvg = document.querySelector<HTMLElement>('[data-motion-drip]');
  if (dripSvg) {
    gsap.set(dripSvg, { transformOrigin: 'top center' });
    const setDripScale = gsap.quickTo(dripSvg, 'scaleY', {
      duration: 0.45,
      ease: 'elastic.out(1, 0.5)',
    });
    let settleTimer: ReturnType<typeof setTimeout> | null = null;
    lenis.on('scroll', (e: { velocity: number }) => {
      const v = Math.min(Math.abs(e.velocity || 0), 28);
      setDripScale(1 + (v / 28) * 0.42);
      if (settleTimer) clearTimeout(settleTimer);
      settleTimer = setTimeout(() => setDripScale(1), 90);
    });
  }

  // 4. Hero Entrance Choreography (only on homepage)
  // Avoids FOUC / double-play when returning from internal pages (where preloader is skipped)
  // and keeps ScrollTrigger parallax from fighting entrance transforms on the same elements.
  const heroSec = document.getElementById('beranda');
  if (heroSec) {
    const wordmark = heroSec.querySelector('[data-hero-wordmark]');
    const model = heroSec.querySelector('[data-hero-model]');
    const topItems = heroSec.querySelectorAll('[data-hero-top]');
    const badge = heroSec.querySelector('[data-hero-badge]');
    const cta = heroSec.querySelector('[data-hero-cta]');

    let parallaxBound = false;
    const setupHeroParallax = () => {
      if (parallaxBound) return;
      parallaxBound = true;
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        if (wordmark) {
          gsap.fromTo(wordmark, { xPercent: 0, yPercent: 0, scale: 1 }, {
            xPercent: -8, yPercent: -14, scale: 1.04, ease: 'none', immediateRender: false,
            scrollTrigger: { trigger: heroSec, start: 'top top', end: 'bottom top', scrub: 0.9 },
          });
        }
        if (model) {
          gsap.fromTo(model, { yPercent: 0, scale: 1 }, {
            yPercent: 7, scale: 1.03, ease: 'none', immediateRender: false,
            scrollTrigger: { trigger: heroSec, start: 'top top', end: 'bottom top', scrub: 0.9 },
          });
        }
        if (badge) {
          gsap.fromTo(badge, { y: 0 }, {
            y: -26, ease: 'none', immediateRender: false,
            scrollTrigger: { trigger: heroSec, start: 'top top', end: 'bottom top', scrub: 0.8 },
          });
        }
        if (cta) {
          gsap.fromTo(cta, { y: 0 }, {
            y: -18, ease: 'none', immediateRender: false,
            scrollTrigger: { trigger: heroSec, start: 'top top', end: 'bottom top', scrub: 0.8 },
          });
        }
      });
      mm.add('(max-width: 1023px)', () => {
        if (wordmark) {
          gsap.fromTo(wordmark, { xPercent: 0 }, {
            xPercent: -10, ease: 'none', immediateRender: false,
            scrollTrigger: { trigger: heroSec, start: 'top top', end: 'bottom top', scrub: 0.8 },
          });
        }
      });
    };

    if (isInternalNav || window.scrollY > 40) {
      setupHeroParallax();
    } else {
      const heroTl = gsap.timeline({
        defaults: { ease: 'power4.out' },
        onComplete: setupHeroParallax,
      });
      if (wordmark) {
        heroTl.from(wordmark, { y: 40, scale: 1.05, opacity: 0, duration: 0.85, ease: 'expo.out' }, 0.04);
      }
      if (model) {
        heroTl.from(model, { y: 36, scale: 1.03, opacity: 0, duration: 0.82, ease: 'power3.out' }, 0.1);
      }
      if (topItems.length) {
        heroTl.from(topItems, { y: -10, opacity: 0, stagger: 0.06, duration: 0.5 }, 0.16);
      }
      if (badge) {
        heroTl.from(badge, { y: 18, opacity: 0, scale: 0.96, duration: 0.6, ease: 'back.out(1.4)' }, 0.22);
      }
      if (cta) {
        heroTl.from(cta, { y: 16, opacity: 0, duration: 0.58 }, 0.26);
      }
    }
  }

  // 5. Curtain Image Reveals
  document.querySelectorAll<HTMLElement>('[data-curtain]').forEach((wrap) => {
    const img = wrap.querySelector('img');
    const radius = wrap.dataset.curtainRadius || '24px';
    gsap.fromTo(
      wrap,
      { clipPath: `inset(10% 0% 0% 0% round ${radius})` },
      {
        clipPath: `inset(0% 0% 0% 0% round ${radius})`,
        duration: 0.95,
        ease: 'power3.out',
        scrollTrigger: { trigger: wrap, start: 'top 88%', once: true },
      }
    );
    if (img) {
      gsap.fromTo(
        img,
        { scale: 1.12 },
        {
          scale: 1.0,
          duration: 1.2,
          ease: 'power3.out',
          scrollTrigger: { trigger: wrap, start: 'top 88%', once: true },
        }
      );
    }
  });

  // 6. Philosophy Inline Micro-Photo Pop (never hidden!)
  const inlinePops = document.querySelectorAll('[data-inline-pop]');
  if (inlinePops.length) {
    gsap.fromTo(
      inlinePops,
      { scale: 0.72, rotation: -12 },
      {
        scale: 1,
        rotation: 0,
        duration: 0.65,
        stagger: 0.14,
        ease: 'back.out(2)',
        scrollTrigger: { trigger: '#filosofi', start: 'top 92%', once: true },
      }
    );
  }

  // 7. Rating Counter Roll-Up
  document.querySelectorAll<HTMLElement>('[data-counter]').forEach((el) => {
    const target = parseFloat(el.dataset.counter || '0');
    const decimals = el.dataset.counterDecimals ? parseInt(el.dataset.counterDecimals, 10) : 1;
    const obj = { val: 0 };
    gsap.to(obj, {
      val: target,
      duration: 1.35,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      onUpdate: () => {
        el.textContent = obj.val.toFixed(decimals);
      },
    });
  });

  // 8. Scrubbed Vertical / Rotational Parallax
  document.querySelectorAll<HTMLElement>('[data-scrub-y]').forEach((el) => {
    const yVal = parseFloat(el.dataset.scrubY || '-36');
    const rotVal = parseFloat(el.dataset.scrubRot || '0');
    gsap.fromTo(
      el,
      { y: -yVal * 0.45, rotation: rotVal ? -rotVal * 0.5 : 0 },
      {
        y: yVal,
        rotation: rotVal,
        ease: 'none',
        scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: 1 },
      }
    );
  });

  // 9. Macro Coral Bottle Dramatic Scrub
  const macroBottle = document.querySelector<HTMLElement>('[data-macro-bottle]');
  if (macroBottle) {
    gsap.fromTo(
      macroBottle,
      { y: 60, rotation: -24, scale: 0.92 },
      {
        y: -45,
        rotation: -12,
        scale: 1.06,
        ease: 'none',
        scrollTrigger: { trigger: macroBottle.closest('[data-macro-banner]') || macroBottle, start: 'top bottom', end: 'bottom top', scrub: 1.1 },
      }
    );
  }

  // 10. Footer Giant Wordmark Rise + Tilted Tube Glide
  const footerWordmark = document.querySelector<HTMLElement>('[data-footer-wordmark]');
  const footerTube = document.querySelector<HTMLElement>('[data-footer-tube]');
  if (footerWordmark) {
    gsap.from(footerWordmark, {
      yPercent: 45,
      opacity: 0.25,
      duration: 1.0,
      ease: 'power4.out',
      scrollTrigger: { trigger: 'footer', start: 'top 90%', once: true },
    });
  }
  if (footerTube) {
    gsap.from(footerTube, {
      y: -60,
      rotation: -10,
      opacity: 0,
      duration: 1.05,
      ease: 'back.out(1.4)',
      scrollTrigger: { trigger: 'footer', start: 'top 85%', once: true },
    });
  }

  // 11. Subtle Magnetic Buttons (desktop fine pointer only)
  if (window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((btn) => {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3.out' });
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        xTo((e.clientX - (rect.left + rect.width / 2)) * 0.2);
        yTo((e.clientY - (rect.top + rect.height / 2)) * 0.26);
      });
      btn.addEventListener('mouseleave', () => {
        xTo(0);
        yTo(0);
      });
    });
  }
}
