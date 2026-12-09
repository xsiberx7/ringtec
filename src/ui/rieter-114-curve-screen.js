import { renderEmbeddedHtmlScreen } from "./embedded-html-screen.js";

export function renderRieter114CurveScreen(app) {
  return renderEmbeddedHtmlScreen(app, {
    title: "11.4 Parametre Devir Eğrisi",
    eyebrow: "RINGTEX · RIETER DEVİR EĞRİSİ",
    assetPath: "./assets/rieter-11-4-devir-egrisi.html",
    rootClass: "embedded-curve",
    removeSelector: ".header"
  });
}
