const test = require('node:test');
const assert = require('node:assert/strict');
const W = require('../js/weather');

test('WMO kodlari', () => {
  assert.equal(W.describe(0)[1], 'Ochiq');
  assert.equal(W.describe(63)[1], "Yomg'ir");
  assert.equal(W.describe(86)[1], 'Qor');
  assert.equal(W.describe(99)[1], 'Momaqaldiroq');
  assert.equal(W.describe(20)[1], "Noma'lum");
});
test("shahar nomi turli apostrof bilan topiladi", () => {
  for (const n of ["farg'ona", 'Fargʻona', ' FARG‘ONA ']) assert.equal(W.findLocal(n), "Farg'ona");
  assert.equal(W.findLocal('Parij'), undefined);
});
test('harorat', () => {
  assert.equal(W.temp(4.6), '+5°');
  assert.equal(W.temp(-3.2), '−3°');
  assert.equal(W.temp(-0.2), '0°');
});
test('kunlik prognoz', () => {
  const d = W.daily({ time: ['2026-12-24', '2026-12-25'], weather_code: [3, 71], temperature_2m_min: [-2, 0], temperature_2m_max: [5, 3], precipitation_probability_max: [10, 80] });
  assert.equal(d[0].day, 'Bugun');
  assert.equal(d[1].day, 'Juma');
  assert.equal(d[0].range, '−2° / +5°');
});
