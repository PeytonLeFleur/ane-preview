// American Numismatic Exchange: scroll scenes for the home page and the two series pages. Requires GSAP and
// ScrollTrigger (loaded before this file, on those pages only). Runs only when the head script enabled motion,
// so visitors who prefer reduced motion never get these effects. The pages work the same without this file.
(() => {
  if (!window.gsap || !window.ScrollTrigger || !document.documentElement.classList.contains('motion')) return;
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  const one = s => document.querySelector(s);

  // Home hero: the two coins drift apart slightly as the page scrolls, and the measuring rings turn.
  if (one('.hero-stage')) {
    const st = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 };
    gsap.to('.hero-coin--front .par', { yPercent: -7, ease: 'none', scrollTrigger: st });
    gsap.to('.hero-coin--back .par', { yPercent: -24, xPercent: 6, ease: 'none', scrollTrigger: st });
    gsap.to('.hero .rings', { rotate: 18, ease: 'none', scrollTrigger: st });
  }

  // The year band: numerals rise in sequence.
  if (one('.years')) {
    gsap.from('.years .year', {
      yPercent: 38, opacity: 0, duration: 1.2, ease: 'power3.out', stagger: 0.14,
      scrollTrigger: { trigger: '.years', start: 'top 84%', once: true },
    });
    gsap.from('.years .year-note', {
      y: 16, opacity: 0, duration: 0.9, ease: 'power2.out', stagger: 0.14, delay: 0.25,
      scrollTrigger: { trigger: '.years', start: 'top 84%', once: true },
    });
  }

  // Coin viewers: the coin settles into its rings as the section arrives; the rays behind a Peace dollar turn slowly.
  gsap.utils.toArray('.feature .viewer-stage').forEach(stage => {
    gsap.from(stage.querySelectorAll('.viewer-face'), {
      scale: 0.9, ease: 'none',
      scrollTrigger: { trigger: stage, start: 'top 95%', end: 'center 55%', scrub: 0.6 },
    });
  });
  gsap.utils.toArray('.rays').forEach(rays => {
    gsap.to(rays, { rotate: 24, ease: 'none', scrollTrigger: { trigger: rays, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
  });

  // Loupe details open one after another, as if moving a glass across the coin.
  gsap.utils.toArray('.loupes').forEach(group => {
    gsap.from(group.querySelectorAll('.loupe-img'), {
      scale: 0.7, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: 0.16,
      scrollTrigger: { trigger: group, start: 'top 80%', once: true },
    });
    gsap.from(group.querySelectorAll('figcaption'), {
      y: 18, opacity: 0, duration: 0.9, ease: 'power2.out', stagger: 0.16, delay: 0.2,
      scrollTrigger: { trigger: group, start: 'top 80%', once: true },
    });
  });
})();
