"use strict";
/* Refaim home page. No dependencies.
   band.js supplies the content. index.html holds the page in English, with Hebrew in data-he attributes.

   Language · Opening · Wheel · Players · Releases · Films · Shows, line-up and press ·
   Dialogs · Opening screen · The sign in the header · Header and phone bar · Photographs · Booking */

// ---------- Helpers ----------
const root = document.documentElement;
const hebrew = root.lang === "he";
const t = (en, he) => (hebrew ? he : en);
const $ = (s) => document.querySelector(s);
const all = (s) => [...document.querySelectorAll(s)];
// Text from band.js: a plain string, or a pair of [English, Hebrew].
const say = (text) => (Array.isArray(text) ? t(...text) : text);
const escape = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const html = (text) => escape(say(text));
const clock = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
const icon = (name) => `<svg aria-hidden="true"><use href="#icon-${name}"/></svg>`;

// ---------- Language ----------
if (hebrew) {
  document.title = "רפאים — רוק פסיכדלי מדרום תל אביב";
  $('meta[name="description"]').content =
    "האזינו לאלבומים של רפאים, צפו בהופעות ובקליפים וצרו קשר להזמנת הופעה.";
  for (const el of all("[data-he]")) el.textContent = el.dataset.he;
  for (const el of all("[data-he-label]")) el.setAttribute("aria-label", el.dataset.heLabel);
  for (const el of all("[data-he-alt]")) el.alt = el.dataset.heAlt;
  for (const el of all("[data-he-src]")) el.src = el.dataset.heSrc;
  for (const el of all("[data-he-href]")) Object.assign(el, { href: el.dataset.heHref, download: "" });
  for (const el of all("[data-lang]")) el.hidden = el.dataset.lang !== "he";
  Object.assign($("#language"), { textContent: "English", lang: "en", hreflang: "en" });
}
root.classList.remove("wait");
const alternate = new URL(location.href);
alternate.hash = "";
if (hebrew) alternate.searchParams.delete("lang");
else alternate.searchParams.set("lang", "he");
$("#language").href = alternate.href;

// ---------- Opening ----------
const intro = $("#intro");
if (root.classList.contains("opening")) {
  const finish = () => {
    root.classList.remove("opening");
    removeEventListener("keydown", finish);
    clearTimeout(limit);
  };
  const limit = setTimeout(finish, 3500);
  intro.onclick = finish;
  intro.onanimationend = ({ target }) => target === intro && finish();
  addEventListener("keydown", finish);
}

// ---------- Wheel ----------
// Fourteen signs from the Olam Ha Tal cover: thirteen tracks, then the live session.
const stops = band.releases.flatMap((record) =>
  record.tracks.map(([title, track, seconds]) => ({ title, track, record, time: clock(seconds) })),
);
const session = band.videos[0];
stops.push({ title: say(session.title), video: session.youtube });
const step = 360 / stops.length;

const wheel = $("#wheel"), ring = $("#ring");
wheel.style.setProperty("--n", stops.length);
stops.forEach((stop, i) => {
  const button = document.createElement("button");
  button.style.setProperty("--i", i);
  button.setAttribute("aria-label", stop.title);
  button.innerHTML = '<span class="sign"></span>';
  button.onclick = () => select(i);
  ring.append(button);
});
const buttons = [...ring.children];

let current = -1, turn = 0, shown;
function setTurn(degrees) {
  turn = degrees;
  wheel.style.setProperty("--turn", turn + "deg");
}
function select(i) {
  i = (i + stops.length) % stops.length;
  // Take the shorter way round to bring the sign to the top.
  const target = -i * step;
  setTurn(target + 360 * Math.round((turn - target) / 360));
  if (i === current) return;
  current = i;
  const stop = stops[i];
  buttons.forEach((button, n) => {
    button.setAttribute("aria-pressed", n === i);
    button.tabIndex = n === i ? 0 : -1;
  });
  // The live session belongs to no release, so the last one stays open.
  shown = stop.record ?? shown;
  buttons.forEach((button, n) => button.classList.toggle("kin", stops[n].record === shown));
  for (const tab of all("#tabs button")) tab.setAttribute("aria-pressed", tab.dataset.release === shown.id);
  for (const record of all("#records article")) record.hidden = record.dataset.release !== shown.id;
  for (const row of all("[data-stop]")) row.classList.toggle("at", +row.dataset.stop === i);
  $("#now bdi").textContent = stop.title;
  $("#now span").textContent = stop.record ? stop.time : t("Live session on video", "הופעה מצולמת");
  $("#play").setAttribute("aria-label", t("Play ", "ניגון ") + stop.title);
}
ring.onkeydown = (event) => {
  const move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
  if (!move) return;
  event.preventDefault();
  select(current + move);
  buttons[current].focus();
};

// Drag to turn. The nearest sign settles at the top on release.
let hold = null, dragged = false;
const angle = (event) => {
  const box = wheel.getBoundingClientRect();
  return (Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) * 180) / Math.PI;
};
wheel.onpointerdown = (event) => {
  if (event.button) return;
  dragged = false;
  hold = { id: event.pointerId, x: event.clientX, y: event.clientY, last: angle(event) };
};
wheel.onpointermove = (event) => {
  if (hold?.id !== event.pointerId) return;
  if (!dragged) {
    if (Math.hypot(event.clientX - hold.x, event.clientY - hold.y) < 8) return;
    dragged = true;
    wheel.setPointerCapture(event.pointerId);
    wheel.classList.add("held");
  }
  const now = angle(event);
  setTurn(turn + ((now - hold.last + 540) % 360) - 180);
  hold.last = now;
};
wheel.onpointerup = wheel.onpointercancel = () => {
  hold = null;
  if (!dragged) return;
  wheel.classList.remove("held");
  select(((Math.round(-turn / step) % stops.length) + stops.length) % stops.length);
};
wheel.addEventListener("click", (event) => {
  // The click that ends a drag must not press the sign or Play under the pointer.
  if (dragged && event.detail) event.stopPropagation();
  dragged = false;
}, true);

// ---------- Players ----------
// One at a time, loaded only on request.
let opener, activeFilm;
const youtube = (id) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`;
// Bandcamp plays a single track or a whole album. Its player starts with its own button.
function bandcamp(title, item, height) {
  const frame = player(title + t(" on Bandcamp", " ב־Bandcamp"),
    `https://bandcamp.com/EmbeddedPlayer/${item}/size=large/bgcol=1d1709/linkcol=f3e5b8/artwork=small/transparent=true/`);
  frame.style.cssText = `aspect-ratio: auto; height: ${height}px`;
  return frame;
}
function player(title, src) {
  const frame = document.createElement("iframe");
  frame.title = title;
  frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  frame.src = src;
  return frame;
}
function openDock(frame, title, [label, url], from) {
  stopFilm();
  opener = from;
  $("#screen").replaceChildren(frame);
  $("#playing").textContent = title;
  Object.assign($("#external"), { textContent: label, href: url });
  $("#dock").hidden = false;
}
function markPlaying(i) {
  document.body.classList.toggle("playing", i >= 0);
  for (const row of all("[data-stop]")) row.setAttribute("aria-current", +row.dataset.stop === i);
}
function play(i, from) {
  select(i);
  const { title, track, video } = stops[i];
  if (track)
    openDock(bandcamp(title, `track=${track}/tracklist=false`, 120), title,
      ["Bandcamp", band.bandcamp + "track/" + title.toLowerCase().replaceAll(" ", "-")], from);
  else
    openDock(player(title + t(" on YouTube", " ב־YouTube"), youtube(video)), title,
      ["YouTube", "https://www.youtube.com/watch?v=" + video], from);
  markPlaying(i);
}
function playAlbum(record, from) {
  openDock(bandcamp(record.title, `album=${record.album}/tracklist=true`, 150 + record.tracks.length * 33), record.title,
    ["Bandcamp", record.url], from);
  markPlaying(-1);
}
function closeDock() {
  if ($("#dock").hidden) return;
  $("#screen").replaceChildren();
  $("#dock").hidden = true;
  markPlaying(-1);
}
function stopFilm() {
  activeFilm?.frame.replaceWith(activeFilm.button);
  activeFilm = null;
}
$("#play").onclick = (event) => play(current, event.currentTarget);
$("#stop").onclick = () => {
  closeDock();
  opener?.focus({ preventScroll: true });
};
addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !$("dialog[open]") && !$("#dock").hidden) $("#stop").click();
});

// ---------- Releases ----------
$("#tabs").innerHTML = band.releases.map((record) => `<button data-release="${record.id}">
  <img src="${record.cover}" loading="lazy" width="56" height="56" alt=""><span><bdi>${html(record.title)}</bdi><small>${html(record.label)}</small></span></button>`).join("");
for (const tab of all("#tabs button")) tab.onclick = () => select(stops.findIndex(({ record }) => record.id === tab.dataset.release));
$("#records").innerHTML = band.releases.map((record) => `<article data-release="${record.id}" aria-label="${html(record.title)}">
  <p class="note">${html(record.note)}</p>
  <ol>${stops.map((stop, i) => stop.record !== record ? "" : `<li><button data-stop="${i}">
    <span class="sign" style="--i:${i}"></span><bdi>${html(stop.title)}</bdi><time>${stop.time}</time></button></li>`).join("")}</ol>
  <p class="buy"><a class="main" href="${record.url}" target="_blank" rel="noopener">${t("Buy album", "לרכישת האלבום")}</a>
    <span>${html(record.formats)}</span></p>
  <p class="links">
    <a href="${band.spotify}">Spotify</a><a href="${record.apple}">Apple Music</a>
    <button data-bandcamp="${record.id}">${t("Play whole album", "להאזנה לאלבום המלא")}</button>
  </p>
</article>`).join("");
for (const row of all("[data-stop]")) row.onclick = () => play(+row.dataset.stop, row);
for (const button of all("[data-bandcamp]"))
  button.onclick = () => playAlbum(band.releases.find(({ id }) => id === button.dataset.bandcamp), button);

// ---------- Films ----------
// Each plays in place of its poster.
for (const video of band.videos) {
  const title = say(video.title), name = html(title);
  const figure = document.createElement("figure");
  figure.innerHTML = `<div class="screen"><button aria-label="${t("Watch " + name, "צפייה ב־" + name)}">
    <img src="${video.poster}" loading="lazy" alt="">${icon("play")}</button></div>
    <figcaption><span><bdi>${name}</bdi> <small>${html(video.label)}</small></span>
    <a href="https://www.youtube.com/watch?v=${video.youtube}" aria-label="${t("Open " + name + " on YouTube", "צפייה ב־YouTube · " + name)}">YouTube</a></figcaption>`;
  $("#films").append(figure);
  const button = figure.querySelector("button");
  button.onclick = () => {
    stopFilm();
    closeDock();
    const frame = player(title, youtube(video.youtube));
    button.replaceWith(frame);
    frame.focus({ preventScroll: true });
    activeFilm = { button, frame };
  };
}

// ---------- Shows, line-up and press ----------
const today = new Date();
today.setHours(0, 0, 0, 0);
const concerts = band.shows
  .filter((show) => new Date(show.date + "T00:00:00") >= today)
  .sort((a, b) => a.date.localeCompare(b.date));
$("#dates").hidden = !concerts.length;
$("#dates").innerHTML = concerts
  .map((show) => `<li><time>${show.date}</time><strong>${html(show.venue)} · ${html(show.city)}</strong>${show.tickets ? `<a href="${show.tickets}">${t("Tickets", "כרטיסים")}</a>` : ""}</li>`)
  .join("");
$("#players").innerHTML = band.players
  .map(([name, role]) => `<li><strong>${html(name)}</strong>${html(role)}</li>`)
  .join("");

function pressDate(date) {
  if (!hebrew) return date;
  const months = {
    Jan: "ינואר", Feb: "פברואר", Mar: "מרץ", Apr: "אפריל", May: "מאי", Jun: "יוני",
    Jul: "יולי", Aug: "אוגוסט", Sep: "ספטמבר", Oct: "אוקטובר", Nov: "נובמבר", Dec: "דצמבר",
  };
  return date.replace(/[A-Za-z]+/, (month) => months[month] || month);
}
const link = 'target="_blank" rel="noopener noreferrer"';
const pressItem = ([title, source, date, url, replay]) => `<li>
  <a href="${url}" ${link}><strong><bdi>${html(title)}</bdi></strong>
  <span><bdi>${html(source)}</bdi> · ${pressDate(date)}</span></a>
  ${replay ? `<a class="replay" href="${replay}" ${link}>${t("Listen on Podbean", "להאזנה ב־Podbean")}</a>` : ""}</li>`;
$("#coverage").innerHTML = [
  [t("Articles", "כתבות"), band.press.articles],
  [t("Radio broadcasts", "שידורי רדיו"), band.press.radio],
].map(([heading, items]) => `<div><h3>${heading}</h3><ul>${items.map(pressItem).join("")}</ul></div>`).join("");

// ---------- Dialogs ----------
// The browser handles Escape, focus trapping and returning focus.
const menu = $("#menu"), request = $("#request");
$("#toggle").onclick = () => menu.showModal();
for (const dialog of [menu, request, $("#viewer")]) {
  dialog.onclick = (event) => {
    if (event.target === dialog || event.target.closest(".close, #menu nav > *")) dialog.close();
  };
}
for (const button of all(".contact")) button.onclick = () => request.showModal();
addEventListener("popstate", () => $("dialog[open]")?.close());

// ---------- Opening screen ----------
// Listen starts the newest release from anywhere on the page.
for (const button of all(".listen")) {
  button.lastElementChild.textContent = t("Play ", "נגנו ") + stops[0].title;
  button.onclick = () => play(0, button);
}

// Watch live scrolls to the main film and starts it.
$("#watch").onclick = () => $("#films .screen button")?.click();

// The photograph turns to colour while music plays, or at a tap. It is the next frame from the same shoot.
const colour = $("#colour"), home = $("#home");
home.onclick = ({ target }) => target.closest("a") || home.classList.toggle("bright");
addEventListener("load", () => { colour.src = "photo-17.jpg"; });
if (matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) {
  home.onpointermove = (event) => {
    const box = home.getBoundingClientRect();
    colour.style.setProperty("--x", event.clientX - box.left + "px");
    colour.style.setProperty("--y", event.clientY - box.top + "px");
    home.classList.add("lit");
  };
  home.onpointerleave = () => home.classList.remove("lit");
}

// ---------- The sign in the header ----------
// Refaim are spirits: the sign leaves its place, spins mid-screen with its shades behind it, and returns.
const logo = $("#logo"), seal = $("#logo img");
logo.onclick = (event) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || $("#spirit") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = seal.getBoundingClientRect();
  const size = Math.min(innerWidth * .72, innerHeight * .6, 460);
  const from = `translateY(${box.top + box.height / 2 - innerHeight / 2}px) scale(${box.width / size})`;
  const spirit = document.createElement("div");
  spirit.id = "spirit";
  document.body.append(spirit);
  const timing = { duration: 2600, fill: "both" };
  spirit.animate([{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .75 }, { opacity: 0 }],
    { ...timing, pseudoElement: "::before" });
  // The sign itself comes last, on top of its shades.
  const flights = [.1, .18, .3, 1].map((opacity, i) => {
    const image = seal.cloneNode();
    image.style.cssText = `width: ${size}px; height: ${size}px; opacity: ${opacity}`;
    spirit.append(image);
    return image.animate([
      { transform: `${from} rotate(0turn)`, easing: "cubic-bezier(.3, 0, .2, 1)" },
      { transform: "translateY(0) scale(1) rotate(1.5turn)", offset: .42, easing: "linear" },
      { transform: "translateY(0) scale(1) rotate(2turn)", offset: .58, easing: "cubic-bezier(.7, 0, .3, 1)" },
      { transform: `${from} rotate(3turn)` },
    ], { ...timing, delay: (3 - i) * 70 });
  });
  logo.classList.add("away", "found");
  flights.at(-1).finished.catch(() => {}).then(() => {
    logo.classList.remove("away");
    spirit.remove();
  });
};

// ---------- Header and phone bar ----------
// The header gets a ground after the photograph. The phone bar stays away from the two sections that hold its actions.
const inView = new Set();
const places = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) inView[isIntersecting ? "add" : "delete"](target.id);
  $("header").classList.toggle("solid", !inView.has("home"));
  $("#bar").hidden = inView.has("home") || inView.has("booking");
  $("#top").hidden = inView.has("home");
}, { rootMargin: "-64px 0px -20% 0px" });
places.observe(home);
places.observe($("#booking"));
const spy = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries)
    $(`header nav a[href="#${target.id}"]`)?.setAttribute("aria-current", isIntersecting);
}, { rootMargin: "-45% 0px -54% 0px" });
for (const section of all("main > section")) spy.observe(section);

// ---------- Photographs ----------
// They open here in full size. The complete set is on Pixieset.
const { photos } = band;
const viewer = $("#viewer"), strip = $("#strip");
const photoName = (n) => t(`Photo ${n + 1} of ${photos.length}`, `תמונה ${n + 1} מתוך ${photos.length}`);
$("#photos").innerHTML = photos.slice(0, 7).map((id, n) => `<button aria-label="${photoName(n)}">
  <img src="photo-${id}.jpg" loading="lazy" alt=""></button>`).join("");
let photo = 0;
function showPhoto(n, behavior = "auto") {
  photo = Math.max(0, Math.min(photos.length - 1, n));
  strip.children[photo].scrollIntoView({ behavior, inline: "center", block: "nearest" });
  countPhoto();
}
function countPhoto() {
  $("#count").textContent = `${photo + 1} / ${photos.length}`;
  $("#before").disabled = photo === 0;
  $("#after").disabled = photo === photos.length - 1;
}
all("#photos button").forEach((button, n) => {
  button.onclick = () => {
    strip.innerHTML ||= photos.map((id, i) => `<img src="photo-${id}.jpg" loading="lazy" alt="${photoName(i)}">`).join("");
    viewer.showModal();
    showPhoto(n);
  };
});
strip.onscroll = () => {
  photo = Math.round(strip.scrollLeft / strip.clientWidth);
  countPhoto();
};
$("#before").onclick = () => showPhoto(photo - 1, "smooth");
$("#after").onclick = () => showPhoto(photo + 1, "smooth");
viewer.onkeydown = (event) => {
  const move = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
  if (!move) return;
  event.preventDefault();
  showPhoto(photo + move);
};

// ---------- Booking ----------
const form = $("form");
// The user's email app sends the inquiry. No form data goes to a server.
function draft() {
  const values = new FormData(form);
  const subject = t("Refaim booking inquiry", "הזמנת הופעה של רפאים");
  const body = [
    t("Hello Refaim,", "שלום רפאים,"),
    "",
    values.get("event").trim(),
    "",
    values.get("name").trim(),
    values.get("email").trim(),
  ].join("\r\n");
  return { subject, body };
}
const statusText = $("#status");
form.oninput = ({ target }) => {
  if (target.required) {
    const blank = target.value && !target.value.trim();
    target.setCustomValidity(blank ? t("Please enter more than spaces.", "יש להזין תוכן מלבד רווחים.") : "");
  }
  statusText.textContent = "";
  $("#manual").hidden = true;
};
form.onsubmit = (e) => {
  e.preventDefault();
  const { subject, body } = draft();
  statusText.textContent =
    t("Send the draft in your email app. If it doesn’t open, copy your inquiry below.", "שלחו את הטיוטה באפליקציית המייל. אם היא לא נפתחת, אפשר להעתיק את הפנייה כאן.");
  location.href = `mailto:${band.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};
$("#copy").onclick = async () => {
  if (!form.reportValidity()) return;
  const { subject, body } = draft();
  const content = `${t("To", "אל")}: ${band.email}\n${t("Subject", "נושא")}: ${subject}\n\n${body}`;
  try {
    await navigator.clipboard.writeText(content);
    statusText.textContent =
      t("Copied. Paste this into your email app and send it to ", "הפנייה הועתקה. הדביקו אותה במייל ושלחו לכתובת ") +
      band.email +
      ".";
  } catch {
    const fallback = $("#manual");
    fallback.value = content;
    fallback.hidden = false;
    fallback.select();
    statusText.textContent =
      t("Copy the selected text and paste it into your email app.", "העתיקו את הטקסט המסומן והדביקו אותו במייל.");
  }
};

// ---------- Start ----------
// The lists exist now, so the wheel can choose a track. It settles into place when it first comes into view.
select(0);
setTurn(-120);
new IntersectionObserver(([entry], observer) => {
  if (!entry.isIntersecting) return;
  observer.disconnect();
  if (turn === -120) setTurn(-current * step);
}, { threshold: .4 }).observe(wheel);
