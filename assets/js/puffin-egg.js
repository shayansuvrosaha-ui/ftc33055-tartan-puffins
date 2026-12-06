/* ==========================================================================
   Tartan Puffins · FTC Team #33055 — puffin scene (home intro + logo)
   --------------------------------------------------------------------------
   In a round window in the middle of the screen, a puffin flies in, dives,
   comes up with fish in its beak, and the team number 33055 hovers above it.

   - It plays by itself whenever someone lands on the home page (the page's
     <body> has data-puffin-intro), and on any page when the puffin logo in
     the header is clicked.
   - Click anywhere or press Esc to skip/close; it also closes by itself.

   - Uses the browser's built-in Web Animations API (element.animate), so no
     libraries and no build step. Only transform and opacity are animated.
   - Every timing lives in the MOTION table below.
   - Visitors whose device asks for reduced motion get the finished picture
     with a short fade and nothing moving.
   - The scene is only created on the first click, so pages load no slower.
   ========================================================================== */
(() => {
    const trigger = document.querySelector("[data-puffin-egg]");
    if (!trigger || !("animate" in Element.prototype)) return;

    /* ---- Timing (milliseconds) ---------------------------------------- */
    const MOTION = {
        fast: 180,
        normal: 350,
        slow: 600,
        flight: 2600,   // fly in → dive → catch → resurface
        flap: 130,      // one wing beat in the air
        paddle: 220,    // one wing stroke underwater
        swim: 900,      // the school of fish crossing
        wave: 3200,     // one wave length drifting past
        bob: 1100,      // floating on the water
        hover: 1600,    // 33055 drifting up and down
        hold: 4000,     // how long the finished scene stays up (logo click)
        introHold: 2500, // the same, for the home page intro — shorter, so the page isn't blocked long
        ease: {
            smooth: "cubic-bezier(0.22, 1, 0.36, 1)",
            inOut: "cubic-bezier(0.45, 0, 0.55, 1)",
            dive: "cubic-bezier(0.5, 0, 0.9, 0.6)",
        },
    };

    const FLY_START = 200;
    const at = (fraction) => FLY_START + fraction * MOTION.flight; // a moment in the flight
    const SCHOOL_AT = 1300;   // fish start swimming in
    const CATCH_AT = 2120;    // fish appear in the beak
    const NUMBER_AT = 2750;   // 33055 starts to rise
    const HOVER_AT = 3500;    // 33055 starts hovering

    /* Where the puffin is at each point of the flight, relative to where it
       floats at the end. Offsets are shares of MOTION.flight. */
    const PUFFIN_PATH = [
        { transform: "translate(-260px, -190px) rotate(-12deg)", easing: MOTION.ease.inOut },
        { offset: 0.36, transform: "translate(-60px, -120px) rotate(2deg)", easing: MOTION.ease.inOut },
        { offset: 0.46, transform: "translate(8px, -86px) rotate(28deg)", easing: MOTION.ease.dive },
        { offset: 0.56, transform: "translate(30px, 30px) rotate(78deg)", easing: MOTION.ease.inOut },
        { offset: 0.72, transform: "translate(18px, 62px) rotate(8deg)", easing: MOTION.ease.inOut },
        { offset: 0.84, transform: "translate(2px, 40px) rotate(-28deg)", easing: MOTION.ease.smooth },
        { offset: 0.93, transform: "translate(0px, -10px) rotate(-8deg)", easing: MOTION.ease.inOut },
        { transform: "translate(0px, 0px) rotate(0deg)" },
    ];

    /* ---- The scene (one SVG, 360 × 360, water line at y = 232) --------- */
    const wave = (y) => {
        let d = `M-90 ${y} q22.5 -6 45 0`;
        for (let i = 0; i < 11; i += 1) d += " t45 0";
        return d;
    };

    const fish = (x, y, rotate = 0, scale = 1) =>
        `<g class="pe-fish" transform="translate(${x} ${y}) rotate(${rotate}) scale(${scale})">` +
        `<path d="M0 0 C5 -6 13 -6 18 0 C13 6 5 6 0 0 Z M17 0 L23 -5 L23 5 Z"/>` +
        `<circle cx="4" cy="-1" r="1.1"/></g>`;

    const digits = "33055"
        .split("")
        .map((digit, i) => `<text class="pe-digit" x="${116 + i * 32}" y="120" text-anchor="middle">${digit}</text>`)
        .join("");

    const SCENE = `
<svg class="puffin-egg__scene" viewBox="0 0 360 360" aria-hidden="true" focusable="false">
  <defs><clipPath id="pe-clip"><circle cx="180" cy="180" r="178"/></clipPath></defs>
  <circle class="pe-sky" cx="180" cy="180" r="178"/>
  <g clip-path="url(#pe-clip)">
    <g class="pe-number">
      <text class="pe-label" x="180" y="70" text-anchor="middle">FTC TEAM</text>
      ${digits}
    </g>
    <path class="pe-water pe-drift" d="${wave(232)} V380 H-90 Z"/>
    <g class="pe-school" style="opacity:0">${fish(238, 268)}${fish(256, 282)}${fish(234, 294, 0, 0.85)}</g>
    <g transform="translate(214 232)">
      <ellipse class="pe-ring pe-ring--dive" rx="14" ry="4" style="opacity:0"/>
      <ellipse class="pe-ring pe-ring--dive" rx="14" ry="4" style="opacity:0"/>
      <circle class="pe-drop" cx="-8" cy="-3" r="2.2" style="opacity:0"/>
      <circle class="pe-drop" cx="0" cy="-4" r="2.6" style="opacity:0"/>
      <circle class="pe-drop" cx="9" cy="-3" r="2" style="opacity:0"/>
    </g>
    <g transform="translate(188 234)">
      <ellipse class="pe-ring pe-ring--up" rx="16" ry="4" style="opacity:0"/>
      <ellipse class="pe-ring pe-ring--up" rx="16" ry="4" style="opacity:0"/>
    </g>
    <g transform="translate(186 214)">
      <g class="pe-bob">
        <g class="pe-puffin">
          <path class="pe-ink" d="M-34 2 L-50 -4 L-42 12 Z"/>
          <path class="pe-orange" d="M-7 32 l-4 8 h10 z"/>
          <path class="pe-orange" d="M6 32 l-3 8 h10 z"/>
          <ellipse class="pe-ink" cx="0" cy="10" rx="36" ry="25"/>
          <ellipse class="pe-cream" cx="9" cy="19" rx="24" ry="14"/>
          <g class="pe-wing"><path class="pe-ink pe-wing-shape" d="M-24 6 C-12 -8 10 -8 20 2 C8 10 -8 14 -24 6 Z"/></g>
          <circle class="pe-ink" cx="24" cy="-14" r="19"/>
          <ellipse class="pe-cream" cx="29" cy="-11" rx="12.5" ry="12"/>
          <circle class="pe-ink" cx="32" cy="-15" r="2.6"/>
          <path class="pe-eyeline" d="M34.5 -13.5 l4 2.5"/>
          <g class="pe-beakfish">${fish(50, -6, 82)}${fish(54, -5, 96, 0.9)}${fish(57, -7, 110, 0.8)}</g>
          <path class="pe-orange" d="M40 -24 C49 -22 56 -16 59 -9 C55 -6 48 -3 40 -3 Z"/>
          <path class="pe-grey" d="M40 -24 C42.5 -23 44 -21 44 -19 L44 -6 C43 -4.5 41.5 -3.5 40 -3 Z"/>
          <path class="pe-stripe" d="M49 -20 C50.5 -15 50.5 -10 49 -5"/>
        </g>
      </g>
    </g>
    <path class="pe-water-front pe-drift" d="${wave(232)} V380 H-90 Z"/>
    <path class="pe-wave-line pe-drift" d="${wave(232)}"/>
  </g>
  <circle class="pe-rim" cx="180" cy="180" r="178"/>
</svg>`;

    /* ---- State --------------------------------------------------------- */
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let overlay = null;
    let animations = [];
    let fadeOut = null;
    let closeTimer = 0;
    let isOpen = false;

    const $ = (selector) => overlay.querySelector(selector);
    const $$ = (selector) => [...overlay.querySelectorAll(selector)];

    function run(element, keyframes, options) {
        const animation = element.animate(keyframes, { fill: "both", ...options });
        animations.push(animation);
        return animation;
    }

    function cancelAll() {
        animations.forEach((animation) => animation.cancel());
        animations = [];
    }

    function build() {
        overlay = document.createElement("div");
        overlay.className = "puffin-egg";
        overlay.hidden = true;
        overlay.tabIndex = -1;
        overlay.setAttribute("role", "dialog");
        overlay.setAttribute("aria-modal", "true");
        overlay.setAttribute("aria-label", "A puffin catches fish for FTC Team 33055");
        overlay.innerHTML =
            `<div class="puffin-egg__stage">${SCENE}</div>` +
            `<p class="puffin-egg__hint">Click anywhere or press Esc to close</p>`;
        overlay.addEventListener("click", close);
        document.body.appendChild(overlay);
    }

    /* ---- The full animation ------------------------------------------- */
    function playScene({ fadeIn = true } = {}) {
        const { ease } = MOTION;
        const splash = [
            { opacity: 0.9, transform: "scale(0.3)" },
            { opacity: 0, transform: "scale(2.6)" },
        ];

        // The intro skips this: the page is already dimmed by the cover from <head>.
        if (fadeIn) {
            run(overlay, [{ opacity: 0 }, { opacity: 1 }], { duration: MOTION.normal, easing: ease.smooth });
        }
        run($(".puffin-egg__stage"), [
            { opacity: 0, transform: "scale(0.94)" },
            { opacity: 1, transform: "scale(1)" },
        ], { duration: MOTION.slow, easing: ease.smooth });

        // Water drifts gently the whole time.
        $$(".pe-drift").forEach((el) =>
            run(el, [{ transform: "translateX(0)" }, { transform: "translateX(90px)" }], {
                duration: MOTION.wave, iterations: Infinity, easing: "linear", fill: "none",
            }));

        // Fly in, dive, catch, resurface.
        run($(".pe-puffin"), PUFFIN_PATH, { duration: MOTION.flight, delay: FLY_START });

        const wing = $(".pe-wing");
        run(wing, [{ transform: "rotate(-40deg)" }, { transform: "rotate(30deg)" }], {
            duration: MOTION.flap, delay: FLY_START, iterations: 9,
            direction: "alternate", easing: ease.inOut, fill: "none",
        });
        run(wing, [{ transform: "rotate(-25deg)" }, { transform: "rotate(15deg)" }], {
            duration: MOTION.paddle, delay: at(0.58), iterations: 3,
            direction: "alternate", easing: ease.inOut, fill: "none",
        });

        // Splash going in, and a smaller one coming out.
        $$(".pe-ring--dive").forEach((ring, i) =>
            run(ring, splash, {
                duration: MOTION.slow + 100, delay: at(0.54) + i * 120, easing: ease.smooth, fill: "forwards",
            }));
        $$(".pe-drop").forEach((drop, i) => {
            const dx = (i - 1) * 10;
            run(drop, [
                { opacity: 0, transform: "translate(0, 0)" },
                { opacity: 1, transform: `translate(${dx}px, -20px)`, offset: 0.4 },
                { opacity: 0, transform: `translate(${dx * 1.6}px, 6px)` },
            ], { duration: MOTION.slow, delay: at(0.54), easing: ease.inOut, fill: "forwards" });
        });
        $$(".pe-ring--up").forEach((ring, i) =>
            run(ring, splash, {
                duration: MOTION.slow, delay: at(0.9) + i * 120, easing: ease.smooth, fill: "forwards",
            }));

        // A small school swims into the puffin's path…
        run($(".pe-school"), [
            { opacity: 0, transform: "translateX(140px)" },
            { opacity: 1, transform: "translateX(100px)", offset: 0.15 },
            { opacity: 1, transform: "translateX(0px)", offset: 0.9 },
            { opacity: 0, transform: "translateX(-6px)" },
        ], { duration: MOTION.swim, delay: SCHOOL_AT, easing: "linear", fill: "forwards" });

        // …and ends up in its beak.
        run($(".pe-beakfish"), [{ opacity: 0 }, { opacity: 1 }], { duration: MOTION.fast, delay: CATCH_AT });

        // Floating on the water.
        run($(".pe-bob"), [
            { transform: "translateY(0) rotate(0deg)" },
            { transform: "translateY(3px) rotate(-3deg)" },
        ], {
            duration: MOTION.bob, delay: at(1), iterations: Infinity,
            direction: "alternate", easing: ease.inOut, fill: "none",
        });

        // The team number rises digit by digit, then hovers.
        run($(".pe-label"), [{ opacity: 0 }, { opacity: 1 }], { duration: MOTION.normal, delay: NUMBER_AT - 50 });
        $$(".pe-digit").forEach((digit, i) =>
            run(digit, [
                { opacity: 0, transform: "translateY(16px)" },
                { opacity: 1, transform: "translateY(0)" },
            ], { duration: MOTION.slow, delay: NUMBER_AT + i * 80, easing: ease.smooth }));
        run($(".pe-number"), [{ transform: "translateY(0)" }, { transform: "translateY(-6px)" }], {
            duration: MOTION.hover, delay: HOVER_AT, iterations: Infinity,
            direction: "alternate", easing: ease.inOut, fill: "none",
        });
    }

    /* ---- Open and close ------------------------------------------------ */
    let returnFocus = null;

    /* intro: true when it plays by itself on the home page, false for a logo click. */
    function open({ intro = false } = {}) {
        if (isOpen) return;
        if (!overlay) build();
        if (fadeOut) {
            fadeOut.cancel();
            fadeOut = null;
        }
        cancelAll();
        isOpen = true;
        returnFocus = intro ? null : trigger;
        $(".puffin-egg__hint").textContent = intro
            ? "Click anywhere or press Esc to skip"
            : "Click anywhere or press Esc to close";
        overlay.hidden = false;
        // The cover painted from <head> hands over to the scene in the same frame.
        document.documentElement.classList.remove("intro-pending");
        document.documentElement.style.overflow = "hidden";
        overlay.focus({ preventScroll: true });

        const hold = intro ? MOTION.introHold : MOTION.hold;
        if (reduceMotion.matches) {
            // The finished picture, no movement.
            if (!intro) run(overlay, [{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
            closeTimer = window.setTimeout(close, hold + 1500);
        } else {
            playScene({ fadeIn: !intro });
            closeTimer = window.setTimeout(close, HOVER_AT + hold);
        }
    }

    function finish() {
        cancelAll();
        if (fadeOut) {
            fadeOut.cancel();
            fadeOut = null;
        }
        overlay.hidden = true;
        document.documentElement.style.overflow = "";
        if (returnFocus) returnFocus.focus({ preventScroll: true });
    }

    // Tells the rest of the site (motion.js) that the scene is going away,
    // so the home page can rise in as the intro fades.
    function announceClose() {
        document.dispatchEvent(new CustomEvent("puffin:close", { detail: { intro: returnFocus === null } }));
    }

    function close() {
        if (!isOpen) return;
        isOpen = false;
        window.clearTimeout(closeTimer);
        announceClose();
        fadeOut = overlay.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: reduceMotion.matches ? 150 : MOTION.normal,
            easing: MOTION.ease.smooth,
            fill: "forwards",
        });
        fadeOut.finished.then(finish).catch(() => {
            /* cancelled because it was opened again — nothing to do */
        });
    }

    function closeNow() {
        if (!isOpen) return;
        isOpen = false;
        window.clearTimeout(closeTimer);
        announceClose();
        finish();
    }

    trigger.addEventListener("click", () => open());

    document.addEventListener("keydown", (event) => {
        if (!isOpen) return;
        if (event.key === "Escape") close();
        if (event.key === "Tab") event.preventDefault(); // keep focus on the scene while it is open
    });

    // Never keep animating in a background tab.
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") closeNow();
    });

    // Home page intro: play as soon as the page is on screen. If the page was
    // opened in a background tab, wait until the visitor switches to it, so
    // they don't miss it.
    if (document.body.hasAttribute("data-puffin-intro")) {
        const startIntro = () => open({ intro: true });
        if (document.visibilityState === "visible") {
            startIntro();
        } else {
            const whenVisible = () => {
                if (document.visibilityState !== "visible") return;
                document.removeEventListener("visibilitychange", whenVisible);
                startIntro();
            };
            document.addEventListener("visibilitychange", whenVisible);
        }
    }
})();
