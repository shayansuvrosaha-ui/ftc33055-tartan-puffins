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
        applyTheme(next);
        try {
            localStorage.setItem("theme", next);
        } catch (error) {
            /* private browsing: the choice just won't be remembered */
        }
    });
}

// Follow the device setting live, unless the visitor has picked a theme.
systemDark.addEventListener("change", (event) => {
    if (!savedTheme()) applyTheme(event.matches ? "dark" : "light");
});

document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
});
