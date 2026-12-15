import { jsxs, jsx } from "preact/jsx-runtime"

function classNames(...classes) {
  return classes.filter(Boolean).join(" ")
}

const inlineScript = `(() => {
  const MODE_KEY = "theme-mode";
  const mq = window.matchMedia("(prefers-color-scheme: dark)");

  function getSavedMode() {
    const m = localStorage.getItem(MODE_KEY);
    return m === "system" || m === "light" || m === "dark" ? m : "system";
  }

  function resolveTheme(mode) {
    if (mode === "light" || mode === "dark") return mode;
    return mq.matches ? "dark" : "light";
  }

  function getLabel(mode) {
    if (mode === "light") return "Light mode";
    if (mode === "dark") return "Dark mode";
    return "Follow system";
  }

  function getAriaLabel(mode) {
    if (mode === "light") return "Theme: Light mode. Switch to Dark mode";
    if (mode === "dark") return "Theme: Dark mode. Switch to Follow system";
    return "Theme: Follow system. Switch to Light mode";
  }

  let transitionTimer = null;
  function startThemeTransition() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.documentElement.classList.add("is-theme-transitioning");
    clearTimeout(transitionTimer);
    transitionTimer = setTimeout(() => {
      document.documentElement.classList.remove("is-theme-transitioning");
    }, 550);
  }

  function syncThemeColorMeta() {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) return;
    const bg = getComputedStyle(document.documentElement).getPropertyValue("--light").trim();
    if (bg) meta.setAttribute("content", bg);
  }

  function applyMode(mode, emitEvent) {
    if (emitEvent) {
      startThemeTransition();
    }
    const resolved = resolveTheme(mode);
    document.documentElement.setAttribute("saved-theme", resolved);
    document.documentElement.setAttribute("data-theme-mode", mode);
    if (document.body) {
      document.body.classList.remove("theme-dark", "theme-light");
      document.body.classList.add("theme-" + resolved);
    }
    syncThemeColorMeta();
    const label = getLabel(mode);
    const ariaLabel = getAriaLabel(mode);
    for (const btn of document.getElementsByClassName("darkmode")) {
      btn.setAttribute("aria-label", ariaLabel);
      btn.setAttribute("title", label);
    }
    if (emitEvent) {
      document.dispatchEvent(new CustomEvent("themechange", { detail: { theme: resolved, mode } }));
    }
  }

  applyMode(getSavedMode(), false);

  function cycleMode() {
    const cur = getSavedMode();
    const next = cur === "system" ? "light" : cur === "light" ? "dark" : "system";
    localStorage.setItem(MODE_KEY, next);
    applyMode(next, true);
  }

  function onSystemChange() {
    if (getSavedMode() === "system") {
      applyMode("system", true);
    }
  }

  function setup() {
    applyMode(getSavedMode(), false);
    for (const btn of document.getElementsByClassName("darkmode")) {
      btn.addEventListener("click", cycleMode);
      window.addCleanup && window.addCleanup(() => btn.removeEventListener("click", cycleMode));
    }
    mq.addEventListener("change", onSystemChange);
    window.addCleanup && window.addCleanup(() => mq.removeEventListener("change", onSystemChange));

    const quartzBody = document.getElementById("quartz-body");
    const leftSidebar = quartzBody ? quartzBody.querySelector(".sidebar.left") : null;
    if (quartzBody && leftSidebar) {
      const outside = Array.from(quartzBody.children).filter((el) => el !== leftSidebar);
      let wasLocked = quartzBody.classList.contains("lock-scroll");

      const syncDrawer = (locked) => {
        for (const el of outside) {
          if (locked) el.setAttribute("inert", "");
          else el.removeAttribute("inert");
        }
      };

      syncDrawer(wasLocked);

      const drawerObserver = new MutationObserver(() => {
        const locked = quartzBody.classList.contains("lock-scroll");
        if (locked === wasLocked) return;
        wasLocked = locked;
        syncDrawer(locked);
        const toggle = leftSidebar.querySelector("button.mobile-explorer");
        if (!locked && toggle) {
          toggle.focus();
        }
      });
      drawerObserver.observe(quartzBody, { attributes: true, attributeFilter: ["class"] });

      const onDrawerKeydown = (e) => {
        if (!quartzBody.classList.contains("lock-scroll")) return;
        const toggle = leftSidebar.querySelector("button.mobile-explorer");
        if (e.key === "Escape") {
          e.preventDefault();
          if (toggle) toggle.click();
          return;
        }
        if (e.key === "Tab") {
          const focusables = Array.from(
            leftSidebar.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
          ).filter((el) => {
            const style = getComputedStyle(el);
            return style.display !== "none" && style.visibility !== "hidden" && el.getClientRects().length > 0;
          });
          if (focusables.length === 0) return;
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      };
      document.addEventListener("keydown", onDrawerKeydown);

      window.addCleanup && window.addCleanup(() => {
        drawerObserver.disconnect();
        document.removeEventListener("keydown", onDrawerKeydown);
        syncDrawer(false);
      });
    }
  }

  document.addEventListener("nav", setup);
  document.addEventListener("render", setup);
})();`

const css = `
:root[saved-theme="dark"] {
  color-scheme: dark;
}

:root[saved-theme="light"] {
  color-scheme: light;
}

.darkmode {
  cursor: pointer;
  padding: 0;
  position: relative;
  background: none;
  border: none;
  width: 30px;
  height: 30px;
  margin: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.darkmode .icon-system,
.darkmode .icon-sun,
.darkmode .icon-moon {
  display: none;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
}

.darkmode svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}

:root[data-theme-mode="system"] .darkmode .icon-system,
:root:not([data-theme-mode]) .darkmode .icon-system {
  display: flex;
}

:root[data-theme-mode="light"] .darkmode .icon-sun {
  display: flex;
}

:root[data-theme-mode="dark"] .darkmode .icon-moon {
  display: flex;
}

@keyframes themeIconEnter {
  from {
    opacity: 0.35;
    transform: scale(0.84) rotate(-14deg);
  }
  to {
    opacity: 1;
    transform: scale(1) rotate(0deg);
  }
}

html.is-theme-transitioning .darkmode svg {
  animation: themeIconEnter 0.25s ease-out;
}
`

const DarkmodeComponent = ({ displayClass }) => {
  return jsxs("button", {
    type: "button",
    class: classNames(displayClass, "darkmode"),
    "aria-label": "Theme: Follow system. Switch to Light mode",
    title: "Follow system",
    children: [
      jsx("span", {
        class: "icon-system",
        "aria-hidden": "true",
        children: jsxs("svg", {
          xmlns: "http://www.w3.org/2000/svg",
          stroke: "currentColor",
          viewBox: "0 0 24 24",
          children: [
            jsx("path", {
              d: "M16.95 12.43A4.95 4.95 0 1 1 11.57 7.05 3.85 3.85 0 0 0 16.95 12.43z",
            }),
            jsx("line", { x1: "12", y1: "1", x2: "12", y2: "3" }),
            jsx("line", { x1: "12", y1: "21", x2: "12", y2: "23" }),
            jsx("line", { x1: "4.22", y1: "4.22", x2: "5.64", y2: "5.64" }),
            jsx("line", { x1: "18.36", y1: "18.36", x2: "19.78", y2: "19.78" }),
            jsx("line", { x1: "1", y1: "12", x2: "3", y2: "12" }),
            jsx("line", { x1: "21", y1: "12", x2: "23", y2: "12" }),
            jsx("line", { x1: "4.22", y1: "19.78", x2: "5.64", y2: "18.36" }),
            jsx("line", { x1: "18.36", y1: "5.64", x2: "19.78", y2: "4.22" }),
          ],
        }),
      }),
      jsx("span", {
        class: "icon-sun",
        "aria-hidden": "true",
        children: jsxs("svg", {
          xmlns: "http://www.w3.org/2000/svg",
          stroke: "currentColor",
          viewBox: "0 0 24 24",
          children: [
            jsx("circle", { cx: "12", cy: "12", r: "5" }),
            jsx("line", { x1: "12", y1: "1", x2: "12", y2: "3" }),
            jsx("line", { x1: "12", y1: "21", x2: "12", y2: "23" }),
            jsx("line", { x1: "4.22", y1: "4.22", x2: "5.64", y2: "5.64" }),
            jsx("line", { x1: "18.36", y1: "18.36", x2: "19.78", y2: "19.78" }),
            jsx("line", { x1: "1", y1: "12", x2: "3", y2: "12" }),
            jsx("line", { x1: "21", y1: "12", x2: "23", y2: "12" }),
            jsx("line", { x1: "4.22", y1: "19.78", x2: "5.64", y2: "18.36" }),
            jsx("line", { x1: "18.36", y1: "5.64", x2: "19.78", y2: "4.22" }),
          ],
        }),
      }),
      jsx("span", {
        class: "icon-moon",
        "aria-hidden": "true",
        children: jsx("svg", {
          xmlns: "http://www.w3.org/2000/svg",
          stroke: "currentColor",
          viewBox: "0 0 24 24",
          children: jsx("path", {
            d: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z",
          }),
        }),
      }),
    ],
  })
}

DarkmodeComponent.beforeDOMLoaded = inlineScript
DarkmodeComponent.css = css

export const Darkmode = () => DarkmodeComponent
