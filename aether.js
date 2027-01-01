// Aether chat window for Pharma Rush. Talks to the Cloudflare Worker in aether-worker.js.
(() => {
  const URL_ = "https://aether.sin-0c8.workers.dev/";
  const T = {
    en: ["Ask Aether", "Type your question…", "Send", "Study help only. It can be wrong, so check the BNF. Don't type personal or patient details.", "Thinking…", "Aether could not answer. Try again later."],
    ar: ["اسأل Aether", "اكتب سؤالك…", "إرسال", "للدراسة فقط. قد يخطئ، فتأكد من BNF. لا تكتب معلومات شخصية أو عن المرضى.", "جارٍ التفكير…", "تعذر على Aether الرد. حاول لاحقاً."],
    tr: ["Aether'e sor", "Sorunu yaz…", "Gönder", "Yalnızca ders içindir. Yanılabilir, BNF'den kontrol et. Kişisel veya hasta bilgisi yazma.", "Düşünüyor…", "Aether cevap veremedi. Daha sonra tekrar dene."],
  };
  const lang = () => { let l; try { l = localStorage.getItem("pr-lang"); } catch (e) {} return T[document.documentElement.lang] ? document.documentElement.lang : T[l] ? l : "en"; };
  const history = [];
  let box, log, input, busy = false;

  const css = document.createElement("style");
  css.textContent = `#ae{position:fixed;inset:auto 0 0 0;margin:auto;max-width:520px;height:min(75vh,600px);height:min(75dvh,600px);z-index:99;display:none;flex-direction:column;background:#0f201c;color:#eef7f4;border:1px solid #3fe0b4;border-radius:20px 20px 0 0;box-shadow:0 -8px 30px #0008;font:15px/1.5 system-ui,sans-serif;text-align:start}
#ae.on{display:flex}#ae header{display:flex;gap:10px;align-items:center;padding:12px;margin:0;border-bottom:1px solid #24443b;text-align:start}#ae header img{width:32px;height:32px}#ae header b{flex:1}
#ae button{all:unset;cursor:pointer;padding:8px 14px;border-radius:12px;background:#3fe0b4;color:#04211a;font-weight:700}
#ae .note{margin:0;padding:8px 12px;font-size:12px;color:#9fbab2}#ae .log{flex:1;overflow-y:auto;padding:12px}
#ae .msg{white-space:pre-wrap;overflow-wrap:anywhere;margin:0 0 10px;padding:10px 12px;border-radius:14px;background:#17312b}#ae .me{background:#1f5446;margin-inline-start:40px}
#ae form{display:flex;gap:8px;padding:10px;border-top:1px solid #24443b;margin:0}#ae input{flex:1;min-width:0;margin:0;padding:10px;font:16px system-ui,sans-serif;border-radius:12px;border:1px solid #24443b;background:#081512;color:#eef7f4}`;
  document.head.appendChild(css);

  const add = (text, me) => { const d = document.createElement("div"); d.className = "msg" + (me ? " me" : ""); d.dir = "auto"; d.textContent = text; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; };

  // Show plain text: drop Markdown stars, divider lines and heading marks.
  const clean = (s) => s.replace(/^\s*(\*\s*){3,}$/gm, "").replace(/^(\s*)\*\s+/gm, "$1• ").replace(/\*/g, "").replace(/^#{1,6}\s+/gm, "").replace(/\n{3,}/g, "\n\n").trim();

  async function send(e) {
    e.preventDefault();
    const text = input.value.trim(), t = T[lang()];
    if (!text || busy) return;
    busy = true; input.value = "";
    add(text, true); history.push({ role: "user", content: text });
    const wait = add(t[4]);
    try {
      const r = await fetch(URL_, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: history.slice(-6) }) });
      const data = await r.json();
      if (!data.answer) throw new Error(data.detail || data.error);
      wait.textContent = clean(data.answer); history.push({ role: "assistant", content: data.answer });
    } catch (err) {
      wait.textContent = t[5] + (err.message ? " (" + err.message + ")" : ""); history.pop();
    }
    busy = false; log.scrollTop = log.scrollHeight;
  }

  function open(question) {
    const t = T[lang()];
    if (!box) {
      box = document.createElement("div"); box.id = "ae";
      box.innerHTML = '<header><img src="aether.png?v=2" alt=""><b></b><button type="button">✕</button></header><p class="note"></p><div class="log"></div><form><input maxlength="500" autocomplete="off"><button type="submit"></button></form>';
      document.body.appendChild(box);
      log = box.querySelector(".log"); input = box.querySelector("input");
      box.querySelector("header button").onclick = () => box.classList.remove("on");
      box.querySelector("form").onsubmit = send;
      box.addEventListener("keydown", (e) => e.stopPropagation());
    }
    box.dir = lang() === "ar" ? "rtl" : "ltr";
    box.querySelector("b").textContent = "Aether";
    box.querySelector(".note").textContent = t[3];
    input.placeholder = t[1];
    box.querySelector("[type=submit]").textContent = t[2];
    if (question) input.value = question;
    box.classList.add("on");
  }

  // Floating button in the bottom right corner of every page.
  const fab = document.createElement("a");
  fab.href = "#"; fab.setAttribute("data-aether", ""); fab.setAttribute("aria-label", "Ask Aether");
  fab.style.cssText = "position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:8;width:60px;height:60px;border-radius:50%;box-shadow:0 8px 22px #000a";
  fab.innerHTML = '<img src="aether.png?v=2" alt="" width="60" height="60">';
  document.body.appendChild(fab);
  document.body.style.paddingBottom = "80px";

  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-aether]");
    if (a) { e.preventDefault(); open(a.getAttribute("data-aether")); }
  });
})();
