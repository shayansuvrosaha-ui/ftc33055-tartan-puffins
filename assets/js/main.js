/* Tartan Puffins · FTC Team #33055
   - Light / dark toggle (the choice is remembered; until someone picks,
     the site follows the device's own light/dark setting)
   - Keeps the footer year current
   The site works without this file. */

const root = document.documentElement;
const toggle = document.querySelector("[data-theme-toggle]");
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

function applyTheme(theme) {
    root.dataset.theme = theme;
    if (toggle) {
        const dark = theme === "dark";
        toggle.setAttribute("aria-pressed", String(dark));
        toggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    }
}

function savedTheme() {
    try {
        return localStorage.getItem("theme");
    } catch (error) {
        return null;
    }
}

applyTheme(savedTheme() || (systemDark.matches ? "dark" : "light"));

if (toggle) {
    toggle.addEventListener("click", () => {
        const next = root.dataset.theme === "dark" ? "light" : "dark";
        try {
            localStorage.setItem("theme", next);
        } catch (error) {
            /* private browsing: the choice just won't be remembered */
        }

        // The new theme grows as a circle out of the toggle button, where the
        // browser supports it; otherwise (or with reduced motion) it just switches.
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!document.startViewTransition || reduce) {
            applyTheme(next);
            return;
        }
        const box = toggle.getBoundingClientRect();
        const x = box.left + box.width / 2;
        const y = box.top + box.height / 2;
        const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
        root.classList.add("theme-switching");
        const transition = document.startViewTransition(() => applyTheme(next));
        transition.ready
            .then(() => {
                root.animate(
                    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
                    { duration: 500, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" }
                );
            })
            .catch(() => {});
        transition.finished.finally(() => root.classList.remove("theme-switching"));
    });
}

// Follow the device setting live, unless the visitor has picked a theme.
systemDark.addEventListener("change", (event) => {
    if (!savedTheme()) applyTheme(event.matches ? "dark" : "light");
});

document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
});
