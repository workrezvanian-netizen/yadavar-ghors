"use strict";

const STORAGE_KEY = "yadavar-ghors-meds-v1";
const LOG_KEY = "yadavar-ghors-log-v1";
const DEVICE_KEY = "yadavar-ghors-device-id";
const PUSH_URL = "https://yadavar-ghors2.work-rezvanian.workers.dev";
const VAPID_KEY = "BPcBeuAL42Qzv7ydr2_qYKb1Iky8rXI0C7tNymhm0Ef3JDLwjYr2PNVhoTXaXJP0KV45Zk69SPTl143j8ws7HHE";
const COLORS = [
  ["#7452d5", "بنفش"], ["#168575", "سبز"], ["#bb5a40", "مرجانی"],
  ["#3c69bb", "آبی"], ["#a26a20", "کهربایی"], ["#9a4f86", "ارغوانی"]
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
const dateFormat = new Intl.DateTimeFormat("fa-IR", { weekday: "long", day: "numeric", month: "long" });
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
  tablet: '<circle cx="12" cy="12" r="8"/><path d="m6.5 17.5 11-11"/>',
  oval: '<ellipse cx="12" cy="12" rx="9" ry="5.5"/><path d="M12 6.5v11"/>',
  syrup: '<path d="M9 3h6v4l3 4v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-8l3-4V3Zm0 4h6m-9 7h12"/>',
  drop: '<path d="M12 3c2 3.6 6.5 7.5 6.5 11.5a6.5 6.5 0 1 1-13 0C5.5 10.5 10 6.6 12 3Z"/>',
  shot: '<path d="m15 4 5 5m-1-4-2 2m-5 1 4 4-7 7H5v-4l7-7ZM5 19l-2 2m6-10 2 2"/>'
};
ICONS.capsule = ICONS.pill;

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

function showToast(message) {
  const toast = get("toast");
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 3200);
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

function renderNext(doses, now) {
  const pending = doses.filter(dose => !dose.taken);
  const time = clockTime(now);
  const next = pending.find(dose => dose.time >= time) || pending[0];
  let title = "هنوز نوبتی نداری";
  let label = "نوبت بعدی";
  let marker = "clock";
  let copy = "اولین دارو را اضافه کن تا نوبت‌های مصرفت اینجا نمایش داده شود.";
  let action = `<button class="button next-action" type="button" data-open="med">افزودن اولین دارو${icon("arrow")}</button>`;

  if (next) {
    title = escape(next.med.name);
    label = next.time < time ? "نوبت ثبت‌نشده" : next.time === time ? "زمان مصرف" : label;
    copy = `<bdi class="next-time">${fa(next.time)}</bdi>${escape(next.med.dosage)}`;
    action = `<button class="button next-action" type="button" data-show-dose="${escape(next.key)}">نمایش نوبت${icon("arrow")}</button>`;
  } else if (doses.length) {
    title = "همهٔ نوبت‌ها ثبت شد";
    label = "برنامهٔ امروز";
    marker = "check";
    copy = "مصرف همهٔ داروهای امروز را ثبت کردی.";
    action = "";
  } else if (meds.length) {
    title = "امروز نوبتی نداری";
    copy = "ساعت و روزهای مصرف در فهرست داروها در دسترس است.";
    action = `<a class="button next-action" href="#meds">مشاهدهٔ داروها${icon("arrow")}</a>`;
  }

  get("next-content").innerHTML = `<p class="next-kicker">${icon(marker)}${label}</p>
    <h2 class="next-title">${title}</h2><p class="next-copy">${copy}</p>${action}`;
}

function renderSchedule(doses, now) {
  const list = get("dose-list");
  const focusedKey = list.contains(document.activeElement) ? document.activeElement.dataset.dose : null;
  const filtered = doses.filter(dose => filter === "all" || dose.taken === (filter === "taken"));
  const time = clockTime(now);
  get("schedule-count").textContent = fa(doses.length) + " نوبت برنامه‌ریزی‌شده";
  document.querySelectorAll("[data-filter]").forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
  });

  if (!filtered.length) {
    const title = doses.length === 0 ? "فهرست نوبت‌ها خالی است" :
      filter === "taken" ? "هنوز مصرفی ثبت نشده" : "نوبتی در انتظار نیست";
    const copy = doses.length === 0 && !meds.length ? "بعد از افزودن دارو، نوبت‌های امروز را اینجا می‌بینی." :
      doses.length === 0 ? "برای امروز ساعتی در برنامهٔ داروها ثبت نشده است." : "";
    list.innerHTML = `<div class="empty-state"><span class="empty-icon" data-icon="calendar" aria-hidden="true">${svg(ICONS.calendar)}</span>
      <h3>${title}</h3>${copy ? `<p>${copy}</p>` : ""}</div>`;
  } else {
    list.innerHTML = PERIODS.map((period, index) => {
      const entries = filtered.filter(dose => dose.period === index);
      if (!entries.length) return "";
      return `<section class="dose-group"><h3 class="group-heading">${icon(period.icon)}${period.title}</h3>
        ${entries.map(dose => {
          const { med, taken } = dose;
          const status = taken ? "مصرف‌شده" : dose.time < time ? "گذشته" : dose.time === time ? "زمان مصرف" : "در انتظار";
          const statusClass = taken ? "status-taken" : dose.time < time ? "status-overdue" : "";
          const action = taken ? "لغو ثبت مصرف" : "ثبت مصرف";
          return `<article class="dose-row${taken ? " is-taken" : ""}">
            <time class="dose-time" datetime="${dose.time}">${fa(dose.time)}</time>${medIcon(med)}
            <div class="dose-copy"><h3 class="dose-name">${escape(med.name)}</h3>
              <p class="dose-meta">${med.dosage ? escape(med.dosage) + " · " : ""}<span class="dose-status ${statusClass}">${status}</span></p>
              ${med.notes ? `<p class="dose-note">${escape(med.notes)}</p>` : ""}
            </div>
            <button type="button" class="icon-button dose-check" data-dose="${escape(dose.key)}" aria-pressed="${taken}"
              aria-label="مصرف ${escape(med.name)}، ${fa(dose.time)}" title="${action}">${icon("check")}</button>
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
  const doses = dosesFor(now);
  const taken = doses.filter(dose => dose.taken).length;
  const percent = doses.length ? Math.round(taken / doses.length * 100) : 0;
  const progress = get("progress-ring");
  progress.style.setProperty("--progress", percent + "%");
  progress.setAttribute("aria-valuenow", percent);
  get("progress-percent").textContent = fa(percent) + "٪";
  get("progress-summary").textContent = `${fa(taken)} از ${fa(doses.length)} نوبت ثبت شد`;
  get("total-done").textContent = fa(taken);
  get("total-remaining").textContent = fa(doses.length - taken);
  renderNext(doses, now);
  renderSchedule(doses, now);
}

function renderMeds() {
  const list = get("med-list");
  if (!meds.length) {
    list.innerHTML = `<div class="panel empty-state med-empty"><span class="empty-icon" data-icon="pill" aria-hidden="true">${svg(ICONS.pill)}</span>
      <h2>هنوز دارویی اضافه نشده</h2><p>دارو و زمان مصرفش را ثبت کن تا به برنامهٔ روزانه‌ات اضافه شود.</p>
      <button class="button button-primary" type="button" data-open="med">${icon("plus")}افزودن اولین دارو</button></div>`;
    return;
  }

  list.innerHTML = meds.map(med => {
    const days = daysOf(med);
    const daysText = days.length === 7 ? "هر روز" : DAYS.filter(([day]) => days.includes(day)).map(([, , title]) => title).join("، ");
    const times = timesOf(med);
    return `<article class="panel med-card">
      <div class="med-card-head">${medIcon(med)}<div class="dose-copy">
        <h2>${escape(med.name)}</h2><p class="dose-meta">${med.dosage ? escape(med.dosage) + " · " : ""}${daysText}</p>
      </div></div>
      <div class="med-times">${times.map(time => `<time class="time-tag" dir="ltr" datetime="${time}">${fa(time)}</time>`).join("")}</div>
      ${med.notes ? `<p class="med-notes">${escape(med.notes)}</p>` : ""}
      <div class="med-card-footer">
        <button class="button button-outline" type="button" data-edit="${escape(med.id)}">${icon("edit")}ویرایش</button>
        <button class="icon-button danger-icon" type="button" data-delete="${escape(med.id)}" aria-label="حذف ${escape(med.name)}">${icon("trash")}</button>
      </div>
    </article>`;
  }).join("");
}

function renderHeading(now = new Date()) {
  get("page-title").textContent = view === "meds" ? "داروهای من" : "برنامهٔ امروز";
  get("page-context").innerHTML = view === "meds" ?
    `${icon("pill")}${fa(meds.length)} داروی ثبت‌شده` :
    `${icon("calendar")}<time datetime="${dateKey(now)}">${dateFormat.format(now)}</time>`;
}

function renderData(now = new Date()) {
  renderHeading(now);
  renderToday(now);
  renderMeds();
}

function navigate() {
  const nextView = location.hash === "#meds" ? "meds" : "today";
  if (view === nextView) return;
  view = nextView;
  get("view-today").hidden = view !== "today";
  get("view-meds").hidden = view !== "meds";
  document.querySelectorAll("[data-tab]").forEach(link => {
    if (link.dataset.tab === view) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  renderHeading();
}

function toggleDose(key) {
  const now = new Date();
  if (!dosesFor(now).some(dose => dose.key === key)) return;
  const next = loadLog();
  const wasTaken = Boolean(next[key]);
  if (wasTaken) delete next[key];
  else next[key] = Date.now();
  if (!write(LOG_KEY, next)) {
    showToast("ثبت مصرف ممکن نشد. فضای ذخیره‌سازی مرورگر را بررسی کن.");
    return;
  }
  log = next;
  renderToday(now);
  showToast(wasTaken ? "ثبت مصرف لغو شد" : "مصرف ثبت شد");
}

function showDose(key) {
  filter = "all";
  renderToday();
  const button = [...get("dose-list").querySelectorAll("[data-dose]")].find(item => item.dataset.dose === key);
  if (button) {
    button.focus({ preventScroll: true });
    button.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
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
  get("med-dialog").showModal();
  get("med-dialog").querySelector(".dialog-body").scrollTop = 0;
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
  if (message) error.scrollIntoView({ block: "nearest" });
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
    <button class="button button-outline" type="button" data-use-times="${times.join(",")}">افزودن این ساعت‌ها</button>`;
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
  get("med-dialog").close();
  renderData();
  showToast(existing ? "تغییرات دارو ذخیره شد" : "دارو اضافه شد");
  syncPush();
}

function requestDelete(id) {
  const med = meds.find(item => item.id === id);
  if (!med) return;
  deleteId = id;
  get("delete-description").textContent = `«${med.name}» و یادآورهایش از برنامه حذف شوند؟`;
  get("delete-dialog").showModal();
}

function deleteMed() {
  const next = loadMeds().filter(med => med.id !== deleteId);
  if (!write(STORAGE_KEY, next)) {
    get("delete-description").textContent = "دارو حذف نشد. فضای ذخیره‌سازی مرورگر را بررسی کن.";
    return;
  }
  meds = next;
  get("delete-dialog").close();
  renderData();
  document.querySelector(".add-button").focus();
  showToast("دارو حذف شد");
  syncPush();
}

let deferredInstall;
function isInstalled() {
  return matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
}

function renderInstall() {
  const content = get("install-body");
  if (isInstalled()) {
    content.innerHTML = "<p>برنامه روی دستگاه نصب شده است.</p>";
  } else if (deferredInstall) {
    content.innerHTML = '<button class="button button-primary" id="install-now" type="button">نصب برنامه</button>';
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
    const body = [med.dosage, med.notes].filter(Boolean).join(" · ");
    const tag = dose.key + "|notif";
    showNotification("وقت مصرف " + med.name, body, tag, tag).catch(() => notified.delete(dose.key));
  }
}

document.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  const { open, edit, dose, showDose: showKey, day, color, shape, removeTime, useTimes } = button.dataset;
  if (button.hasAttribute("data-close")) button.closest("dialog").close();
  else if (open === "med" || edit) openEditor(edit);
  else if (open === "settings") {
    renderReminder();
    get("settings-dialog").showModal();
  } else if (open === "install") {
    renderInstall();
    get("install-dialog").showModal();
  } else if (dose) toggleDose(dose);
  else if (showKey) showDose(showKey);
  else if (button.dataset.delete) requestDelete(button.dataset.delete);
  else if (button.dataset.filter) {
    filter = button.dataset.filter;
    renderSchedule(dosesFor(new Date()), new Date());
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

document.querySelectorAll("dialog").forEach(dialog => dialog.addEventListener("click", event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
}));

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
  get("install-dialog").close();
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
