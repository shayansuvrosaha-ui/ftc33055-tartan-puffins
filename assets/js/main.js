/* Tartan Puffins · FTC Team #33055
   Keeps the footer year current. The site works without this file. */
document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
});
