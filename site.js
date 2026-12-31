// Shared header for the game and tutorial pages.
(() => {
  let l; try { l = localStorage.getItem("pr-lang"); } catch (e) {}
  const t = { en: "Home", ar: "الرئيسية", tr: "Ana sayfa" };
  if (!t[l]) l = "en";
  const h = document.createElement("nav");
  h.dir = l === "ar" ? "rtl" : "ltr";
  h.style.cssText = "position:sticky;top:0;z-index:5;background:#081512e6;border-bottom:1px solid #24443b";
  const pill = "border:1px solid #24443b;background:#122420;color:#effaf6;border-radius:99px;padding:6px 12px;font-size:13px;text-decoration:none";
  h.innerHTML = `<div style="max-width:440px;margin:auto;display:flex;align-items:center;gap:8px;padding:10px 16px"><a href="index.html" style="${pill}">⌂ ${t[l]}</a><b style="flex:1;text-align:center">💊 Pharma Rush</b><a href="#" data-aether="" style="${pill}">Ω Aether</a></div>`;
  document.body.prepend(h);
})();
