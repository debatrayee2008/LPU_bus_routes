// Times are "hours:minutes" in 24-hour time ("15:30" = 3:30 PM).
const GATE = "LPU Main Gate 1A";

// Each route has:
//   city:    used to find the stop on the map
//   stops:   every stop and the minutes after the bus leaves its FIRST stop
//   toLpu:   times the bus leaves its first stop (going to LPU)
//   fromLpu: times the bus leaves LPU (going back to the city)
const routes = [
  {
    name: "Amritsar",
    city: "Amritsar",
    stops: { "Amritsar Railway Station": 0, "Amritsar Bus Stand": 8, "LPU Main Gate 1A": 105 },
    toLpu: "5:30 6:00 6:30".split(" "),
    fromLpu: "15:30 16:30 17:30".split(" "),
  },
  {
    name: "Ludhiana (Agar Nagar)",
    city: "Ludhiana",
    stops: { "Ludhiana Agar Nagar Chowk": 0, "Phagwara Bus Stand": 60, "LPU Main Gate 1A": 75 },
    toLpu: "6:00 6:30 7:00".split(" "),
    fromLpu: "15:30 16:30 17:30".split(" "),
  },
  {
    name: "Ludhiana (Bus Stand)",
    city: "Ludhiana",
    stops: { "Ludhiana Bus Stand": 0, "Phagwara Bus Stand": 55, "LPU Main Gate 1A": 70 },
    toLpu: "6:15 6:45 7:15".split(" "),
    fromLpu: "15:45 16:45 17:45".split(" "),
  },
  {
    name: "Jalandhar City",
    city: "Jalandhar",
    stops: { "Milap Chowk": 0, "DAV College": 10, Maqsudan: 20, "Wadala Chowk": 30, "LPU Main Gate 1A": 45 },
    toLpu: "7:00 7:30 8:00".split(" "),
    fromLpu: "15:30 16:30 17:30 18:30".split(" "),
  },
  {
    name: "Urban Estate (Jalandhar)",
    city: "Jalandhar",
    stops: {
      "Jalandhar Heights 2": 0,
      "Jalandhar Heights 1": 4,
      "Curo Mall": 8,
      "Dhulhan Palace": 12,
      "Power Station": 16,
      "LPU Main Gate 1A": 35,
    },
    toLpu: "7:15 7:45 8:15".split(" "),
    fromLpu: "15:30 16:30 17:30".split(" "),
  },
  {
    name: "Hoshiarpur",
    city: "Hoshiarpur",
    stops: {
      "Hoshiarpur Bus Stand": 0,
      "Prabhat Chowk": 6,
      "I.T.I. College": 12,
      "Hoshiarpur By Pass": 18,
      "LPU Main Gate 1A": 60,
    },
    toLpu: "6:30 7:00 7:30".split(" "),
    fromLpu: "15:45 16:45 17:45".split(" "),
  },
  {
    name: "Kapurthala",
    city: "Kapurthala",
    stops: { "Kapurthala Bus Stand": 0, "Kapurthala By Pass": 8, "Kapurthala Urban Estate": 14, "LPU Main Gate 1A": 40 },
    toLpu: "7:00 7:30 8:00".split(" "),
    fromLpu: "15:30 16:30 17:30".split(" "),
  },
];

// The three things on the page we need to change
const stopMenu = document.getElementById("stop");
const results = document.getElementById("results");
const map = document.getElementById("map");

// A list of every stop, without repeats, in route order (matching the first file)
const allStops = [...new Set(routes.flatMap((route) => Object.keys(route.stops)))];

// "6:30" gives 390 (minutes since midnight)
function toMinutes(time) {
  const [hours, minutes] = time.split(":");
  return Number(hours) * 60 + Number(minutes);
}

// 930 gives "3:30 PM"
function toClock(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = String(minutes % 60).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  return `${hours % 12 || 12}:${mins} ${ampm}`;
}

// Every bus that stops at this stop, soonest first
function findBuses(stop, now) {
  const buses = [];

  for (const route of routes) {
    const delay = route.stops[stop];
    if (delay === undefined) continue; // this route doesn't stop here

    // Going TO LPU. (LPU is the last stop, so nothing leaves the gate towards LPU.)
    if (stop !== GATE) buses.push({ toLpu: true, route, starts: route.toLpu, delay });

    // Coming BACK from LPU. The stops are in reverse order on the way back,
    // so the delay is the whole trip time minus the delay going to LPU.
    buses.push({ toLpu: false, route, starts: route.fromLpu, delay: route.stops[GATE] - delay });
  }

  for (const bus of buses) {
    bus.times = bus.starts.map((time) => toMinutes(time) + bus.delay);
    bus.next = bus.times.find((time) => time >= now); // undefined if no bus is left today
  }
  return buses.sort((a, b) => (a.next ?? 9999) - (b.next ?? 9999));
}

// Runs every time a stop is picked from the drop-down
function showBuses() {
  const stop = stopMenu.value;
  const date = new Date();
  const now = date.getHours() * 60 + date.getMinutes();

  if (!stop) {
    results.innerHTML = '<p class="hint">Pick a stop to see the next bus and the last bus.</p>';
    map.src = "https://www.google.com/maps?q=Lovely+Professional+University+Phagwara&output=embed";
    return;
  }

  const buses = findBuses(stop, now);

  // Move the map to the stop. The route's city helps Google find the right place.
  const place = stop === GATE ? "Lovely Professional University Phagwara" : `${stop}, ${buses[0].route.city}, Punjab, India`;
  map.src = "https://www.google.com/maps?q=" + encodeURIComponent(place) + "&output=embed";

  // One card for each bus
  const cards = buses.map((bus) => {
    const direction = bus.toLpu ? "to-lpu" : "from-lpu";
    const label = bus.toLpu ? "Towards LPU" : "From LPU to the city";
    const nextText =
      bus.next === undefined ? "No more buses today" : `Next bus: <span class="next">${toClock(bus.next)}</span>`;

    return `
      <div class="box ${direction}">
        <strong>${bus.route.name}</strong> <small>${label}</small><br />
        ${nextText} · Last bus: ${toClock(bus.times.at(-1))}
      </div>`;
  });

  results.innerHTML = `<h3>${stop}</h3>` + cards.join("");
}

// Fill the drop-down with all the stops, then wait for the student to pick one
stopMenu.innerHTML += allStops.map((stop) => `<option>${stop}</option>`).join("");
stopMenu.addEventListener("change", showBuses);
