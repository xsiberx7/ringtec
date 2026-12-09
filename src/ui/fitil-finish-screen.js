import { renderEmbeddedHtmlScreen } from "./embedded-html-screen.js";

export function renderFitilFinishScreen(app) {
  return renderEmbeddedHtmlScreen(app, {
    title: "Fitil bitiş ve net iplik",
    eyebrow: "RINGTEX · ÜRETİM HESABI",
    assetPath: "./assets/fitil-bitis-net-iplik.html",
    rootClass: "embedded-fitil",
    contentSelector: ".app",
    removeSelector: ".head"
  });
}
