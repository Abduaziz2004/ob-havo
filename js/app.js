const $ = (id) => document.getElementById(id);
$('cities').append(...Object.keys(Weather.CITIES).map((c) => new Option(c, c)));
let request = 0;

async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function locate(name) {
  const local = Weather.findLocal(name);
  if (local) return { name: local, lat: Weather.CITIES[local][0], lon: Weather.CITIES[local][1] };
  const { results } = await getJSON(`https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(name)}`);
  if (!results) return null;
  const [r] = results;
  return { name: [r.name, r.country].filter(Boolean).join(', '), lat: r.latitude, lon: r.longitude };
}

function forecastURL({ lat, lon }) {
  return 'https://api.open-meteo.com/v1/forecast?' + new URLSearchParams({
    latitude: lat, longitude: lon, timezone: 'auto', wind_speed_unit: 'ms',
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
  });
}

function dayRow(d) {
  const li = document.createElement('li');
  for (const text of [d.day, d.icon, d.rain == null ? '' : `💧 ${d.rain}%`, d.range]) {
    li.append(Object.assign(document.createElement('span'), { textContent: text }));
  }
  li.children[1].title = d.text;
  return li;
}

async function show(name) {
  const id = ++request; // sekin kelgan eski javob yangisini bosib ketmasin
  $('status').textContent = 'Yuklanmoqda…';
  try {
    const place = await locate(name);
    if (id !== request) return;
    if (!place) { $('status').textContent = `"${name}" topilmadi. Nomini tekshirib ko'ring.`; return; }
    const data = await getJSON(forecastURL(place));
    if (id !== request) return;
    const c = data.current;
    const [icon, text] = Weather.describe(c.weather_code);
    $('place').textContent = place.name;
    $('icon').textContent = icon;
    $('temp').textContent = Weather.temp(c.temperature_2m);
    $('desc').textContent = text;
    $('feels').textContent = Weather.temp(c.apparent_temperature);
    $('humidity').textContent = `${c.relative_humidity_2m}%`;
    $('wind').textContent = `${c.wind_speed_10m} m/s`;
    $('days').replaceChildren(...Weather.daily(data.daily).map(dayRow));
    $('now').hidden = false;
    $('status').textContent = '';
    try { localStorage.setItem('ob-havo-shahar', name); } catch { /* xotira yopiq */ }
  } catch {
    if (id === request) $('status').textContent = "Ob-havoni yuklab bo'lmadi. Internetni tekshirib, qayta urinib ko'ring.";
  }
}

$('form').addEventListener('submit', (e) => { e.preventDefault(); show($('city').value.trim()); });
try { $('city').value = localStorage.getItem('ob-havo-shahar') || $('city').value; } catch { /* xotira yopiq */ }
show($('city').value);
