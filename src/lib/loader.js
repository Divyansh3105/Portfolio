/**
 * Dismisses the loading screen in src/loader.html. `ready` resolves as the
 * curtain lifts (immediately on the server, or when public/boot.js skipped it),
 * so the hero entrance plays in view. The screen waits for load + fonts, shown
 * for at least MIN_MS and at most MAX_MS.
 */
const MIN_MS = 1100;
const MAX_MS = 4000;

export const ready =
  typeof document === "undefined"
    ? Promise.resolve()
    : new Promise((resolve) => {
        const el = document.getElementById("loader");
        if (!el || getComputedStyle(el).display === "none") {
          resolve();
          return;
        }

        const loaded =
          document.readyState === "complete"
            ? Promise.resolve()
            : new Promise((done) =>
                window.addEventListener("load", done, { once: true }),
              );

        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          el.classList.add("is-done");
          try {
            sessionStorage.setItem("loaded", "1");
          } catch {
            // Storage blocked: the loader just shows again.
          }
          // transitionend never fires under reduced motion, so use a timer.
          setTimeout(() => el.remove(), 1000);
          resolve();
        };

        Promise.race([
          Promise.all([loaded, document.fonts?.ready]),
          new Promise((stalled) => setTimeout(stalled, MAX_MS)),
        ]).then(() =>
          setTimeout(finish, Math.max(0, MIN_MS - performance.now())),
        );
      });
