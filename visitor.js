"use strict";
// Compile with tsc --strict --target ES2022 visitor.ts
(() => {
    const key = "portfolio.visitor.v1";
    const theme = document.querySelector("#theme");
    const intro = document.querySelector("#introPreference");
    let skip = false;
    try {
        skip = localStorage.getItem(key) === "skip";
    }
    catch { /* Session only. */ }
    function updateIntro() {
        document.documentElement.dataset.intro = skip ? "skip" : "play";
        intro.setAttribute("aria-pressed", String(skip));
        intro.textContent = "Visitor profile · Intro " + (skip ? "off" : "on");
    }
    intro.onclick = () => {
        skip = !skip;
        updateIntro();
        try {
            localStorage.setItem(key, skip ? "skip" : "play");
        }
        catch {
            intro.textContent += " (session only)";
        }
    };
    function apply(dark) {
        document.documentElement.dataset.theme = dark ? "dark" : "light";
        theme.textContent = dark ? "☀" : "☾";
        theme.title = dark ? "Use light mode" : "Use dark mode";
        theme.setAttribute("aria-pressed", String(dark));
    }
    updateIntro();
    apply(document.documentElement.dataset.theme === "dark");
    theme.onclick = () => {
        apply(document.documentElement.dataset.theme !== "dark");
        try {
            localStorage.theme = document.documentElement.dataset.theme;
        }
        catch { /* Session only. */ }
    };
})();
