/* ==========================================================================
   Tartan Puffins · FTC Team #33055 — interactions
   --------------------------------------------------------------------------
   1. Robot version switcher in the home page code panel (V1 / V2 / V3)
   2. Scroll progress line under the header
   3. Sliding underline in the menu
   4. Hero entrance, handed off from the puffin intro
   5. Content blocks rise in once as they scroll into view

   Rules (from the motion skills, adapted to plain JS):
   - Only transform and opacity animate. All timings live in MOTION.
   - Reduced motion (and very low-end devices) get instant changes; nothing
     is ever hidden unless this script is running.
   - The site works fully without this file.
   (Light/dark circle reveal lives in main.js; page transitions are CSS.)
   ========================================================================== */
(() => {
    const root = document.documentElement;

    const MOTION = {
        fast: 180,
        normal: 350,
        slow: 600,
        type: 650,      // typing one code snippet
        stagger: 80,    // between items revealed together (0.05–0.10 s rule)
        maxStagger: 5,  // never wait more than 5 × stagger
        ease: {
            smooth: "cubic-bezier(0.22, 1, 0.36, 1)",
        },
    };

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const isLowEnd = () => {
        const nav = navigator;
        return (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) ||
            (nav.deviceMemory === undefined && nav.hardwareConcurrency <= 4);
    };
    // essential = still runs on low-end devices (but never with reduced motion)
    const shouldAnimate = ({ essential = false } = {}) =>
        !reduceMotion.matches && (essential || !isLowEnd());

    const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

    /* ---- Wait for the home intro, if one is playing --------------------- */
    function whenPageReady(callback) {
        const overlay = document.querySelector(".puffin-egg");
        const introPlaying = overlay && !overlay.hidden;
        const introWaiting = document.body.hasAttribute("data-puffin-intro") &&
            document.visibilityState !== "visible";
        if (!introPlaying && !introWaiting) {
            callback();
            return;
        }
        let done = false;
        const go = () => {
            if (done) return;
            done = true;
            callback();
        };
        document.addEventListener("puffin:close", go, { once: true });
        // Safety net in case the intro never reports back.
        const arm = () => window.setTimeout(go, 9000);
        if (document.visibilityState === "visible") arm();
        else document.addEventListener("visibilitychange", arm, { once: true });
    }

    /* ---- 2. Scroll progress line ---------------------------------------- */
    const masthead = document.querySelector(".masthead");
    if (masthead) {
        const bar = document.createElement("div");
        bar.className = "scroll-progress";
        bar.setAttribute("aria-hidden", "true");
        masthead.append(bar);
        let queued = false;
        const update = () => {
            queued = false;
            const max = root.scrollHeight - window.innerHeight;
            const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
            bar.style.transform = `scaleX(${progress})`;
        };
        const queue = () => {
            if (!queued) {
                queued = true;
                requestAnimationFrame(update);
            }
        };
        update();
        window.addEventListener("scroll", queue, { passive: true });
        window.addEventListener("resize", queue, { passive: true });
    }

    /* ---- 3. Sliding underline in the menu ------------------------------- */
    const tabs = document.querySelector(".tabs");
    if (tabs) {
        const links = [...tabs.querySelectorAll("a")];
        const cta = tabs.querySelector("li:last-child a");
        const current = tabs.querySelector('a[aria-current="page"]');
        const line = document.createElement("span");
        line.className = "tabs__indicator";
        line.setAttribute("aria-hidden", "true");
        tabs.append(line);

        const place = (link) => {
            if (!link || link === cta) {
                line.style.opacity = "0";
                return;
            }
            const style = getComputedStyle(link);
            const padLeft = parseFloat(style.paddingLeft);
            const padRight = parseFloat(style.paddingRight);
            const x = link.offsetLeft + padLeft;
            const y = link.offsetTop + link.offsetHeight - 6;
            const width = Math.max(1, link.offsetWidth - padLeft - padRight);
            line.style.opacity = "1";
            line.style.transform = `translate(${x}px, ${y}px) scaleX(${width})`;
        };

        links.forEach((link) => {
            link.addEventListener("mouseenter", () => place(link));
            link.addEventListener("focus", () => place(link));
        });
        tabs.addEventListener("mouseleave", () => place(current));
        tabs.addEventListener("focusout", (event) => {
            if (!tabs.contains(event.relatedTarget)) place(current);
        });
        window.addEventListener("resize", () => place(current), { passive: true });

        place(current);
        // Fonts change link widths; place again once they're in, then turn on easing.
        (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
            place(current);
            nextFrame().then(() => line.classList.add("is-ready"));
        });
    }

    /* ---- 1. Robot version switcher -------------------------------------- */
    // {k:…} keyword, {v:…} value, {c:…} comment. Content from the DECODE portfolio.
    const VERSIONS = [
        {
            n: 1,
            stats: ["V1", "Scrimmage", "Jan 2026"],
            code: [
                "{c:// FTC #33055 · DECODE 2025–26 · version 1}",
                "{k:Robot} {v:puffin} = {k:new} Robot()",
                "    .drivetrain({v:DRIVE_OMNI})  {c:// 2 drive + 2 omni}",
                "    .intake({v:LOW_RAMP});       {c:// simple, sturdy}",
                "",
                "{c:// first outing: Sask Scrimmage}",
            ],
        },
        {
            n: 2,
            stats: ["V2", "Qualifier", "Jan 2026"],
            code: [
                "{c:// FTC #33055 · DECODE 2025–26 · version 2}",
                "{k:Robot} {v:puffin} = {k:new} Robot()",
                "    .drivetrain({v:DRIVE_OMNI})  {c:// hard to push}",
                "    .intake({v:LOW_RAMP});       {c:// got chewed up}",
                "",
                "{c:// next: mecanum + full-width intake}",
            ],
        },
        {
            n: 3,
            stats: ["V3", "Premier", "Jul 2026"],
            code: [
                "{c:// FTC #33055 · DECODE 2025–26 · version 3}",
                "{k:Robot} {v:puffin} = {k:new} Robot()",
                "    .drivetrain({v:MECANUM})      {c:// 4× goBILDA 5203}",
                "    .intake({v:FULL_WIDTH_RAMP})",
                "    .shooter({v:DUAL_FLYWHEEL}, {v:PIDF})",
                "    .vision({v:LIMELIGHT})       {c:// vertical mount}",
                "    .localize({v:PINPOINT}, {v:PEDRO_PATHING});",
                "",
                "{v:puffin}.auto({k:ClosePath});      {c:// 12-ball auto}",
            ],
        },
    ];

    const terminal = document.querySelector(".terminal");
    let typeVersion = null; // set below when the switcher is built

    if (terminal) {
        const bar = terminal.querySelector(".terminal__bar");
        const file = bar.querySelector("span");
        const pre = terminal.querySelector("pre");
        const statBoxes = [...terminal.querySelectorAll(".terminal__stats > div")];

        // The bar becomes interactive: only the three dots stay decorative.
        bar.removeAttribute("aria-hidden");
        bar.querySelectorAll("i").forEach((dot) => dot.setAttribute("aria-hidden", "true"));

        const list = document.createElement("div");
        list.className = "terminal__tabs";
        list.setAttribute("role", "tablist");
        list.setAttribute("aria-label", "Robot version");
        const buttons = VERSIONS.map((version) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "terminal__tab";
            button.id = `robot-v${version.n}`;
            button.textContent = `V${version.n}`;
            button.setAttribute("role", "tab");
            button.setAttribute("aria-controls", "robot-code");
            list.append(button);
            return button;
        });
        bar.append(list);

        pre.id = "robot-code";
        pre.setAttribute("role", "tabpanel");
        pre.tabIndex = 0;

        statBoxes.forEach((box, i) => {
            box.querySelector("span").textContent = ["Version", "Event", "When"][i];
        });

        const parse = (line) =>
            [...line.matchAll(/\{([ckv]):([^}]*)\}|([^{]+)/g)].map((m) =>
                m[3] !== undefined ? ["", m[3]] : [m[1], m[2]]);

        let typingFrame = 0;
        let caretTimer = 0;

        // Writes a version into the panel as empty spans, ready to be filled in.
        function build(version) {
            pre.textContent = "";
            const pieces = [];
            version.code.forEach((line, i) => {
                parse(line).forEach(([cls, text]) => {
                    const span = document.createElement("span");
                    if (cls) span.className = cls;
                    pre.append(span);
                    pieces.push([span, text]);
                });
                if (i < version.code.length - 1) {
                    const br = document.createElement("span");
                    pre.append(br);
                    pieces.push([br, "\n"]);
                }
            });
            const caret = document.createElement("span");
            caret.className = "terminal__caret";
            caret.setAttribute("aria-hidden", "true");
            pre.append(caret);
            return { pieces, caret, total: pieces.reduce((sum, [, text]) => sum + text.length, 0) };
        }

        function show(pieces, count) {
            let left = count;
            pieces.forEach(([span, text]) => {
                span.textContent = left >= text.length ? text : text.slice(0, Math.max(0, left));
                left -= text.length;
            });
        }

        function select(index, { type = true, focus = false } = {}) {
            const version = VERSIONS[index];
            buttons.forEach((button, i) => {
                const on = i === index;
                button.setAttribute("aria-selected", String(on));
                button.tabIndex = on ? 0 : -1;
            });
            if (focus) buttons[index].focus();
            file.textContent = `robot / DecodeV${version.n}.java`;
            pre.setAttribute("aria-labelledby", buttons[index].id);
            terminal.setAttribute("aria-label", `Our DECODE robot, version ${version.n}, described as code`);

            statBoxes.forEach((box, i) => {
                const value = box.querySelector("strong");
                value.textContent = version.stats[i];
                if (type && shouldAnimate()) {
                    value.animate([
                        { opacity: 0, transform: "translateY(6px)" },
                        { opacity: 1, transform: "translateY(0)" },
                    ], { duration: MOTION.normal, delay: i * (MOTION.stagger / 2), easing: MOTION.ease.smooth, fill: "backwards" });
                }
            });

            cancelAnimationFrame(typingFrame);
            window.clearTimeout(caretTimer);
            const { pieces, caret, total } = build(version);
            if (!type || !shouldAnimate()) {
                show(pieces, total);
                caret.remove();
                return;
            }
            caret.classList.add("is-on");
            const start = performance.now();
            const step = (now) => {
                const t = Math.min(1, (now - start) / MOTION.type);
                show(pieces, Math.round(total * t));
                if (t < 1) {
                    typingFrame = requestAnimationFrame(step);
                } else {
                    // The caret blinks a moment longer, then goes away.
                    caretTimer = window.setTimeout(() => caret.classList.remove("is-on"), 2000);
                }
            };
            show(pieces, 0);
            typingFrame = requestAnimationFrame(step);
        }

        let userPicked = false; // once a visitor picks a version, never override it
        buttons.forEach((button, i) => button.addEventListener("click", () => {
            userPicked = true;
            select(i);
        }));
        list.addEventListener("keydown", (event) => {
            const now = buttons.indexOf(document.activeElement);
            if (now < 0) return;
            const moves = { ArrowRight: now + 1, ArrowLeft: now - 1, Home: 0, End: buttons.length - 1 };
            if (!(event.key in moves)) return;
            event.preventDefault();
            userPicked = true;
            select((moves[event.key] + buttons.length) % buttons.length, { focus: true });
        });

        // Show V3 straight away (no typing) and lock the panel's height to it,
        // so switching to the shorter V1/V2 never moves the page.
        select(2, { type: false });
        const lockHeight = () => {
            pre.style.minHeight = "";
            pre.style.minHeight = `${pre.offsetHeight}px`;
        };
        lockHeight();
        if (document.fonts) document.fonts.ready.then(lockHeight);

        typeVersion = () => {
            if (!userPicked) select(2, { type: true });
        };
    }

    /* ---- 4 + 5. Hero entrance and scroll reveals ------------------------- */
    if (!shouldAnimate()) return;
    root.classList.add("motion-on");

    const hero = [...document.querySelectorAll(".hero__text > *, .hero .terminal")];
    hero.forEach((el) => el.classList.add("reveal"));

    const pending = [...document.querySelectorAll(".strip > div, .rows > li, .page tbody tr, .cols > div")];
    pending.forEach((el) => el.classList.add("reveal"));

    function revealBatch(elements) {
        elements.forEach((el, i) => {
            el.style.setProperty("--reveal-delay", `${Math.min(i, MOTION.maxStagger) * MOTION.stagger}ms`);
            el.classList.add("is-in");
        });
    }

    let waiting = pending;
    let queued = false;
    function check() {
        queued = false;
        const line = window.innerHeight * 0.92;
        const ready = [];
        waiting = waiting.filter((el) => {
            if (el.getBoundingClientRect().top < line) {
                ready.push(el);
                return false;
            }
            return true;
        });
        if (ready.length) revealBatch(ready);
        if (!waiting.length) {
            window.removeEventListener("scroll", queue);
            window.removeEventListener("resize", queue);
        }
    }
    function queue() {
        if (!queued) {
            queued = true;
            requestAnimationFrame(check);
        }
    }

    whenPageReady(async () => {
        await nextFrame();
        revealBatch(hero);
        if (typeVersion) window.setTimeout(typeVersion, MOTION.normal);
        check();
        window.addEventListener("scroll", queue, { passive: true });
        window.addEventListener("resize", queue, { passive: true });
        window.addEventListener("hashchange", queue);
    });
})();
