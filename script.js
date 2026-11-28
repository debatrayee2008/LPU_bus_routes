/* ==========================================================
   LPU BUS ROUTES: script.js

   What this page does:
   Type a stop (or pick one from the drop-down list) and it shows, for every bus line
   that stops there: the NEXT bus, the LAST bus, and all of today's times.

   Read this first:
   1. Times are "minutes after midnight". 9:30 AM = 9 x 60 + 30 = 570.
   2. A function is a named set of steps. You run it by writing its name, like showTime(570).
   3. Inside `backticks`, ${something} puts the value of "something" into the text.
   4. The page's buttons call these functions, for example onclick="chooseStop('Curo Mall')".

   Parts: 1 Data | 2 Helpers | 3 Bus times | 4 Show the buses | 5 The map | 6 Drop-down list and start-up
   ========================================================== */


/* ===== 1. DATA (edit this part) ===== */

const MAIN_GATE = "LPU Main Gate 1A";
const TO_LPU = "Towards LPU";
const FROM_LPU = "From LPU back to the city";

// makeTimes(480, 1080, 60) gives 480, 540, 600 ... 1080 (8:00 AM, 9:00 AM ... 6:00 PM)
function makeTimes(first, last, gap) {
  const list = [];
  for (let t = first; t <= last; t = t + gap) { list.push(t); }
  return list;
}

/* Each route has:
     stops    every stop, with the minutes after the FIRST stop that the bus gets there
     forward  start times of buses that visit the stops in order (towards LPU)
     back     start times of buses that visit them in reverse (from LPU)
   Replace the forward and back numbers with LPU's real timetable when you have it. */
const routes = [
  { name: "Amritsar → LPU", color: "#d6453d",
    info: "Tentative annual charge: ₹70,000 for both pickup points. Non-AC bus.",
    stops: [["Amritsar Railway Station", 0], ["Amritsar Bus Stand", 8], [MAIN_GATE, 105]],
    forward: [330, 360, 390], back: [930, 990, 1050] },
  { name: "Ludhiana (Agar Nagar) → LPU", color: "#8e44ad",
    info: "Ludhiana routes may run AC buses; other routes are Non-AC.",
    stops: [["Ludhiana Agar Nagar Chowk", 0], ["Phagwara Bus Stand", 60], [MAIN_GATE, 75]],
    forward: [360, 390, 420], back: [930, 990, 1050] },
  { name: "Ludhiana (Bus Stand) → LPU", color: "#c0539b",
    info: "Ludhiana routes may run AC buses; other routes are Non-AC.",
    stops: [["Ludhiana Bus Stand", 0], ["Phagwara Bus Stand", 55], [MAIN_GATE, 70]],
    forward: [375, 405, 435], back: [945, 1005, 1065] },
  { name: "Jalandhar City → LPU", color: "#2b6fd6",
    info: "Pickups from the Milap Chowk, DAV College, Maqsudan and Wadala Chowk groups. Non-AC bus.",
    stops: [["Milap Chowk", 0], ["DAV College", 10], ["Maqsudan", 20], ["Wadala Chowk", 30], [MAIN_GATE, 45]],
    forward: [420, 450, 480], back: [930, 990, 1050, 1110] },
  { name: "Urban Estate (Jalandhar) → LPU", color: "#2f9e5b",
    info: "Tentative annual charge: ₹30,000. Non-AC bus.",
    stops: [["Jalandhar Heights 2", 0], ["Jalandhar Heights 1", 4], ["Curo Mall", 8], ["Dhulhan Palace", 12], ["Power Station", 16], [MAIN_GATE, 35]],
    forward: [435, 465, 495], back: [930, 990, 1050] },
  { name: "Hoshiarpur → LPU", color: "#a07d00",
    info: "Non-AC bus. Mukerian pickups are also served from this side; ask the transport office.",
    stops: [["Hoshiarpur Bus Stand", 0], ["Prabhat Chowk", 6], ["I.T.I. College", 12], ["Hoshiarpur By Pass", 18], [MAIN_GATE, 60]],
    forward: [390, 420, 450], back: [945, 1005, 1065] },
  { name: "Kapurthala → LPU", color: "#5b6b7a",
    info: "Non-AC bus.",
    stops: [["Kapurthala Bus Stand", 0], ["Kapurthala By Pass", 8], ["Kapurthala Urban Estate", 14], [MAIN_GATE, 40]],
    forward: [420, 450, 480], back: [930, 990, 1050] },
  { name: "Freshers’ shuttle: Phagwara", color: "#e08a1e",
    info: "Reporting weeks only (based on LPU’s 2022 schedule). Check this year’s dates.",
    stops: [["Phagwara Railway Station", 0], ["Phagwara Bus Stand", 10], [MAIN_GATE, 25]],
    forward: makeTimes(480, 1080, 60) },
  { name: "Freshers’ shuttle: Jalandhar", color: "#17a2b8",
    info: "Reporting weeks only (based on LPU’s 2022 schedule). Check this year’s dates.",
    stops: [["Jalandhar City Railway Station", 0], ["Jalandhar Cantt Railway Station", 12], [MAIN_GATE, 40]],
    forward: makeTimes(480, 1080, 120) },
  { name: "Campus Hostel Shuttle", color: "#0f766e", label: "Hostel loop from Main Gate",
    info: "Hours from LPU’s 2022 schedule (9:30 AM to 4:30 PM). The interval is estimated.",
    stops: [[MAIN_GATE, 0], ["Baldev Raj Mittal Unipolis", 3], ["Girls Hostel 3 & 4", 7], ["Girls Hostel 5 & 6", 10], ["Apartments (boys)", 13],
            ["Boys Hostel 8 & 1", 16], ["Boys Hostel 7, 2, 3 & 4", 19], ["Boys Hostel 5 & 6", 22], ["Block 30 (Admissions)", 26], ["Girls Hostel 1 & 2", 30]],
    forward: makeTimes(570, 990, 30) }
];

// The stops to choose from, grouped by area. Every stop used in a route above should appear here once.
const areas = [
  { name: "Amritsar",   stops: ["Amritsar Railway Station", "Amritsar Bus Stand"] },
  { name: "Ludhiana",   stops: ["Ludhiana Agar Nagar Chowk", "Ludhiana Bus Stand"] },
  { name: "Phagwara",   stops: ["Phagwara Railway Station", "Phagwara Bus Stand"] },
  { name: "Jalandhar",  stops: ["Jalandhar City Railway Station", "Jalandhar Cantt Railway Station", "Milap Chowk", "DAV College", "Maqsudan", "Wadala Chowk",
                                "Jalandhar Heights 1", "Jalandhar Heights 2", "Curo Mall", "Dhulhan Palace", "Power Station"] },
  { name: "Hoshiarpur", stops: ["Hoshiarpur Bus Stand", "Prabhat Chowk", "I.T.I. College", "Hoshiarpur By Pass"] },
  { name: "Kapurthala", stops: ["Kapurthala Bus Stand", "Kapurthala By Pass", "Kapurthala Urban Estate"] },
  { name: "Inside LPU campus", stops: [MAIN_GATE, "Baldev Raj Mittal Unipolis", "Girls Hostel 1 & 2", "Girls Hostel 3 & 4", "Girls Hostel 5 & 6",
                                      "Boys Hostel 5 & 6", "Boys Hostel 7, 2, 3 & 4", "Boys Hostel 8 & 1", "Apartments (boys)", "Block 30 (Admissions)"] }
];

// A list of every stop name (used for searching and for the suggestions under the box).
const allStops = [];
for (const area of areas) {
  for (const stop of area.stops) { allStops.push(stop); }
}


/* ===== 2. HELPERS ===== */
let now = 0;               // the time we are checking (minutes after midnight)
const NONE = 99999;        // stands for "no more buses today"

function $(id) { return document.getElementById(id); }           // short name for a very common job
function two(n) { if (n < 10) return "0" + n; return "" + n; }   // 5 -> "05"
function colorDot(color) { return `<span class="dot" style="background:${color}"></span>`; }
function realTime() { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); }

function showTime(m) {                                           // 570 -> "9:30 AM"
  const hour = Math.floor(m / 60) % 24;
  let shown = hour % 12;
  if (shown === 0) shown = 12;
  let ampm = "AM";
  if (hour >= 12) ampm = "PM";
  return shown + ":" + two(m % 60) + " " + ampm;
}

function waitText(m) {                                           // 12 -> "12 min", 75 -> "1 h 15 min", 0 -> "Now"
  if (m <= 0) return "Now";
  if (m < 60) return m + " min";
  if (m % 60 === 0) return (m / 60) + " h";
  return Math.floor(m / 60) + " h " + (m % 60) + " min";
}

function stopPosition(route, stopName) {                         // 0 = first stop. -1 = the route doesn't stop there
  for (let i = 0; i < route.stops.length; i++) { if (route.stops[i][0] === stopName) return i; }
  return -1;
}

function directionText(route, direction) {
  if (direction === "back") return FROM_LPU;
  return route.label || TO_LPU;                                  // the campus shuttle has its own label
}

function chips(names) {                                          // a row of small buttons, one per stop
  let html = '<div class="chips">';
  for (const name of names) { html += `<button class="chip" onclick="chooseStop('${name}')">${name}</button>`; }
  return html + "</div>";
}


/* ===== 3. BUS TIMES =====
   A forward bus starting at time T reaches a stop at  T + the stop's minutes.
   A back bus starts at the LAST stop, so it reaches a stop at  T + (whole trip - the stop's minutes). */

// All the times buses pass one stop, going one way ("forward" or "back").
function getTimes(route, stopName, direction) {
  const position = stopPosition(route, stopName);
  const last = route.stops.length - 1;
  const startTimes = route[direction];                           // this is route.forward or route.back
  if (position === -1 || !startTimes) return [];                 // no stop here, or no buses that way
  if (direction === "forward" && position === last) return [];   // you can't catch a bus where its trip ends
  if (direction === "back" && position === 0) return [];

  const minutes = route.stops[position][1];
  const wholeTrip = route.stops[last][1];
  const times = [];
  for (const start of startTimes) {
    if (direction === "forward") times.push(start + minutes);
    else times.push(start + wholeTrip - minutes);
  }
  return times;
}

// Every bus you can catch at a stop: one entry per route and direction, soonest first.
function findBuses(stopName) {
  const buses = [];
  for (const route of routes) {
    for (const direction of ["forward", "back"]) {
      const all = getTimes(route, stopName, direction);
      if (all.length === 0) continue;                            // nothing to catch here, skip it
      let next = NONE;
      for (const time of all) { if (time >= now) { next = time; break; } }   // the first time not yet passed
      buses.push({ route: route, direction: direction, all: all, next: next, last: all[all.length - 1] });
    }
  }
  buses.sort(function (a, b) { return a.next - b.next; });       // smallest "next" first
  return buses;
}


/* ===== 4. SHOW THE BUSES ===== */

// The row of times: the next one is blue, ones that have gone are faded.
function timeChips(times) {
  let html = '<div class="times">';
  let nextDone = false;
  for (const time of times) {
    let cls = "t";
    if (time < now) cls = "t past";
    else if (!nextDone) { cls = "t next"; nextDone = true; }
    html += `<span class="${cls}">${showTime(time)}</span>`;
  }
  return html + "</div>";
}

// One card for one bus line at the stop.
function busCard(bus, isBest) {
  let cardClass = "bus";
  let tag = "";
  if (isBest) { cardClass = "bus best"; tag = '<span class="tag">Next bus</span><br>'; }

  let right = `<b class="small">None left today</b><span class="sub">First bus ${showTime(bus.all[0])}</span>`;
  if (bus.next !== NONE) right = `<b>${waitText(bus.next - now)}</b><span class="sub">${showTime(bus.next)}</span>`;

  return `<div class="${cardClass}">
    <div class="top">
      ${colorDot(bus.route.color)}
      <div>${tag}<strong>${bus.route.name}</strong><div class="sub">${directionText(bus.route, bus.direction)}</div></div>
      <div class="eta">${right}</div>
    </div>
    <div class="foot">
      <div>Last bus: <strong>${showTime(bus.last)}</strong></div>
      <details><summary>See all times</summary>${timeChips(bus.all)}</details>
    </div>
    <div class="sub">${bus.route.info}</div>
  </div>`;
}

// Which stops match what was typed? An exact match wins; otherwise any stop containing the text.
function matchingStops(typed) {
  const exact = [];
  const partial = [];
  for (const name of allStops) {
    if (name.toLowerCase() === typed) exact.push(name);
    else if (name.toLowerCase().includes(typed)) partial.push(name);
  }
  if (exact.length > 0) return exact;
  return partial;
}

// Runs when the person types, presses "Show buses", or picks a stop.
function showBuses() {
  const original = $("where").value.trim();
  const typed = original.toLowerCase();
  const box = $("result");
  $("stop-select").value = "";                                   // reset the drop-down (it is set again below if one stop matches)

  if (typed === "") {                                            // 1) empty box
    box.innerHTML = '<p class="empty">Type a stop above, or choose one from the list below.</p>';
    showOnMap("");                                               // show LPU on the map
    return;
  }
  const matches = matchingStops(typed);
  if (matches.length === 0) {                                    // 2) nothing matches
    const safe = original.replace(/</g, "&lt;");                 // never put a raw "<" on the page
    box.innerHTML = `<p class="empty">No stop matches “${safe}”. Choose one from the list below.</p>`;
    return;
  }
  if (matches.length > 1) {                                      // 3) several matches: let the person pick
    box.innerHTML = '<p class="sub" style="margin-top:12px">Did you mean:</p>' + chips(matches.slice(0, 8));
    return;
  }

  $("stop-select").value = matches[0];                           // show the stop in the drop-down
  showOnMap(matches[0]);                                         // 4) exactly one match: show it on the map...
  const buses = findBuses(matches[0]);                           //    ...and show its buses
  let html = `<p class="sub" style="margin-top:12px"><strong>${matches[0]}</strong> · ${buses.length} bus line(s) · as of ${showTime(now)}</p>`;
  for (let i = 0; i < buses.length; i++) {
    html += busCard(buses[i], i === 0 && buses[i].next !== NONE);   // the first card is the soonest bus
  }
  box.innerHTML = html;
}


/* ===== 5. THE MAP (Google Maps in an iframe) ===== */
let shownOnMap = null;     // what the map is showing now, so we don't reload it for no reason

// Which area is a stop in? For example "Jalandhar". Returns "" if it isn't found.
function areaOf(stopName) {
  for (const area of areas) {
    if (area.stops.includes(stopName)) return area.name;
  }
  return "";
}

// Show a stop on the map. Give "" to show LPU itself.
function showOnMap(stopName) {
  let place = "Lovely Professional University, Phagwara, Punjab, India";
  let label = "Lovely Professional University";
  if (stopName !== "") {
    label = stopName;
    if (areaOf(stopName) === "Inside LPU campus") place = stopName + ", " + place;        // a campus stop
    else place = stopName + ", " + areaOf(stopName) + ", Punjab, India";                  // a city stop
  }
  if (place === shownOnMap) return;                                                       // already showing it
  shownOnMap = place;
  // encodeURIComponent turns spaces and symbols into a form that is safe inside a web address.
  $("map").src = "https://www.google.com/maps?q=" + encodeURIComponent(place) + "&output=embed";
  $("map-link").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(place);
  $("map-caption").innerHTML = "Showing: <strong>" + label + "</strong>";
}


/* ===== 6. DROP-DOWN LIST AND START-UP ===== */

// A stop was picked from the list: put it in the box, show its buses, and scroll up to them.
function chooseStop(stopName) {
  $("where").value = stopName;
  showBuses();
  $("finder").scrollIntoView({ behavior: "smooth", block: "start" });
}

// A stop was chosen from the drop-down.
function chooseFromSelect() {
  const stopName = $("stop-select").value;
  if (stopName === "") return;                                   // the "Choose a stop..." line was picked
  chooseStop(stopName);
}

// The "Now: 3:42 PM" label in the banner.
function updateClock() {
  now = realTime();
  $("clock").innerHTML = "Now: " + showTime(now);
}

// Every minute, refresh the countdown. (Skip it while someone has "See all times" open, so it doesn't snap shut.)
setInterval(function () {
  updateClock();
  if (!document.querySelector("details[open]")) showBuses();
}, 60000);

// START-UP: runs once when the page opens.
// The drop-down: one group (optgroup) per area, one option per stop.
let selectHtml = '<option value="">Choose a stop...</option>';
for (const area of areas) {
  selectHtml += `<optgroup label="${area.name}">`;
  for (const stop of area.stops) { selectHtml += `<option value="${stop}">${stop}</option>`; }
  selectHtml += "</optgroup>";
}
$("stop-select").innerHTML = selectHtml;

let options = "";
for (const name of allStops) { options += `<option value="${name}"></option>`; }
$("stop-names").innerHTML = options;                             // suggestions under the box

updateClock();
showBuses();

