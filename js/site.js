(function () {
  "use strict";
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* תפריט מובייל: פאנל כמעט במסך מלא */
  const toggle = document.querySelector(".menu-toggle");
  const menu = document.getElementById("mobile-menu");
  if (toggle && menu) {
    const set = (open) => {
      menu.hidden = !open;
      document.documentElement.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "סגירת תפריט" : "פתיחת תפריט");
      if (open) { const first = menu.querySelector("a, button"); if (first) first.focus(); }
    };
    toggle.addEventListener("click", () => set(menu.hidden));
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !menu.hidden) { set(false); toggle.focus(); }
    });
    window.addEventListener("resize", () => { if (window.innerWidth >= 1120 && !menu.hidden) set(false); });
    $$(".mm-sub-toggle", menu).forEach((btn) => {
      btn.addEventListener("click", () => {
        const sub = document.getElementById(btn.getAttribute("aria-controls"));
        const open = btn.getAttribute("aria-expanded") !== "true";
        btn.setAttribute("aria-expanded", String(open));
        if (sub) sub.hidden = !open;
      });
    });
  }

  /* פוטר: במובייל הקבוצות סגורות (אקורדיון), בדסקטופ פתוחות */
  const accs = $$(".footer-acc");
  if (accs.length) {
    const mq = window.matchMedia("(min-width: 900px)");
    const sync = () => accs.forEach((d) => { d.open = mq.matches; });
    sync();
    if (mq.addEventListener) mq.addEventListener("change", sync);
  }

  /* קו עדין מתחת לכותרת אחרי גלילה */
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* הופעה בגלילה: בדיקת מיקום פשוטה, בלי תלות ב-IntersectionObserver */
  let pending = $$(".reveal");
  const reveal = () => {
    const limit = window.innerHeight * 0.96;
    pending = pending.filter((el) => {
      if (el.getBoundingClientRect().top < limit) { el.classList.add("is-in"); return false; }
      return true;
    });
    if (!pending.length) { window.removeEventListener("scroll", onReveal); window.removeEventListener("resize", onReveal); }
  };
  const onReveal = () => reveal();
  window.addEventListener("scroll", onReveal, { passive: true });
  window.addEventListener("resize", onReveal, { passive: true });
  reveal();
  window.addEventListener("load", reveal);

  /* סינון במגזין */
  const filters = $$(".filter");
  if (filters.length) {
    filters.forEach((btn) => btn.addEventListener("click", () => {
      const cat = btn.dataset.filter;
      filters.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      $$("[data-cat]").forEach((card) => { card.hidden = cat !== "all" && card.dataset.cat !== cat; });
    }));
  }

  /* נושא פנייה מתוך הקישור, למשל ‎/contact/?subject=lymphatic */
  const subject = new URLSearchParams(location.search).get("subject");
  const select = document.querySelector("select[name='interest']");
  if (subject && select) {
    const opt = Array.from(select.options).find((o) => (o.dataset.key || "").split(" ").includes(subject));
    if (opt) select.value = opt.value;
  }

  /* כפתור קבוע קטן במובייל: מופיע אחרי גלילה, נעלם ליד הפוטר */
  const sticky = document.querySelector("[data-sticky]");
  const footer = document.querySelector(".site-footer");
  if (sticky) {
    const link = sticky.querySelector("a");
    const goal = link && (link.getAttribute("href") || "").startsWith("#") ? document.querySelector(link.getAttribute("href")) : null;
    const update = () => {
      // נעלם ליד הפוטר, וגם כשהטופס שאליו הכפתור מוביל כבר על המסך
      const atFooter = (footer ? footer.getBoundingClientRect().top < window.innerHeight : false) || (goal ? goal.getBoundingClientRect().top < window.innerHeight * 0.75 : false);
      const show = window.scrollY > window.innerHeight * 0.6 && !atFooter;
      sticky.classList.toggle("is-visible", show);
      sticky.setAttribute("aria-hidden", String(!show));
      if (link) link.tabIndex = show ? 0 : -1;
    };
    window.addEventListener("resize", update, { passive: true });
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  /* מבצע עם תאריך סיום: אחרי היום האחרון הוא נעלם לבד, גם בלי בנייה מחדש */
  const now = new Date();
  $$("[data-until]").forEach((el) => {
    if (now > new Date(el.dataset.until + "T23:59:59")) el.hidden = true;
  });

  /* מאמר: פס התקדמות קריאה + העתקת קישור */
  const bar = document.querySelector("[data-progress]");
  const art = document.querySelector("[data-article]");
  if (bar && art) {
    const upd = () => {
      const r = art.getBoundingClientRect();
      const total = r.height - window.innerHeight * 0.6;
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
      bar.style.width = (p * 100).toFixed(1) + "%";
    };
    window.addEventListener("scroll", upd, { passive: true });
    upd();
  }
  $$("[data-copy]").forEach((b) => b.addEventListener("click", () => {
    const t = b.textContent;
    const done = () => { b.textContent = "הקישור הועתק"; setTimeout(() => { b.textContent = t; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(done, done); else done();
  }));
  $$("[data-year]").forEach((el) => { el.textContent = String(new Date().getFullYear()); });

  /* טפסים: שליחה ברקע. אם שירות הטפסים לא עונה, הפרטים עוברים לדיאנה בווטסאפ, ואף פנייה לא נתקעת */
  const LABELS = { name: "שם", phone: "טלפון", email: "אימייל", city: "עיר", interest: "נושא", question: "השאלה שלי", message: "הודעה" };
  $$("form[action^='https://formsubmit.co/']").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const btn = form.querySelector("[type='submit']");
      if (btn.disabled) return;
      const data = new FormData(form);
      const next = data.get("_next") || "/thanks/";
      if (data.get("_honey")) { location.href = next; return; }
      const lines = [data.get("_subject")];
      Object.keys(LABELS).forEach((k) => { const v = (data.get(k) || "").trim(); if (v) lines.push(LABELS[k] + ": " + v); });
      const wa = "https://wa.me/972506034414?text=" + encodeURIComponent(lines.join("\n"));
      const showBox = (title, text) => {
        let box = form.querySelector(".form-wa");
        if (!box) {
          box = document.createElement("div");
          box.className = "form-wa";
          box.setAttribute("role", "alert");
          box.innerHTML = "<p><strong></strong></p><p></p><a class='btn btn--primary btn--block' target='_blank' rel='noopener'>שליחה לדיאנה בווטסאפ</a>";
          btn.after(box);
        }
        box.querySelector("strong").textContent = title;
        box.querySelectorAll("p")[1].textContent = text;
        box.querySelector("a").href = wa;
        btn.hidden = true;
        box.scrollIntoView({ block: "center" });
      };
      /* סדרת רעננה: ההרשמה נשלחת ישר לווטסאפ של דיאנה, באותה לחיצה */
      if (form.getAttribute("name") === "raanana") {
        const viaWhatsapp = () => showBox("ההרשמה עוד לא נשלחה", "לחצי כאן, ובווטסאפ שנפתח לחצי על שליחה. רק אז היא תגיע לדיאנה, והיא תחזיר לך את הכתובת.");
        if (!form.dataset.endpoint) {
          viaWhatsapp();
          if (/Android|iPhone|iPad/i.test(navigator.userAgent)) window.open(wa, "_blank", "noopener"); // במחשב לא קופצים לווטסאפ Web
          return;
        }
        const was = btn.textContent, stop = new AbortController(), t = setTimeout(() => stop.abort(), 20000);
        btn.disabled = true;
        btn.textContent = "רק רגע...";
        fetch(form.dataset.endpoint, { method: "POST", body: new URLSearchParams(data), signal: stop.signal })
          .then((r) => r.json())
          .then((j) => { if (!j.ok) throw new Error("not accepted"); location.href = new URL(next, location.href).pathname; })
          .catch(() => { btn.disabled = false; btn.textContent = was; viaWhatsapp(); })
          .finally(() => clearTimeout(t));
        return;
      }
      const label = btn.textContent;
      btn.disabled = true;
      btn.textContent = "רק רגע...";
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 6000);
      fetch(form.action.replace("formsubmit.co/", "formsubmit.co/ajax/"), { method: "POST", body: data, headers: { Accept: "application/json" }, signal: ctl.signal })
        .then((r) => r.json())
        .then((j) => { if (String(j.success) !== "true") throw new Error("not accepted"); location.href = new URL(next, location.href).pathname; })
        .catch(() => {
          btn.disabled = false;
          btn.textContent = label;
          showBox("נשאר רק צעד אחד", "הפרטים שלך מוכנים. לחצי כאן, ובווטסאפ שייפתח לחצי על שליחה. כך הם יגיעו ישירות לדיאנה.");
        })
        .finally(() => clearTimeout(timer));
    });
    /* שינוי בפרטים אחרי הכישלון: חוזרים לכפתור הרגיל כדי שההודעה תתעדכן */
    form.addEventListener("input", () => {
      const box = form.querySelector(".form-wa");
      if (box) { box.remove(); form.querySelector("[type='submit']").hidden = false; }
    });
  });

  /* תמונות פתיחה מתחלפות. לא רץ למי שביקשה פחות תנועה, ויש כפתור עצירה */
  $$("[data-rotate]").forEach((box) => {
    const imgs = $$("img", box), btn = box.querySelector(".q-pause");
    if (imgs.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    imgs[0].classList.add("is-on");
    let i = 0, paused = false;
    const start = () => {
      imgs.forEach((im) => { im.loading = "eager"; });
      btn.hidden = false;
      const step = () => {
        if (paused || document.hidden) return;
        const n = (i + 1) % imgs.length;
        // מחליפים רק אחרי שהתמונה הבאה מפוענחת, כדי שלא יהיה הבהוב שחור
        imgs[n].decode().then(() => {
          if (paused) return;
          imgs[i].classList.remove("is-on");
          imgs[n].classList.add("is-on");
          i = n;
        }).catch(() => {});
      };
      setTimeout(() => { step(); setInterval(step, 3800); }, 2200);
    };
    btn.addEventListener("click", () => {
      paused = !paused;
      btn.classList.toggle("is-paused", paused);
      btn.setAttribute("aria-label", paused ? "המשך התחלפות התמונות" : "עצירת התחלפות התמונות");
    });
    if (document.readyState === "complete") start(); else window.addEventListener("load", start);
  });

  /* מי שהגיעה מעמוד הסדנה ויצאה להכיר את דיאנה: סרגל קטן שמחזיר אותה להרשמה (רק באותו ביקור) */
  try {
    const KEY = "raanana", path = location.pathname;
    if (path === "/raanana/") sessionStorage.setItem(KEY, "1");
    else if (path === "/raanana/thanks/") sessionStorage.removeItem(KEY);
    else if (sessionStorage.getItem(KEY)) {
      const bar = document.createElement("div");
      bar.className = "back-bar";
      bar.setAttribute("role", "region");
      bar.setAttribute("aria-label", "חזרה להרשמה");
      bar.innerHTML = "<p>שלושה ערבים ברעננה עם דיאנה</p><a href='/raanana/#register'>שמרי לי מקום</a><button type='button' aria-label='סגירה'>×</button>";
      bar.querySelector("button").addEventListener("click", () => {
        sessionStorage.removeItem(KEY);
        bar.remove();
        document.body.classList.remove("has-back-bar");
      });
      document.body.append(bar);
      document.body.classList.add("has-back-bar");
    }
  } catch (e) { /* אחסון חסום: פשוט בלי הסרגל */ }

  /* הגעה עם עוגן מעמוד אחר (למשל חזרה להרשמה): ישר למקום, בלי גלילה איטית */
  if (location.hash.length > 1) {
    window.addEventListener("load", () => {
      const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (el) el.scrollIntoView({ behavior: "instant" });
    });
  }
})();
