"use strict";

const STORAGE_KEY = "yadavar-ghors-meds-v1";
const LOG_KEY = "yadavar-ghors-log-v1";
const DEVICE_KEY = "yadavar-ghors-device-id";
const PUSH_URL = "https://yadavar-ghors2.work-rezvanian.workers.dev";
const VAPID_KEY = "BPcBeuAL42Qzv7ydr2_qYKb1Iky8rXI0C7tNymhm0Ef3JDLwjYr2PNVhoTXaXJP0KV45Zk69SPTl143j8ws7HHE";
const COLORS = [
  ["#6a45ff", "بنفش"], ["#13a37f", "سبز"], ["#f0686a", "مرجانی"], ["#3d7cf2", "آبی"],
  ["#f2a33a", "کهربایی"], ["#d64fa0", "ارغوانی"], ["#0ea5b7", "فیروزه‌ای"]
];
const DAYS = [
  [6, "ش", "شنبه"], [0, "ی", "یکشنبه"], [1, "د", "دوشنبه"], [2, "س", "سه‌شنبه"],
  [3, "چ", "چهارشنبه"], [4, "پ", "پنجشنبه"], [5, "ج", "جمعه"]
];
const SHAPES = [
  ["tablet", "قرص"], ["capsule", "کپسول"], ["oval", "قرص بیضی"], ["syrup", "شربت"],
  ["drop", "قطره"], ["shot", "آمپول"]
];
const PERIODS = [
  { end: "05:00", title: "بامداد", icon: "moon" },
  { end: "12:00", title: "صبح", icon: "today" },
  { end: "17:00", title: "ظهر", icon: "today" },
  { end: "21:00", title: "عصر", icon: "sunset" },
  { end: "24:00", title: "شب", icon: "moon" }
];
const FILTERS = ["all", "pending", "taken"];
const dateFormat = new Intl.DateTimeFormat("fa-IR", { weekday: "long", day: "numeric", month: "long" });
const weekdayFormat = new Intl.DateTimeFormat("fa-IR", { weekday: "long" });
const dayNumberFormat = new Intl.DateTimeFormat("fa-IR", { day: "numeric" });
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const get = id => document.getElementById(id);
const fa = value => String(value).replace(/[0-9]/g, digit => "۰۱۲۳۴۵۶۷۸۹"[digit]);
const pad = number => String(number).padStart(2, "0");
const dateKey = date => [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join("-");
const clockTime = date => pad(date.getHours()) + ":" + pad(date.getMinutes());
const doseKey = (med, time, date) => [dateKey(date), med.id, time].join("|");
const isTime = value => typeof value === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
const validColor = color => typeof color === "string" && /^#[\da-f]{6}$/i.test(color);
const timesOf = med => Array.isArray(med.times) ? [...new Set(med.times.filter(isTime))].sort() : [];
const daysOf = med => Array.isArray(med.days) ? med.days : DAYS.map(([day]) => day);
const activeOn = (med, date) => daysOf(med).includes(date.getDay());
const parseDay = key => {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
};
const minutesOf = time => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};
const minutesNow = date => date.getHours() * 60 + date.getMinutes();
const ESCAPE = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escape = value => String(value ?? "").replace(/[&<>"']/g, character => ESCAPE[character]);

const ICONS = {
  pill: '<path d="m9 8 7 7M8.2 19.7a4.9 4.9 0 0 1-3.5-8.4l6.6-6.6a4.9 4.9 0 0 1 7 7l-6.6 6.6a4.9 4.9 0 0 1-3.5 1.4Z"/>',
  today: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',
  bell: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2.2 2.2 0 0 0 4 0"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="16" rx="3"/><path d="M8 3v4m8-4v4M3.5 10h17m-12 5h.01m3.49 0h.01m3.49 0h.01"/>',
  chart: '<path d="M4.5 19.5h15m-12-3v-4m4.5 4v-9m4.5 9V4.5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  download: '<path d="M12 3.5v11m-4-4 4 4 4-4M4.5 15v4a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5v-4"/>',
  arrow: '<path d="M19 12H5m0 0 6-6m-6 6 6 6"/>',
  chevron: '<path d="m14 6-6 6 6 6"/>',
  check: '<path d="m5 12 4.5 4.5L19 7"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  edit: '<path d="m13.5 6.5 4 4m-13 9 4.5-1 10-10a2.8 2.8 0 0 0-4-4l-10 10-1 5Z"/>',
  trash: '<path d="M4 6.5h16M9 6.5V4h6v2.5m3.5 0-.8 13h-11l-.8-13m4.1 4v5m4-5v5"/>',
  moon: '<path d="M20 15.1A8.4 8.4 0 0 1 8.9 4a8.6 8.6 0 1 0 11.1 11.1Z"/>',
  sunset: '<path d="M3 17h18M5 21h14M7 17a5 5 0 0 1 10 0M12 3v5m-2-2 2 2 2-2M4 10l2 2m14-2-2 2"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18h1.7a2 2 0 0 0 1.4-3.4 1.5 1.5 0 0 1 1-2.6H18a3 3 0 0 0 3-3 9 9 0 0 0-9-9Z"/><path d="M7.2 11h.01m2.8-4h.01m4.5.3h.01m2.7 4h.01"/>',
  sparkle: '<path d="M12 3.5 13.9 10l6.6 2-6.6 2L12 20.5 10.1 14 3.5 12l6.6-2L12 3.5Z"/>',
  note: '<path d="M6 3.5h9l4 4V19a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19V5a1.5 1.5 0 0 1 1-1.5ZM9 12h6m-6 4h4"/>',
  tablet: '<circle cx="12" cy="12" r="8"/><path d="m6.5 17.5 11-11"/>',
  oval: '<ellipse cx="12" cy="12" rx="9" ry="5.5"/><path d="M12 6.5v11"/>',
  syrup: '<path d="M9 3h6v4l3 4v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-8l3-4V3Zm0 4h6m-9 7h12"/>',
  drop: '<path d="M12 3c2 3.6 6.5 7.5 6.5 11.5a6.5 6.5 0 1 1-13 0C5.5 10.5 10 6.6 12 3Z"/>',
  shot: '<path d="m15 4 5 5m-1-4-2 2m-5 1 4 4-7 7H5v-4l7-7ZM5 19l-2 2m6-10 2 2"/>'
};
ICONS.capsule = ICONS.pill;
const CHECK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="m6 12.5 4 4 8-9"/></svg>';

function icon(name) {
  const path = Object.hasOwn(ICONS, name) ? ICONS[name] : ICONS.tablet;
  return `<span data-icon="${Object.hasOwn(ICONS, name) ? name : "tablet"}" aria-hidden="true">${svg(path)}</span>`;
}

function svg(path) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

document.querySelectorAll("[data-icon]").forEach(node => {
  node.innerHTML = svg(ICONS[node.dataset.icon]);
  node.setAttribute("aria-hidden", "true");
});

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function loadMeds() {
  const stored = read(STORAGE_KEY, []);
  return Array.isArray(stored) ? stored.filter(med => med && typeof med.id === "string") : [];
}

function loadLog() {
  const stored = read(LOG_KEY, {});
  return stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

let meds = loadMeds();
let log = loadLog();
let filter = "all";
let view;
let draft;
let deleteId;
let toastTimer;
let restoreFocusId;
let selectedDay = null;
let animateList = true;
let poppedKey = null;
let heroSignature;
let shownPercent = 0;
let percentFrame;

function haptic(pattern) {
  if (reduceMotion.matches || !("vibrate" in navigator)) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    /* Vibration is optional. */
  }
}

function showToast(message, iconName = "check") {
  const toast = get("toast");
  toast.innerHTML = (iconName ? icon(iconName) : "") + `<span>${escape(message)}</span>`;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2800);
}

function dosesFor(date) {
  return meds.filter(med => activeOn(med, date)).flatMap(med => timesOf(med).map(time => {
    const key = doseKey(med, time, date);
    return { med, time, key, taken: Boolean(log[key]), period: PERIODS.findIndex(period => time < period.end) };
  })).sort((a, b) => a.time.localeCompare(b.time));
}

function medIcon(med) {
  const color = validColor(med.color) ? med.color : COLORS[0][0];
  return `<span class="med-icon" style="--med-color:${color}">${icon(med.shape)}</span>`;
}

function emptyArt() {
  return '<div class="empty-art" aria-hidden="true"><i class="capsule capsule-peach"></i><i class="capsule capsule-lavender"></i></div>';
}

function greeting(now) {
  const hour = now.getHours();
  return hour < 5 ? "شب بخیر" : hour < 12 ? "صبح بخیر" : hour < 17 ? "ظهر بخیر" : hour < 20 ? "عصر بخیر" : "شب بخیر";
}

function duration(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && fa(hours) + " ساعت", rest && fa(rest) + " دقیقه"].filter(Boolean).join(" و ");
}

function relative(diff) {
  if (diff === 0) return "همین حالا";
  return diff > 0 ? duration(diff) + " دیگر" : duration(-diff) + " گذشته";
}

function countUp(node, target) {
  cancelAnimationFrame(percentFrame);
  const from = shownPercent;
  shownPercent = target;
  if (reduceMotion.matches || from === target) {
    node.textContent = fa(target);
    return;
  }
  const start = performance.now();
  const step = time => {
    const progress = Math.min(1, (time - start) / 900);
    const eased = 1 - Math.pow(1 - progress, 3);
    node.textContent = fa(Math.round(from + (target - from) * eased));
    if (progress < 1) percentFrame = requestAnimationFrame(step);
  };
  percentFrame = requestAnimationFrame(step);
}

function renderWeek(now) {
  const todayKey = dateKey(now);
  const activeKey = selectedDay || todayKey;
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getDay() + 1) % 7);
  get("week-strip").innerHTML = DAYS.map(([, short, title], index) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
    const key = dateKey(date);
    const doses = dosesFor(date);
    const done = doses.filter(dose => dose.taken).length;
    const future = key > todayKey;
    const ratio = doses.length && !future ? done / doses.length : 0;
    const classes = ["week-day", key === todayKey && "is-today", key === activeKey && "is-active",
      future && "is-future", doses.length && ratio === 1 && "is-complete"].filter(Boolean).join(" ");
    const summary = doses.length && !future ? `، ${fa(done)} از ${fa(doses.length)} نوبت` : "";
    return `<button type="button" class="${classes}" data-select-day="${key}" aria-pressed="${key === activeKey}" aria-label="${title} ${dayNumberFormat.format(date)}${summary}">
      <span class="week-name" aria-hidden="true">${short}</span>
      <span class="week-ring" aria-hidden="true"><svg viewBox="0 0 36 36"><circle class="ring-track" cx="18" cy="18" r="15.5" pathLength="100"/><circle class="ring-fill${ratio ? "" : " is-zero"}" cx="18" cy="18" r="15.5" pathLength="100" style="stroke-dashoffset:${100 - ratio * 100}"/></svg><span class="week-num">${dayNumberFormat.format(date)}</span></span>
    </button>`;
  }).join("");
}

function renderHero(now) {
  const doses = dosesFor(now);
  const pending = doses.filter(dose => !dose.taken);
  const current = minutesNow(now);
  const missed = pending.filter(dose => minutesOf(dose.time) < current);
  const recent = missed.filter(dose => current - minutesOf(dose.time) <= 90).pop();
  const next = recent || pending.find(dose => minutesOf(dose.time) >= current) || missed[missed.length - 1];
  let state;
  let html;

  if (next) {
    const diff = minutesOf(next.time) - current;
    state = diff < 0 ? "late" : diff <= 5 ? "due" : "next";
    const label = { late: "نوبت ثبت‌نشده", due: "وقت مصرف", next: "نوبت بعدی" }[state];
    html = `<p class="hero-chip">${icon(state === "late" ? "clock" : "bell")}${label}</p>
      <h2 class="hero-title">${escape(next.med.name)}</h2>
      <p class="hero-meta">${next.med.dosage ? `<span>${escape(next.med.dosage)}</span>` : ""}<span>${relative(diff)}</span></p>
      <div class="hero-foot"><time class="hero-time" datetime="${next.time}">${fa(next.time)}</time>
        <button class="hero-action" type="button" data-dose="${escape(next.key)}">${icon("check")}ثبت مصرف</button></div>`;
  } else if (doses.length) {
    state = "done";
    html = `<p class="hero-chip">${icon("sparkle")}برنامهٔ امروز</p>
      <h2 class="hero-title">همهٔ نوبت‌ها ثبت شد</h2>
      <p class="hero-copy">آفرین! مصرف همهٔ داروهای امروز را ثبت کردی.</p>`;
  } else if (meds.length) {
    state = "free";
    html = `<p class="hero-chip">${icon("calendar")}امروز</p>
      <h2 class="hero-title">امروز نوبتی نداری</h2>
      <p class="hero-copy">برنامهٔ کامل داروها در بخش داروها در دسترس است.</p>
      <div class="hero-foot"><a class="hero-action" href="#meds">مشاهدهٔ داروها${icon("arrow")}</a></div>`;
  } else {
    state = "empty";
    html = `<p class="hero-chip">${icon("sparkle")}شروع</p>
      <h2 class="hero-title">به یادآور قرص خوش آمدی</h2>
      <p class="hero-copy">اولین دارو را اضافه کن تا یادآوری‌ها شروع شوند.</p>
      <div class="hero-foot"><button class="hero-action" type="button" data-open="med">${icon("plus")}افزودن اولین دارو</button></div>`;
  }

  const content = get("next-content");
  const signature = state + (next ? next.key : "");
  get("hero").dataset.state = state;
  content.innerHTML = html;
  if (heroSignature !== undefined && heroSignature !== signature && !reduceMotion.matches) {
    content.classList.remove("swap");
    void content.offsetWidth;
    content.classList.add("swap");
  }
  heroSignature = signature;
}

function renderProgress(date, now) {
  const doses = dosesFor(date);
  const taken = doses.filter(dose => dose.taken).length;
  const percent = doses.length ? Math.round(taken / doses.length * 100) : 0;
  const key = dateKey(date);
  const todayKey = dateKey(now);
  const ring = get("progress-ring");
  ring.classList.toggle("is-empty", percent === 0);
  ring.classList.toggle("is-complete", percent === 100);
  ring.setAttribute("aria-valuenow", percent);
  get("progress-fill").style.strokeDashoffset = 100 - percent;
  countUp(get("progress-percent"), percent);
  get("progress-title").textContent = key === todayKey ? "پیشرفت امروز" : "پیشرفت " + weekdayFormat.format(date);
  get("progress-count").innerHTML = `${fa(taken)} <small>از ${fa(doses.length)} نوبت</small>`;
  let message;
  if (!doses.length) message = "برای این روز نوبتی ثبت نشده.";
  else if (key > todayKey) message = "هنوز زمان این روز نرسیده.";
  else if (percent === 100) message = "عالی! همهٔ نوبت‌ها کامل شد.";
  else if (key < todayKey) message = "چند نوبت در این روز ثبت نشده.";
  else if (percent === 0) message = "روزت را با اولین نوبت شروع کن.";
  else if (percent < 50) message = "شروع خوبی بود، ادامه بده.";
  else message = "عالی پیش می‌روی، چیزی نمانده!";
  get("progress-summary").textContent = message;
  get("total-done").textContent = fa(taken);
  get("total-remaining").textContent = fa(doses.length - taken);
}

function renderSchedule(date, now) {
  const list = get("dose-list");
  const focusedKey = list.contains(document.activeElement) ? document.activeElement.dataset.dose : null;
  const doses = dosesFor(date);
  const todayKey = dateKey(now);
  const key = dateKey(date);
  const relation = key < todayKey ? "past" : key > todayKey ? "future" : "today";
  const current = minutesNow(now);
  const taken = doses.filter(dose => dose.taken).length;
  const filtered = doses.filter(dose => filter === "all" || dose.taken === (filter === "taken"));
  get("schedule-title").textContent = relation === "today" ? "نوبت‌های امروز" : "نوبت‌های " + weekdayFormat.format(date);
  get("schedule-count").textContent = doses.length ? `${fa(taken)} از ${fa(doses.length)} ثبت‌شده` : "";
  get("filters").style.setProperty("--idx", FILTERS.indexOf(filter));
  document.querySelectorAll("[data-filter]").forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
  });

  if (!filtered.length) {
    const title = !meds.length ? "فهرست نوبت‌ها خالی است" : !doses.length ? "نوبتی برای این روز نیست" :
      filter === "taken" ? "هنوز مصرفی ثبت نشده" : "نوبتی در انتظار نیست";
    const copy = !meds.length ? "بعد از افزودن دارو، نوبت‌هایت را اینجا می‌بینی." :
      !doses.length ? "برای این روز ساعتی در برنامهٔ داروها ثبت نشده است." :
      filter === "taken" ? "با زدن دکمهٔ تیک، مصرف هر نوبت را ثبت کن." : "همهٔ نوبت‌های این روز ثبت شده‌اند.";
    list.innerHTML = `<div class="empty${animateList ? " enter" : ""}">${emptyArt()}<h3>${title}</h3><p>${copy}</p>
      ${meds.length ? "" : `<button class="button button-primary" type="button" data-open="med">${icon("plus")}افزودن دارو</button>`}</div>`;
  } else {
    let order = 0;
    list.innerHTML = PERIODS.map((period, index) => {
      const entries = filtered.filter(dose => dose.period === index);
      if (!entries.length) return "";
      return `<section class="dose-group"><h3 class="group-heading">${icon(period.icon)}${period.title}<span class="group-count">${fa(entries.length)}</span></h3>
        ${entries.map(dose => {
          const { med } = dose;
          const diff = minutesOf(dose.time) - current;
          const late = !dose.taken && (relation === "past" || (relation === "today" && diff < 0));
          const due = !dose.taken && relation === "today" && diff >= 0 && diff <= 5;
          const status = dose.taken ? "مصرف‌شده" : late ? "ثبت نشده" : due ? "وقت مصرف" : "در انتظار";
          const classes = ["dose", dose.taken && "is-taken", late && "is-late", due && "is-due", animateList && "enter"].filter(Boolean).join(" ");
          const action = dose.taken ? "لغو ثبت مصرف" : "ثبت مصرف";
          return `<article class="${classes}" style="--i:${order++}">
            <time class="dose-time" datetime="${dose.time}">${fa(dose.time)}</time>${medIcon(med)}
            <div class="dose-copy"><h4 class="dose-name">${escape(med.name)}</h4>
              <p class="dose-meta">${med.dosage ? `<span>${escape(med.dosage)}</span>` : ""}<span class="dose-status">${status}</span></p>
              ${med.notes ? `<p class="dose-note">${escape(med.notes)}</p>` : ""}
            </div>
            <button type="button" class="dose-check${dose.key === poppedKey ? " pop" : ""}" data-dose="${escape(dose.key)}" aria-pressed="${dose.taken}"
              ${relation === "future" ? "disabled" : ""} aria-label="${action}: ${escape(med.name)}، ساعت ${fa(dose.time)}">${CHECK_SVG}</button>
          </article>`;
        }).join("")}</section>`;
    }).join("");
  }

  if (focusedKey) {
    const replacement = [...list.querySelectorAll("[data-dose]")].find(button => button.dataset.dose === focusedKey);
    (replacement || document.querySelector(`[data-filter="${filter}"]`)).focus({ preventScroll: true });
  }
}

function renderToday(now = new Date()) {
  if (selectedDay === dateKey(now)) selectedDay = null;
  const date = selectedDay ? parseDay(selectedDay) : now;
  renderWeek(now);
  renderHero(now);
  renderProgress(date, now);
  renderSchedule(date, now);
  animateList = false;
  poppedKey = null;
}

function renderMeds() {
  const list = get("med-list");
  if (!meds.length) {
    list.innerHTML = `<div class="empty med-empty">${emptyArt()}
      <h2>هنوز دارویی اضافه نشده</h2><p>دارو و زمان مصرفش را ثبت کن تا به برنامهٔ روزانه‌ات اضافه شود.</p>
      <button class="button button-primary" type="button" data-open="med">${icon("plus")}افزودن اولین دارو</button></div>`;
    return;
  }

  list.innerHTML = meds.map((med, index) => {
    const days = daysOf(med);
    const daysText = days.length === 7 ? "هر روز" : DAYS.filter(([day]) => days.includes(day)).map(([, , title]) => title).join("، ");
    const times = timesOf(med);
    const color = validColor(med.color) ? med.color : COLORS[0][0];
    const shape = SHAPES.find(([value]) => value === med.shape)?.[1] || "قرص";
    return `<article class="card med-card" style="--i:${index};--med-color:${color}">
      <div class="med-head">${medIcon(med)}
        <div class="med-title"><h2>${escape(med.name)}</h2><p>${med.dosage ? escape(med.dosage) : shape}</p></div>
        <div class="med-actions">
          <button class="mini-button" type="button" data-edit="${escape(med.id)}" aria-label="ویرایش ${escape(med.name)}">${icon("edit")}</button>
          <button class="mini-button danger" type="button" data-delete="${escape(med.id)}" aria-label="حذف ${escape(med.name)}">${icon("trash")}</button>
        </div>
      </div>
      <div class="med-times">${times.map(time => `<time class="time-tag" datetime="${time}">${icon("clock")}<bdi>${fa(time)}</bdi></time>`).join("")}</div>
      <div class="med-days" role="img" aria-label="روزهای مصرف: ${daysText}">${DAYS.map(([day, short]) =>
        `<span class="${days.includes(day) ? "on" : ""}">${short}</span>`).join("")}</div>
      ${med.notes ? `<p class="med-notes">${icon("note")}<span>${escape(med.notes)}</span></p>` : ""}
    </article>`;
  }).join("") + `<button class="add-card" type="button" data-open="med" style="--i:${meds.length}">${icon("plus")}افزودن داروی جدید</button>`;
}

function renderHeading(now = new Date()) {
  if (view === "meds") {
    get("page-title").textContent = "داروهای من";
    get("page-context").innerHTML = `${icon("pill")}<span>${meds.length ? fa(meds.length) + " داروی ثبت‌شده" : "فهرست داروها"}</span>`;
  } else {
    get("page-title").textContent = greeting(now);
    get("page-context").innerHTML = `${icon("calendar")}<time datetime="${dateKey(now)}">${dateFormat.format(now)}</time>`;
  }
}

function renderData(now = new Date()) {
  renderHeading(now);
  renderToday(now);
  renderMeds();
}

function navigate() {
  const nextView = location.hash === "#meds" ? "meds" : "today";
  if (view === nextView) return;
  const first = view === undefined;
  view = nextView;
  get("view-today").hidden = view !== "today";
  get("view-meds").hidden = view !== "meds";
  document.querySelectorAll("[data-tab]").forEach(link => {
    if (link.dataset.tab === view) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  renderHeading();
  if (view === "meds") {
    renderMeds();
  } else {
    animateList = true;
    if (!first) renderToday();
  }
  if (!first) window.scrollTo({ top: 0, behavior: "instant" });
}

function celebrate() {
  if (reduceMotion.matches) return;
  const colors = ["#7c5cff", "#ff8fa3", "#ffc56e", "#3ad3a0", "#6aa8ff", "#d64fa0"];
  const layer = document.createElement("div");
  layer.className = "confetti";
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML = Array.from({ length: 34 }, (_, index) => {
    const x = (Math.random() * 2 - 1) * 46;
    const y = -(22 + Math.random() * 40);
    const rotate = Math.random() * 720 - 360;
    return `<i style="--x:${x.toFixed(1)}vw;--y:${y.toFixed(1)}vh;--r:${rotate.toFixed(0)}deg;--d:${Math.round(Math.random() * 140)}ms;--c:${colors[index % colors.length]}"></i>`;
  }).join("");
  document.body.append(layer);
  setTimeout(() => layer.remove(), 1900);
}

function toggleDose(key) {
  const now = new Date();
  const day = key.split("|")[0];
  if (day > dateKey(now)) return;
  const date = parseDay(day);
  if (!dosesFor(date).some(dose => dose.key === key)) return;
  const next = loadLog();
  const wasTaken = Boolean(next[key]);
  if (wasTaken) delete next[key];
  else next[key] = Date.now();
  if (!write(LOG_KEY, next)) {
    showToast("ثبت مصرف ممکن نشد. فضای ذخیره‌سازی مرورگر را بررسی کن.", null);
    return;
  }
  log = next;
  poppedKey = wasTaken ? null : key;
  renderToday(now);
  const doses = dosesFor(date);
  if (!wasTaken && doses.every(dose => dose.taken)) {
    celebrate();
    haptic([18, 60, 24]);
    showToast("آفرین! همهٔ نوبت‌ها کامل شد", "sparkle");
  } else {
    haptic(wasTaken ? 8 : 14);
    showToast(wasTaken ? "ثبت مصرف لغو شد" : "مصرف ثبت شد", wasTaken ? null : "check");
  }
}

/* ---------- Bottom sheets ---------- */
function openSheet(dialog) {
  dialog.classList.remove("closing", "dragging");
  dialog.style.removeProperty("--drag");
  if (!dialog.open) dialog.showModal();
}

function closeSheet(dialog) {
  if (!dialog?.open || dialog.classList.contains("closing")) return;
  if (reduceMotion.matches) {
    dialog.close();
    return;
  }
  dialog.classList.add("closing");
  let timer;
  const finish = event => {
    if (event && event.target !== dialog) return;
    dialog.removeEventListener("animationend", finish);
    clearTimeout(timer);
    if (!dialog.classList.contains("closing")) return;
    dialog.classList.remove("closing", "dragging");
    dialog.style.removeProperty("--drag");
    dialog.close();
  };
  dialog.addEventListener("animationend", finish);
  timer = setTimeout(finish, 420);
}

function enableSheetDrag(dialog) {
  const grip = dialog.querySelector(".sheet-head");
  let startY = null;
  let lastY = 0;
  let lastTime = 0;
  let velocity = 0;
  grip.addEventListener("pointerdown", event => {
    if (event.target.closest("button")) return;
    startY = lastY = event.clientY;
    lastTime = event.timeStamp;
    velocity = 0;
    dialog.classList.add("dragging");
    grip.setPointerCapture(event.pointerId);
  });
  grip.addEventListener("pointermove", event => {
    if (startY === null) return;
    const offset = Math.max(0, event.clientY - startY);
    velocity = (event.clientY - lastY) / Math.max(1, event.timeStamp - lastTime);
    lastY = event.clientY;
    lastTime = event.timeStamp;
    dialog.style.setProperty("--drag", offset + "px");
  });
  const end = event => {
    if (startY === null) return;
    const offset = Math.max(0, event.clientY - startY);
    startY = null;
    dialog.classList.remove("dragging");
    if (offset > 110 || (offset > 30 && velocity > .55)) closeSheet(dialog);
    else dialog.style.setProperty("--drag", "0px");
  };
  grip.addEventListener("pointerup", end);
  grip.addEventListener("pointercancel", end);
}

function showDose(key) {
  filter = "all";
  renderToday();
  const button = [...get("dose-list").querySelectorAll("[data-dose]")].find(item => item.dataset.dose === key);
  if (button) {
    button.focus({ preventScroll: true });
    button.scrollIntoView({ block: "center", behavior: reduceMotion.matches ? "instant" : "smooth" });
  }
}

function openEditor(id) {
  const med = meds.find(item => item.id === id);
  const form = get("med-form");
  form.reset();
  form.elements.name.value = med?.name ?? "";
  form.elements.dosage.value = med?.dosage ?? "";
  form.elements.notes.value = med?.notes ?? "";
  draft = {
    id: med?.id,
    times: med ? timesOf(med) : [],
    days: med ? daysOf(med).slice() : DAYS.map(([day]) => day),
    color: validColor(med?.color) ? med.color : COLORS[meds.length % COLORS.length][0],
    shape: med?.shape || "tablet"
  };
  get("f-time").value = "08:00";
  get("f-start").value = "08:00";
  get("f-interval").value = "8";
  get("med-dialog-title").textContent = med ? "ویرایش دارو" : "داروی جدید";
  get("auto-time").open = false;
  get("med-dialog").querySelector(".appearance").open = false;
  get("auto-preview").hidden = true;
  get("interval-note").hidden = true;
  setFormError("");
  renderDraftOptions();
  openSheet(get("med-dialog"));
  get("med-dialog").querySelector(".sheet-body").scrollTop = 0;
}

function renderDraftOptions() {
  get("time-chips").innerHTML = draft.times.map(time =>
    `<button class="time-chip" type="button" data-remove-time="${time}" aria-label="حذف ساعت ${fa(time)}"><bdi>${fa(time)}</bdi>${icon("close")}</button>`
  ).join("");
  get("days-grid").innerHTML = DAYS.map(([day, short, title]) =>
    `<button class="day-button" type="button" data-day="${day}" title="${title}" aria-label="${title}" aria-pressed="${draft.days.includes(day)}">${short}</button>`
  ).join("");

  const palette = COLORS.some(([color]) => color.toLowerCase() === draft.color.toLowerCase()) ?
    COLORS : [[draft.color, "رنگ ذخیره‌شده"], ...COLORS];
  get("color-picker").innerHTML = palette.map(([color, label]) =>
    `<button class="choice" type="button" data-color="${color}" aria-label="${label}" title="${label}" aria-pressed="${color.toLowerCase() === draft.color.toLowerCase()}"><span class="color-dot" style="background:${color}"></span></button>`
  ).join("");
  get("shape-picker").innerHTML = SHAPES.map(([shape, label]) =>
    `<button class="choice" type="button" data-shape="${shape}" aria-label="${label}" title="${label}" aria-pressed="${draft.shape === shape}">${icon(shape)}</button>`
  ).join("");
}

function updateDraft(target) {
  renderDraftOptions();
  if (target) {
    const selector = target.dataset.day !== undefined ? `[data-day="${target.dataset.day}"]` :
      target.dataset.color ? `[data-color="${target.dataset.color}"]` :
      target.dataset.shape ? `[data-shape="${target.dataset.shape}"]` : "#f-time";
    document.querySelector(selector)?.focus({ preventScroll: true });
  }
  setFormError("");
}

function setFormError(message) {
  const error = get("form-error");
  error.textContent = message;
  error.hidden = !message;
  if (message) {
    error.scrollIntoView({ block: "nearest" });
    haptic([10, 40, 10]);
  }
}

function addTimes(times) {
  draft.times = [...new Set([...draft.times, ...times])].sort();
  updateDraft();
}

function previewTimes() {
  const interval = get("f-interval").valueAsNumber;
  const start = get("f-start").value;
  const preview = get("auto-preview");
  preview.hidden = false;
  if (!Number.isInteger(interval) || interval < 1 || interval > 24 || !isTime(start)) {
    preview.innerHTML = '<p role="alert">فاصلهٔ صحیح بین ۱ تا ۲۴ و ساعت شروع را وارد کن.</p>';
    return;
  }
  const [hours, minutes] = start.split(":").map(Number);
  const times = Array.from({ length: Math.round(24 / interval) }, (_, index) => {
    const point = (hours * 60 + minutes + index * interval * 60) % (24 * 60);
    return pad(Math.floor(point / 60)) + ":" + pad(point % 60);
  }).sort();
  get("interval-note").hidden = 24 % interval === 0;
  preview.innerHTML = `<p><bdi>${times.map(fa).join("، ")}</bdi></p>
    <button class="button button-soft button-block" type="button" data-use-times="${times.join(",")}">${icon("plus")}افزودن این ساعت‌ها</button>`;
}

function saveEditor(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const name = form.elements.name.value.trim();
  const time = get("f-time").value;
  const times = draft.times.length ? draft.times : isTime(time) ? [time] : [];
  if (!name) {
    setFormError("نام دارو را وارد کن.");
    form.elements.name.focus();
    return;
  }
  if (!times.length || !draft.days.length) {
    setFormError(!times.length ? "حداقل یک ساعت مصرف وارد کن." : "حداقل یک روز مصرف انتخاب کن.");
    return;
  }
  const previous = loadMeds();
  const existing = previous.find(med => med.id === draft.id);
  if (draft.id && !existing) {
    setFormError("این دارو دیگر در فهرست نیست.");
    return;
  }
  const med = {
    ...(existing || { id: "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), createdAt: Date.now() }),
    name,
    dosage: form.elements.dosage.value.trim(),
    notes: form.elements.notes.value.trim(),
    times,
    color: draft.color,
    shape: draft.shape,
    days: draft.days.length === 7 ? "daily" : draft.days
  };
  const next = existing ? previous.map(item => item.id === existing.id ? med : item) : [...previous, med];
  if (!write(STORAGE_KEY, next)) {
    setFormError("دارو ذخیره نشد. فضای ذخیره‌سازی مرورگر را بررسی کن.");
    return;
  }
  meds = next;
  restoreFocusId = existing?.id;
  closeSheet(get("med-dialog"));
  renderData();
  haptic(14);
  showToast(existing ? "تغییرات دارو ذخیره شد" : "دارو اضافه شد");
  syncPush();
}

function requestDelete(id) {
  const med = meds.find(item => item.id === id);
  if (!med) return;
  deleteId = id;
  get("delete-description").textContent = `«${med.name}» و یادآورهایش از برنامه حذف شوند؟`;
  openSheet(get("delete-dialog"));
}

function deleteMed() {
  const next = loadMeds().filter(med => med.id !== deleteId);
  if (!write(STORAGE_KEY, next)) {
    get("delete-description").textContent = "دارو حذف نشد. فضای ذخیره‌سازی مرورگر را بررسی کن.";
    return;
  }
  meds = next;
  closeSheet(get("delete-dialog"));
  renderData();
  document.querySelector(".dock-add").focus({ preventScroll: true });
  showToast("دارو حذف شد", "trash");
  syncPush();
}

let deferredInstall;
function isInstalled() {
  return matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
}

function renderInstall() {
  const content = get("install-body");
  if (isInstalled()) {
    content.innerHTML = "<p>برنامه روی گوشی نصب شده است.</p>";
  } else if (deferredInstall) {
    content.innerHTML = '<p>با نصب، برنامه مثل یک اپ واقعی از صفحهٔ اصلی گوشی باز می‌شود.</p><button class="button button-primary" id="install-now" type="button">نصب برنامه</button>';
  } else if (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) {
    content.innerHTML = '<p>این صفحه را در سافاری باز کن.</p><ol><li>در نوار مرورگر، دکمهٔ اشتراک‌گذاری را بزن.</li><li>گزینهٔ <bdi>Add to Home Screen</bdi> را انتخاب کن.</li></ol>';
  } else {
    content.innerHTML = '<p>در منوی مرورگر گزینهٔ <bdi>Install app</bdi> یا <bdi>Add to Home Screen</bdi> را انتخاب کن.</p>';
  }
}

const workerRegistration = "serviceWorker" in navigator && location.protocol !== "file:" ?
  navigator.serviceWorker.register("sw.js").then(() => navigator.serviceWorker.ready).catch(() => null) :
  Promise.resolve(null);
let syncedSchedule = null;
let pushQueue = Promise.resolve();

function canNotify() {
  return "Notification" in window && window.isSecureContext && location.protocol !== "file:";
}

function deviceId() {
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

function applicationKey() {
  const base64 = VAPID_KEY.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")), character => character.charCodeAt(0));
}

function postPush(path, payload) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  return fetch(PUSH_URL + path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
    signal: controller.signal
  }).finally(() => clearTimeout(timeout));
}

function syncPush(force = false) {
  if (!canNotify() || Notification.permission !== "granted" || !("PushManager" in window)) return Promise.resolve(false);
  const sync = async () => {
    const current = loadMeds();
    const serialized = JSON.stringify(current);
    if (!force && serialized === syncedSchedule) return true;
    try {
      const registration = await workerRegistration;
      if (!registration?.pushManager) return false;
      const subscription = await registration.pushManager.getSubscription() ||
        await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: applicationKey() });
      const response = await postPush("/sync", { deviceId: deviceId(), subscription: subscription.toJSON(), meds: current });
      syncedSchedule = response.ok ? serialized : null;
      return response.ok;
    } catch {
      syncedSchedule = null;
      return false;
    } finally {
      renderReminder();
    }
  };
  pushQueue = pushQueue.then(sync, sync);
  return pushQueue;
}

function renderReminder(result) {
  const available = canNotify();
  const permission = available ? Notification.permission : "unavailable";
  const granted = permission === "granted";
  const synced = granted && syncedSchedule === JSON.stringify(meds);
  let status = "نیاز به فعال‌سازی";
  let description = "اعلان‌ها را روشن کن تا در ساعت مصرف یادآوری دریافت کنی.";
  if (synced) {
    status = "همگام با سرور";
    description = "برنامهٔ مصرف با سرویس اعلان همگام شده است.";
  } else if (granted) {
    status = "اعلان محلی فعال است";
    description = "تا زمان همگام‌سازی با سرور، یادآوری‌ها وقتی برنامه باز است بررسی می‌شوند.";
  } else if (permission === "denied") {
    status = "مسدود در مرورگر";
    description = "اجازهٔ اعلان این سایت را در تنظیمات مرورگر فعال کن.";
  } else if (!available) {
    status = "اعلان در دسترس نیست";
    description = "برای فعال کردن اعلان‌ها، برنامه را در یک مرورگر سازگار و با آدرس HTTPS یا localhost باز کن.";
  }
  get("reminder-status").innerHTML = `<span class="status-line${granted ? " active" : ""}">${status}</span>`;
  get("reminder-copy").textContent = description;
  get("settings-status").textContent = result || status;
  get("settings-description").textContent = description;
  get("enable-label").textContent = granted ? "همگام‌سازی دوباره" : "فعال کردن اعلان‌ها";
  get("notification-dot").hidden = granted;
  get("enable-notifications").disabled = !available || permission === "denied";
  get("test-notifications").disabled = !available || permission === "denied";
  get("install-link").hidden = isInstalled();
}

async function showNotification(title, body, tag, doseId) {
  const options = { body, icon: "icons/app-192.png", badge: "icons/app-badge-96.png", tag, dir: "rtl", lang: "fa", data: { doseId } };
  const registration = await workerRegistration;
  if (registration) await registration.showNotification(title, options);
  else new Notification(title, options);
}

async function notificationAction(test) {
  if (!canNotify()) return;
  let message = "ارسال اعلان ممکن نشد.";
  const buttons = [get("enable-notifications"), get("test-notifications")];
  buttons.forEach(button => button.setAttribute("aria-busy", "true"));
  try {
    const permission = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
    if (permission !== "granted") {
      message = "اجازهٔ ارسال اعلان داده نشد.";
      return;
    }
    const synced = await syncPush(!test);
    if (!test) {
      message = synced ? "اعلان‌ها فعال و با سرور همگام شدند." : "اعلان محلی فعال شد. همگام‌سازی سرور انجام نشد.";
      return;
    }
    const sent = synced && await postPush("/test", { deviceId: deviceId() }).then(response => response.ok, () => false);
    if (sent) {
      message = "درخواست اعلان آزمایشی به سرور ارسال شد.";
    } else {
      await showNotification("یادآور قرص", "این یک اعلان آزمایشی محلی است.", "test-notif-" + Date.now());
      message = "اعلان آزمایشی محلی ارسال شد.";
    }
  } catch {
    message = "ارسال اعلان ممکن نشد.";
  } finally {
    buttons.forEach(button => button.removeAttribute("aria-busy"));
    renderReminder(message);
  }
}

const notified = new Set();
let reminderDate;
let lastMinute;
function tick() {
  const now = new Date();
  const day = dateKey(now);
  const time = clockTime(now);
  if (reminderDate !== day) {
    notified.clear();
    if (reminderDate) selectedDay = null;
    reminderDate = day;
  }
  if (lastMinute !== day + time) {
    renderHeading(now);
    renderToday(now);
    lastMinute = day + time;
  }
  if (!canNotify() || Notification.permission !== "granted") return;
  for (const dose of dosesFor(now)) {
    if (dose.taken || dose.time !== time || notified.has(dose.key)) continue;
    notified.add(dose.key);
    const { med } = dose;
    const body = [med.dosage, med.notes].filter(Boolean).join("، ");
    const tag = dose.key + "|notif";
    showNotification("وقت مصرف " + med.name, body, tag, tag).catch(() => notified.delete(dose.key));
  }
}

document.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  const { open, edit, dose, showDose: showKey, day, color, shape, removeTime, useTimes, selectDay } = button.dataset;
  if (button.hasAttribute("data-close")) closeSheet(button.closest("dialog"));
  else if (open === "med" || edit) openEditor(edit);
  else if (open === "settings") {
    renderReminder();
    openSheet(get("settings-dialog"));
  } else if (open === "install") {
    renderInstall();
    openSheet(get("install-dialog"));
  } else if (dose) toggleDose(dose);
  else if (selectDay) {
    const today = dateKey(new Date());
    const next = selectDay === today ? null : selectDay;
    if (next === selectedDay) return;
    selectedDay = next;
    animateList = true;
    haptic(6);
    renderToday();
  } else if (showKey) showDose(showKey);
  else if (button.dataset.delete) requestDelete(button.dataset.delete);
  else if (button.dataset.filter) {
    if (filter === button.dataset.filter) return;
    filter = button.dataset.filter;
    animateList = true;
    renderToday();
  } else if (day !== undefined) {
    const value = Number(day);
    draft.days = draft.days.includes(value) ? draft.days.filter(item => item !== value) : [...draft.days, value];
    updateDraft(button);
  } else if (color || shape) {
    if (color) draft.color = color;
    if (shape) draft.shape = shape;
    updateDraft(button);
  } else if (removeTime) {
    draft.times = draft.times.filter(time => time !== removeTime);
    updateDraft(button);
  } else if (useTimes) {
    addTimes(useTimes.split(","));
    get("auto-time").open = false;
    get("auto-preview").hidden = true;
    get("f-time").focus({ preventScroll: true });
  } else if (button.id === "install-now" && deferredInstall) {
    const prompt = deferredInstall;
    deferredInstall = null;
    prompt.prompt().then(() => prompt.userChoice).then(renderInstall, renderInstall);
  }
});

document.querySelectorAll("dialog.sheet").forEach(dialog => {
  enableSheetDrag(dialog);
  dialog.addEventListener("cancel", event => {
    event.preventDefault();
    closeSheet(dialog);
  });
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeSheet(dialog);
  });
});

const hero = get("hero");
hero.addEventListener("pointermove", event => {
  const rect = hero.getBoundingClientRect();
  hero.style.setProperty("--gx", ((event.clientX - rect.left) / rect.width * 100).toFixed(1) + "%");
  hero.style.setProperty("--gy", ((event.clientY - rect.top) / rect.height * 100).toFixed(1) + "%");
});
hero.addEventListener("pointerleave", () => {
  hero.style.removeProperty("--gx");
  hero.style.removeProperty("--gy");
});

get("med-dialog").addEventListener("close", () => {
  if (restoreFocusId) {
    const button = [...get("med-list").querySelectorAll("[data-edit]")].find(item => item.dataset.edit === restoreFocusId);
    button?.focus({ preventScroll: true });
    restoreFocusId = null;
  }
});
get("med-form").addEventListener("submit", saveEditor);
get("add-time").addEventListener("click", () => {
  const time = get("f-time").value;
  if (isTime(time)) addTimes([time]);
  else get("f-time").focus();
});
get("every-day").addEventListener("click", () => {
  draft.days = DAYS.map(([day]) => day);
  updateDraft();
});
get("compute-times").addEventListener("click", previewTimes);
for (const id of ["f-start", "f-interval"]) {
  get(id).addEventListener("input", () => {
    get("auto-preview").hidden = true;
    get("interval-note").hidden = true;
  });
}
get("delete-confirm").addEventListener("click", deleteMed);
get("enable-notifications").addEventListener("click", () => {
  if (!get("enable-notifications").hasAttribute("aria-busy")) notificationAction(false);
});
get("test-notifications").addEventListener("click", () => {
  if (!get("test-notifications").hasAttribute("aria-busy")) notificationAction(true);
});

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  deferredInstall = event;
  if (get("install-dialog").open) renderInstall();
});
window.addEventListener("appinstalled", () => {
  deferredInstall = null;
  get("install-link").hidden = true;
  closeSheet(get("install-dialog"));
  showToast("برنامه نصب شد");
});
window.addEventListener("hashchange", navigate);
window.addEventListener("online", () => syncPush(true));
window.addEventListener("storage", event => {
  if (event.key === STORAGE_KEY || event.key === LOG_KEY || event.key === null) {
    meds = loadMeds();
    log = loadLog();
    renderData();
    renderReminder();
  }
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    renderReminder();
    tick();
  }
});

navigate();
renderMeds();
renderReminder();
tick();
syncPush();
setInterval(tick, 15000);
