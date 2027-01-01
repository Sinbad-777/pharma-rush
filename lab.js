// Shared helpers for the anatomy and games pages. Every text is [English, Arabic, Turkish].
const L = (() => { let l; try { l = localStorage.getItem("pr-lang"); } catch (e) {} return ["ar", "tr"].includes(l) ? l : "en"; })();
const LI = { en: 0, ar: 1, tr: 2 }[L];
const t = (x) => (Array.isArray(x) ? x[LI] : x);
document.documentElement.lang = L;
document.body.dir = L === "ar" ? "rtl" : "ltr";
const $ = (s, r = document) => r.querySelector(s);
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
// options[0] is the correct answer; they are shuffled on screen.
function ask(box, options, done) {
  box.innerHTML = "";
  shuffle(options.map((o, i) => [o, i])).forEach(([o, i]) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "opt"; b.dataset.ok = i === 0 ? 1 : 0;
    b.innerHTML = `<bdi>${t(o)}</bdi>`;
    b.onclick = () => {
      box.querySelectorAll("button").forEach((x) => { x.disabled = true; if (x.dataset.ok === "1") x.classList.add("good"); });
      if (i) b.classList.add("bad");
      done(i === 0, o);
    };
    box.appendChild(b);
  });
}
