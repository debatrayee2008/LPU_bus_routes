
const MAIN_GATE = "LPU Main Gate 1A";
const TO_LPU = "Towards LPU";
const FROM_LPU = "From LPU back to the city";


function makeTimes(first, last, gap) {
  const list = [];
  for (let t = first; t <= last; t = t + gap) { list.push(t); }
  return list;
}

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


const allStops = [];
for (const area of areas) {
  for (const stop of area.stops) { allStops.push(stop); }
}


let now = 0;
const NONE = 99999;

function $(id) { return document.getElementById(id); }           
function two(n) { if (n < 10) return "0" + n; return "" + n; } 
function colorDot(color) { return `<span class="dot" style="background:${color}"></span>`; }
function realTime() { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); }

function showTime(m) {                                           
  const hour = Math.floor(m / 60) % 24;
  let shown = hour % 12;
  if (shown === 0) shown = 12;
  let ampm = "AM";
  if (hour >= 12) ampm = "PM";
  return shown + ":" + two(m % 60) + " " + ampm;
}

function waitText(m) {                                           
  if (m <= 0) return "Now";
  if (m < 60) return m + " min";
  if (m % 60 === 0) return (m / 60) + " h";
  return Math.floor(m / 60) + " h " + (m % 60) + " min";
}

function stopPosition(route, stopName) {                         
  for (let i = 0; i < route.stops.length; i++) { if (route.stops[i][0] === stopName) return i; }
  return -1;
}

function directionText(route, direction) {
  if (direction === "back") return FROM_LPU;
  return route.label || TO_LPU;                                  
}

function chips(names) {                                          
  let html = '<div class="chips">';
  for (const name of names) { html += `<button class="chip" onclick="chooseStop('${name}')">${name}</button>`; }
  return html + "</div>";
}


function getTimes(route, stopName, direction) {
  const position = stopPosition(route, stopName);
  const last = route.stops.length - 1;
  const startTimes = route[direction];                           
  if (position === -1 || !startTimes) return [];                 
  if (direction === "forward" && position === last) return [];   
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


function findBuses(stopName) {
  const buses = [];
  for (const route of routes) {
    for (const direction of ["forward", "back"]) {
      const all = getTimes(route, stopName, direction);
      if (all.length === 0) continue;                            
      let next = NONE;
      for (const time of all) { if (time >= now) { next = time; break; } }   
      buses.push({ route: route, direction: direction, all: all, next: next, last: all[all.length - 1] });
    }
  }
  buses.sort(function (a, b) { return a.next - b.next; });       
  return buses;
}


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


function showBuses() {
  const original = $("where").value.trim();
  const typed = original.toLowerCase();
  const box = $("result");
  $("stop-select").value = "";                                   

  if (typed === "") {                                            
    box.innerHTML = '<p class="empty">Type a stop above, or choose one from the list below.</p>';
    showOnMap("");                                               
    return;
  }
  const matches = matchingStops(typed);
  if (matches.length === 0) {                                    
    const safe = original.replace(/</g, "&lt;");                 
    box.innerHTML = `<p class="empty">No stop matches “${safe}”. Choose one from the list below.</p>`;
    return;
  }
  if (matches.length > 1) {                                      
    box.innerHTML = '<p class="sub" style="margin-top:12px">Did you mean:</p>' + chips(matches.slice(0, 8));
    return;
  }

  $("stop-select").value = matches[0];                           
  showOnMap(matches[0]);                                         
  const buses = findBuses(matches[0]);                           
  let html = `<p class="sub" style="margin-top:12px"><strong>${matches[0]}</strong> · ${buses.length} bus line(s) · as of ${showTime(now)}</p>`;
  for (let i = 0; i < buses.length; i++) {
    html += busCard(buses[i], i === 0 && buses[i].next !== NONE);   
  }
  box.innerHTML = html;
}



let shownOnMap = null;     


function areaOf(stopName) {
  for (const area of areas) {
    if (area.stops.includes(stopName)) return area.name;
  }
  return "";
}


function showOnMap(stopName) {
  let place = "Lovely Professional University, Phagwara, Punjab, India";
  let label = "Lovely Professional University";
  if (stopName !== "") {
    label = stopName;
    if (areaOf(stopName) === "Inside LPU campus") place = stopName + ", " + place;        
    else place = stopName + ", " + areaOf(stopName) + ", Punjab, India";                  
  }
  if (place === shownOnMap) return;                                                       
  shownOnMap = place;

  $("map").src = "https://www.google.com/maps?q=" + encodeURIComponent(place) + "&output=embed";
  $("map-link").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(place);
  $("map-caption").innerHTML = "Showing: <strong>" + label + "</strong>";
}



function chooseStop(stopName) {
  $("where").value = stopName;
  showBuses();
  $("finder").scrollIntoView({ behavior: "smooth", block: "start" });
}


function chooseFromSelect() {
  const stopName = $("stop-select").value;
  if (stopName === "") return;                                   
  chooseStop(stopName);
}


function updateClock() {
  now = realTime();
  $("clock").innerHTML = "Now: " + showTime(now);
}


setInterval(function () {
  updateClock();
  if (!document.querySelector("details[open]")) showBuses();
}, 60000);


let selectHtml = '<option value="">Choose a stop...</option>';
for (const area of areas) {
  selectHtml += `<optgroup label="${area.name}">`;
  for (const stop of area.stops) { selectHtml += `<option value="${stop}">${stop}</option>`; }
  selectHtml += "</optgroup>";
}
$("stop-select").innerHTML = selectHtml;

let options = "";
for (const name of allStops) { options += `<option value="${name}"></option>`; }
$("stop-names").innerHTML = options;                             

updateClock();
showBuses();

