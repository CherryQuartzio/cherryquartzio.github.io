const inlineScript = `(() => {
  const SEARCH_SVG = '<svg class="icon-search" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.5 17.5L12.5 12.5L17.5 17.5ZM14.1667 8.33333C14.1667 9.09938 14.0158 9.85792 13.7226 10.5657C13.4295 11.2734 12.9998 11.9164 12.4581 12.4581C11.9164 12.9998 11.2734 13.4295 10.5657 13.7226C9.85792 14.0158 9.09938 14.1667 8.33333 14.1667C7.56729 14.1667 6.80875 14.0158 6.10101 13.7226C5.39328 13.4295 4.75022 12.9998 4.20854 12.4581C3.66687 11.9164 3.23719 11.2734 2.94404 10.5657C2.65088 9.85792 2.5 9.09938 2.5 8.33333C2.5 6.78624 3.11458 5.30251 4.20854 4.20854C5.30251 3.11458 6.78624 2.5 8.33333 2.5C9.88043 2.5 11.3642 3.11458 12.4581 4.20854C13.5521 5.30251 14.1667 6.78624 14.1667 8.33333Z"/></svg>';
  const CLEAR_SVG = '<svg class="icon-clear" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

  function setup() {
    for (const root of document.querySelectorAll(".search")) {
      const container = root.querySelector(".search-container");
      const prompt = root.querySelector(".search-prompt");
      const input = root.querySelector("input.search-bar");
      if (!prompt || !input) continue;

      let btn = prompt.querySelector(".search-prompt-icon");
      if (!btn) {
        btn = document.createElement("button");
        btn.type = "button";
        btn.className = "search-prompt-icon";
        btn.innerHTML = SEARCH_SVG + CLEAR_SVG;
        prompt.insertBefore(btn, input);
      }

      const sync = () => {
        const hasQuery = input.value.length > 0;
        btn.classList.toggle("has-query", hasQuery);
        if (hasQuery) {
          btn.setAttribute("aria-label", "Clear search");
          btn.setAttribute("title", "Clear search");
          btn.setAttribute("tabindex", "0");
          btn.removeAttribute("aria-hidden");
        } else {
          btn.setAttribute("aria-hidden", "true");
          btn.setAttribute("tabindex", "-1");
          btn.removeAttribute("aria-label");
          btn.removeAttribute("title");
        }
      };

      const onClear = (e) => {
        if (input.value.length === 0) return;
        e.preventDefault();
        e.stopPropagation();
        input.value = "";
        sync();
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.focus();
      };

      sync();
      input.addEventListener("input", sync);
      btn.addEventListener("click", onClear);

      let observer = null;
      if (container) {
        observer = new MutationObserver(sync);
        observer.observe(container, { attributes: true, attributeFilter: ["class"] });
      }

      if (typeof window.addCleanup === "function") {
        window.addCleanup(() => {
          input.removeEventListener("input", sync);
          btn.removeEventListener("click", onClear);
          observer?.disconnect();
        });
      }
    }
  }

  function triggerPop(el, cls, durationMs) {
    if (!el) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    clearTimeout(el._popAnimTimer);
    el._popAnimTimer = setTimeout(() => {
      el.classList.remove(cls);
    }, durationMs);
  }

  if (!window.__soloriumIconAnimAttached) {
    window.__soloriumIconAnimAttached = true;

    let pressedEl = null;
    const pressSelector = ".search > .search-button, .readermode";

    const clearPressed = () => {
      if (!pressedEl) return;
      pressedEl.classList.remove("is-pressed");
      pressedEl = null;
    };

    document.addEventListener(
      "pointerdown",
      (e) => {
        if (e.pointerType === "touch" || e.button !== 0) return;
        if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return;
        const target = e.target && e.target.closest ? e.target.closest(pressSelector) : null;
        if (target === pressedEl) return;
        clearPressed();
        if (!target) return;
        pressedEl = target;
        pressedEl.classList.add("is-pressed");
      },
      true,
    );

    document.addEventListener(
      "pointermove",
      (e) => {
        if (!pressedEl || e.pointerType === "touch") return;
        const inside = e.target instanceof Node && pressedEl.contains(e.target);
        if ((e.buttons & 1) === 0 || !inside) {
          clearPressed();
        }
      },
      true,
    );

    for (const evt of ["pointerup", "pointercancel", "mouseup", "dragstart", "dragend", "contextmenu", "scroll"]) {
      window.addEventListener(evt, clearPressed, true);
    }
    for (const evt of ["blur", "visibilitychange", "pagehide", "pageshow"]) {
      window.addEventListener(evt, clearPressed, false);
    }

    document.addEventListener(
      "click",
      (e) => {
        const searchBtn = e.target && e.target.closest ? e.target.closest(".search > .search-button") : null;
        if (searchBtn) {
          triggerPop(searchBtn, "is-search-clicked", 300);
          return;
        }
        const readerBtn = e.target && e.target.closest ? e.target.closest(".readermode") : null;
        if (readerBtn) {
          triggerPop(readerBtn, "is-reader-clicked", 340);
        }
      },
      true,
    );
  }

  document.addEventListener("nav", setup);
  document.addEventListener("render", setup);
})();`;

export function SearchIcon() {
  const Component = () => null;
  Component.afterDOMLoaded = inlineScript;
  return Component;
}
