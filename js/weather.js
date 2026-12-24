// Ma'lumotni tayyorlash. DOM'ga bog'liq emas.
(function (root) {
  const CITIES = {
    Toshkent: [41.31, 69.28], "Farg'ona": [40.39, 71.78], Andijon: [40.78, 72.34], Namangan: [41.0, 71.67],
    Samarqand: [39.65, 66.96], Buxoro: [39.77, 64.42], Xiva: [41.38, 60.36], Urganch: [41.55, 60.63],
    Nukus: [42.46, 59.6], Navoiy: [40.1, 65.37], Qarshi: [38.86, 65.79], Termiz: [37.22, 67.28],
    Jizzax: [40.12, 67.84], Guliston: [40.49, 68.78], "Qo'qon": [40.53, 70.94],
  };
  const DAYS = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];

  // WMO ob-havo kodlari
  function describe(code) {
    if (code === 0) return ['☀️', 'Ochiq'];
    if (code <= 2) return ['🌤️', 'Biroz bulutli'];
    if (code === 3) return ['☁️', 'Bulutli'];
    if (code === 45 || code === 48) return ['🌫️', 'Tuman'];
    if (code >= 51 && code <= 57) return ['🌦️', "Mayda yomg'ir"];
    if (code >= 61 && code <= 67) return ['🌧️', "Yomg'ir"];
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return ['🌨️', 'Qor'];
    if (code >= 80 && code <= 82) return ['🌧️', 'Jala'];
    if (code >= 95) return ['⛈️', 'Momaqaldiroq'];
    return ['❔', "Noma'lum"];
  }

  // Farg'ona, Fargʻona, farg‘ona — hammasi bitta shahar
  const normalize = (name) => name.trim().toLowerCase().replace(/[ʻʼ‘’`]/g, "'");
  const findLocal = (name) => Object.keys(CITIES).find((c) => normalize(c) === normalize(name));

  const temp = (v) => { const r = Math.round(v) || 0; return (r > 0 ? '+' : r < 0 ? '−' : '') + Math.abs(r) + '°'; };

  // Sana YYYY-MM-DD; foydalanuvchining vaqt mintaqasi hafta kunini surib yubormasligi uchun UTC
  const dayName = (iso, i) => (i === 0 ? 'Bugun' : DAYS[new Date(iso + 'T00:00:00Z').getUTCDay()]);

  function daily(d) {
    return d.time.map((iso, i) => ({
      day: dayName(iso, i), icon: describe(d.weather_code[i])[0], text: describe(d.weather_code[i])[1],
      rain: d.precipitation_probability_max[i], range: `${temp(d.temperature_2m_min[i])} / ${temp(d.temperature_2m_max[i])}`,
    }));
  }

  const api = { CITIES, describe, findLocal, temp, daily };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Weather = api;
})(typeof self !== 'undefined' ? self : this);
