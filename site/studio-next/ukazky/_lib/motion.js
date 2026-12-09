/* Společná pohybová vrstva ukázek EasyForLife (redesign 12/2026).
   GSAP 3 + ScrollTrigger + SplitText (zdarma od 3.13) + Lenis (MIT).
   – [data-split]        nadpis se odhalí po řádcích (data-split="chars" po písmenech)
   – [data-rv]           prvek vyjede při scrollu (data-rv="2" = pořadí ve skupině)
   – [data-px="-.15"]    parallax (podíl výšky prvku)
   – <html data-lenis="off"> vypne plynulý scroll (e-shopy, formuláře)
   Při prefers-reduced-motion se nic nehýbe a vše je hned vidět. */
(() => {
  const d = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const done = () => { d.classList.remove("mo"); d.classList.add("mo-done"); };
  if (reduce || !window.gsap || !window.ScrollTrigger) { done(); window.dispatchEvent(new CustomEvent("motion:ready", { detail: { reduce: true } })); return; }
  const { gsap } = window;
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);

  // plynulý scroll jen myší/trackpadem, dotyk nechat nativní
  let lenis = null;
  if (d.dataset.lenis !== "off" && window.Lenis && matchMedia("(pointer:fine)").matches) {
    lenis = new Lenis({ lerp: 0.1, anchors: { offset: -72 } });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll("[data-lenis-prevent], dialog").forEach((el) => el.setAttribute("data-lenis-prevent", ""));
  }

  // odhalení prvků při scrollu
  const rv = gsap.utils.toArray("[data-rv]");
  gsap.set(rv, { autoAlpha: 0, y: 36 });
  ScrollTrigger.batch(rv, {
    start: "top 90%", once: true,
    onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.85, ease: "power3.out", stagger: 0.08, overwrite: true }),
  });

  // parallax
  gsap.utils.toArray("[data-px]").forEach((el) => {
    const k = parseFloat(el.dataset.px) || -0.12;
    gsap.fromTo(el, { yPercent: -k * 50 }, { yPercent: k * 50, ease: "none",
      scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
  });

  // nadpisy po řádcích / písmenech (až s načteným písmem, ať se řádky nezlomí jinak)
  const splitAll = () => {
    document.querySelectorAll("[data-split]").forEach((el) => {
      if (!window.SplitText) { el.style.visibility = "visible"; return; }
      const chars = el.dataset.split === "chars";
      const inHero = el.getBoundingClientRect().top < innerHeight;
      SplitText.create(el, {
        type: chars ? "words,chars" : "lines", mask: chars ? undefined : "lines", autoSplit: !chars, aria: "auto",
        onSplit(s) {
          el.style.visibility = "visible";
          const t = chars ? s.chars : s.lines;
          const v = chars ? { yPercent: 60, rotate: () => gsap.utils.random(-14, 14), autoAlpha: 0, duration: 0.7, ease: "back.out(2.2)", stagger: 0.03 }
                          : { yPercent: 110, duration: 1.05, ease: "expo.out", stagger: 0.09 };
          return gsap.from(t, inHero ? { ...v, delay: 0.1 } : { ...v, scrollTrigger: { trigger: el, start: "top 88%", once: true } });
        },
      });
    });
    done();
  };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(splitAll);

  window.M = { gsap, lenis, reduce: false };
  window.dispatchEvent(new CustomEvent("motion:ready", { detail: { reduce: false } }));
})();
