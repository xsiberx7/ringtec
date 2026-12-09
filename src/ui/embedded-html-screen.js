function scopedCss(source, prefix) {
  const temp = document.createElement("style");
  temp.textContent = source;
  document.head.append(temp);
  const rules = temp.sheet?.cssRules;
  if (!rules) { temp.remove(); return source; }
  const scopeSelector = selector => {
    const value = selector.trim();
    if (value === ":root" || value === "html" || value === "body") return prefix;
    if (value.startsWith(":root ")) return prefix + value.slice(5);
    if (value.startsWith("html ")) return prefix + value.slice(4);
    if (value.startsWith("body ")) return prefix + value.slice(4);
    return prefix + " " + value;
  };
  const walk = list => Array.from(list).map(rule => {
    if (rule.type === 1) {
      return rule.selectorText.split(",").map(scopeSelector).join(", ") + "{" + rule.style.cssText + "}";
    }
    if (rule.cssRules && /^@(media|supports|container|layer)/i.test(rule.cssText)) {
      const brace = rule.cssText.indexOf("{");
      return rule.cssText.slice(0, brace + 1) + walk(rule.cssRules) + "}";
    }
    return rule.cssText;
  }).join("\n");
  const result = walk(rules);
  temp.remove();
  return result;
}

export async function renderEmbeddedHtmlScreen(app, options) {
  if (!app) throw new Error("RINGTEX ekran alanı bulunamadı.");
  const { title, eyebrow, assetPath, rootClass, contentSelector, removeSelector } = options;
  app.innerHTML = `
    <section class="panel embedded-module-panel">
      <div class="panel-heading">
        <div><p class="eyebrow">${eyebrow || "RINGTEX · HESAPLAMA MODÜLÜ"}</p><h2>${title}</h2></div>
      </div>
      <div class="embedded-module-content ${rootClass}"><p class="embedded-loading">Modül yükleniyor…</p></div>
    </section>`;
  const root = app.querySelector(".embedded-module-content");
  try {
    const response = await fetch(assetPath);
    if (!response.ok) throw new Error("Modül dosyası yüklenemedi (" + response.status + ").");
    const source = await response.text();
    const parsed = new DOMParser().parseFromString(source, "text/html");
    const sourceRoot = contentSelector ? parsed.querySelector(contentSelector) : parsed.body;
    if (!sourceRoot) throw new Error("Modül içeriği bulunamadı.");
    if (removeSelector) sourceRoot.querySelector(removeSelector)?.remove();

    const styleText = Array.from(parsed.querySelectorAll("style")).map(style => style.textContent || "").join("\n");
    const styleId = "ringtex-embedded-style-" + rootClass;
    document.getElementById(styleId)?.remove();
    if (styleText) {
      const style = document.createElement("style");
      style.id = styleId;
      style.textContent = scopedCss(styleText, "." + rootClass) +
        "\n." + rootClass + "{background:transparent!important;padding:0!important;color:var(--ink);font-family:inherit}" +
        (rootClass === "embedded-fitil" ? "\n.embedded-fitil{--bg:transparent;--card:var(--surface);--dark:var(--surface-raised);--text:var(--ink);--muted:#617785;--accent:#12647a;--green:#16835b;--border:var(--line)}\n.embedded-fitil .app{max-width:none;width:100%;margin:0;padding:0;background:transparent}" : "") +
        "\n.embedded-module-content{min-width:0;width:100%}";
      document.head.append(style);
    }

    const scripts = Array.from(parsed.querySelectorAll("script"));
    scripts.forEach(script => script.remove());
    root.replaceChildren(...(contentSelector ? [sourceRoot.cloneNode(true)] : Array.from(sourceRoot.childNodes).map(node => node.cloneNode(true))));
    if (!root.isConnected) return;

    for (const sourceScript of scripts) {
      const script = document.createElement("script");
      for (const attribute of Array.from(sourceScript.attributes)) script.setAttribute(attribute.name, attribute.value);
      if (sourceScript.src) script.src = sourceScript.src;
      else {
        const code = sourceScript.textContent || "";
        const exposed = Array.from(code.matchAll(/function\s+([A-Za-z_$][\w$]*)\s*\(/g)).map(match => match[1]);
        script.textContent = "(()=>{\n" + code + "\n" +
          Array.from(new Set(exposed)).map(name => "window[" + JSON.stringify(name) + "]=" + name + ";").join("\n") +
          "\n})();";
      }
      root.append(script);
    }
  } catch (error) {
    if (root.isConnected) root.innerHTML = '<p class="error">Modül açılamadı: ' + String(error?.message || error) + '</p>';
  }
}
