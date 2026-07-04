import { correctHydrometer, celsiusToFahrenheit as cF } from '../hydrometer';

// Reference: OIML R 022 International Alcoholometric Tables (2013), Table 5
// Correction values (% ABV) to be added to apparent reading for true ABV at 20°C.
// At T < 20°C: liquid is denser → alcoholmeter floats higher → reads low → add positive correction
// At T > 20°C: liquid is less dense → alcoholmeter sinks → reads high → add negative correction

describe('correctHydrometer — Celsius input', () => {
  test('at exactly 20°C: no correction needed', () => {
    expect(correctHydrometer({ apparentAbv: 40, temperatureC: 20 })).toBeCloseTo(40, 4);
    expect(correctHydrometer({ apparentAbv: 60, temperatureC: 20 })).toBeCloseTo(60, 4);
  });

  test('at 30°C, 40% apparent: true ABV < 40% (over-reads above calibration temp)', () => {
    const result = correctHydrometer({ apparentAbv: 40, temperatureC: 30 });
    // OIML R 022 Table 5: correction at 30°C / 40% ≈ −1.25
    expect(result).toBeLessThan(40);
    expect(result).toBeCloseTo(38.75, 0); // within 0.5%
  });

  test('at 10°C, 40% apparent: true ABV > 40% (under-reads below calibration temp)', () => {
    const result = correctHydrometer({ apparentAbv: 40, temperatureC: 10 });
    // OIML R 022 Table 5: correction at 10°C / 40% ≈ +1.22
    expect(result).toBeGreaterThan(40);
    expect(result).toBeCloseTo(41.22, 0); // within 0.5%
  });

  test('correction magnitude increases with distance from 20°C', () => {
    const at15 = correctHydrometer({ apparentAbv: 50, temperatureC: 15 });
    const at10 = correctHydrometer({ apparentAbv: 50, temperatureC: 10 });
    const at5  = correctHydrometer({ apparentAbv: 50, temperatureC: 5 });
    // Further below 20°C → larger positive correction → higher true ABV
    expect(at10 - 50).toBeGreaterThan(at15 - 50);
    expect(at5  - 50).toBeGreaterThan(at10 - 50);
  });

  test('correction at 25°C is roughly equal and opposite to 15°C', () => {
    const abv = 50;
    const correction15 = correctHydrometer({ apparentAbv: abv, temperatureC: 15 }) - abv;
    const correction25 = correctHydrometer({ apparentAbv: abv, temperatureC: 25 }) - abv;
    // Near-symmetric around 20°C (not exact due to non-linearity)
    expect(correction15).toBeGreaterThan(0);
    expect(correction25).toBeLessThan(0);
    expect(Math.abs(correction15 + correction25)).toBeLessThan(0.2);
  });

  test('higher ABV → slightly larger correction magnitude', () => {
    const corr40 = Math.abs(correctHydrometer({ apparentAbv: 40, temperatureC: 30 }) - 40);
    const corr70 = Math.abs(correctHydrometer({ apparentAbv: 70, temperatureC: 30 }) - 70);
    expect(corr70).toBeGreaterThan(corr40);
  });
});

describe('correctHydrometer — Fahrenheit input', () => {
  test('68°F (=20°C): no correction', () => {
    expect(correctHydrometer({ apparentAbv: 40, temperatureF: 68 })).toBeCloseTo(40, 4);
  });

  test('86°F (=30°C): same result as 30°C Celsius input', () => {
    const fromC = correctHydrometer({ apparentAbv: 40, temperatureC: 30 });
    const fromF = correctHydrometer({ apparentAbv: 40, temperatureF: 86 });
    expect(fromF).toBeCloseTo(fromC, 6);
  });
});

// Small helper exported from hydrometer.ts for Fahrenheit conversion
describe('celsiusToFahrenheit (re-exported from hydrometer)', () => {
  test('20°C = 68°F', () => expect(cF(20)).toBe(68));
});
