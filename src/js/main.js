/* ==========================================================================
   main.js — greeting, dock navigation, smooth scroll (Lenis) and gentle
   GSAP ScrollTrigger motion (soft reveals, morning-to-afternoon sky).
   Everything is progressive: without JS or with "reduce motion" the page
   is fully readable and usable.
   ========================================================================== */
(function () {
  "use strict";

  const doc = document.documentElement;
  const body = document.body;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dock = document.querySelector(".dock");
  let lenis = null;

  /* ------------------------------------------------------------------
     Greeting — follows the visitor's own clock
     ------------------------------------------------------------------ */
  const greeting = document.querySelector("[data-greeting] .greeting_text");
  if (greeting) {
    const h = new Date().getHours();
    let text = "Magandang gabi! Bukas pa kami hanggang alas-nuwebe — parine na!";
    if (h < 6) text = "Aba'y kaaga mo! Bukas kami pagsapit ng alas-sais.";
    else if (h < 11) text = "Magandang umaga! Mainit pa ang pandesal, parine na!";
    else if (h < 14) text = "Magandang tanghali! Ang init ga? Palamig muna.";
    else if (h < 18) text = "Magandang hapon! Merienda na ga?";
    else if (h >= 21) text = "Ala eh, sarado na kami. Balik ka bukas, ha!";
    greeting.textContent = text;
  }

  /* ------------------------------------------------------------------
     Dock: hidden on the hero, appears once you start reading;
     highlights the part of the page you're in
     ------------------------------------------------------------------ */
  if (dock) {
    const hero = document.querySelector(".simula");
    const showDock = () => {
      const limit = hero ? hero.offsetHeight * 0.55 : 300;
      dock.classList.toggle("is-hidden", window.scrollY < limit);
    };
    window.addEventListener("scroll", showDock, { passive: true });
    dock.addEventListener("focusin", () => dock.classList.remove("is-hidden"));
    showDock();

    const links = Array.from(dock.querySelectorAll(".dock_link"));
    const targets = links
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);

    if ("IntersectionObserver" in window) {
      const spy = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            links.forEach((a) =>
              a.getAttribute("href") === "#" + entry.target.id
                ? a.setAttribute("aria-current", "location")
                : a.removeAttribute("aria-current")
            );
          });
        },
        { rootMargin: "-45% 0px -50% 0px" }
      );
      targets.forEach((t) => spy.observe(t));
    }
  }

  /* ------------------------------------------------------------------
     Stop here if motion is off or GSAP failed to load
     ------------------------------------------------------------------ */
  if (reduceMotion || !window.gsap || !window.ScrollTrigger) {
    doc.classList.remove("motion");
    return;
  }

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: "power2.out", duration: 1.4 });

  /* ------------------------------------------------------------------
     Smooth scroll (Lenis) driven by GSAP's ticker — a little slower
     than usual, to match the mood
     ------------------------------------------------------------------ */
  if (window.Lenis) {
    lenis = new window.Lenis({
      duration: 1.5,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      smoothWheel: true,
    });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // In-page anchors: smooth scroll + move focus for keyboard / screen readers
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const focusTarget = () => {
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      };
      if (lenis) {
        lenis.scrollTo(target, { duration: 1.8, onComplete: focusTarget });
      } else {
        target.scrollIntoView({ behavior: "smooth" });
        focusTarget();
      }
    });
  });

  /* ------------------------------------------------------------------
     Hero: soft entrance, scene drifts up a little as you scroll
     ------------------------------------------------------------------ */
  gsap.from(".simula [data-soft]", {
    y: 30,
    autoAlpha: 0,
    filter: "blur(6px)",
    duration: 1.6,
    stagger: 0.15,
    delay: 0.1,
    clearProps: "filter",
  });
  gsap.to(".simula_scene", {
    yPercent: -6,
    ease: "none",
    scrollTrigger: { trigger: ".simula", start: "top top", end: "bottom top", scrub: true },
  });

  /* ------------------------------------------------------------------
     Soft reveal: fade up with a little blur, one after another
     ------------------------------------------------------------------ */
  ScrollTrigger.batch("main section:not(.simula) [data-soft]", {
    start: "top 88%",
    once: true,
    onEnter: (els) =>
      gsap.fromTo(
        els,
        { y: 30, autoAlpha: 0, filter: "blur(6px)" },
        { y: 0, autoAlpha: 1, filter: "blur(0px)", stagger: 0.12, clearProps: "filter" }
      ),
  });
  gsap.set("main section:not(.simula) [data-soft]", { autoAlpha: 0 });

  /* ------------------------------------------------------------------
     Sky: the page background slowly moves from morning to afternoon
     as you read the menu
     ------------------------------------------------------------------ */
  const paper = getComputedStyle(doc).getPropertyValue("--c-paper").trim() || "#F8EEDF";
  const skies = [
    { el: document.querySelector(".kwento"), color: paper },
    { el: document.querySelector(".menu_head"), color: paper },
    ...Array.from(document.querySelectorAll("[data-sky]")).map((el) => ({ el, color: el.dataset.sky })),
  ].filter((s) => s.el);

  skies.forEach(({ el, color }) => {
    ScrollTrigger.create({
      trigger: el,
      start: "top 55%",
      end: "bottom 55%",
      onToggle: (self) => {
        if (self.isActive) gsap.to(body, { backgroundColor: color, duration: 1.6, ease: "sine.inOut", overwrite: true });
      },
    });
  });

  // The little sun climbs onto its arc when each time block arrives
  gsap.utils.toArray(".oras").forEach((block) => {
    gsap.from(block.querySelector(".sunpath_sun"), {
      scale: 0,
      transformOrigin: "50% 50%",
      duration: 1.2,
      ease: "back.out(2)",
      scrollTrigger: { trigger: block, start: "top 70%" },
    });
  });

  /* ------------------------------------------------------------------
     Evening: the string lights switch on one by one
     ------------------------------------------------------------------ */
  const gabi = document.querySelector(".gabi");
  if (gabi) {
    ScrollTrigger.create({
      trigger: gabi,
      start: "top 75%",
      once: true,
      onEnter: () => gabi.classList.add("is-on"),
    });
  }

  // Recalculate positions once images / fonts settle
  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
