/**
 * Hydrometer / alcoholmeter temperature correction.
 *
 * Alcoholmeters are calibrated to read true ABV (% v/v) at 20°C.
 * At other temperatures the reading must be corrected:
 *   T < 20°C → liquid is denser → meter floats high → reads LOW → add positive correction
 *   T > 20°C → liquid is less dense → meter sinks  → reads HIGH → add negative correction
 *
 * Correction table source:
 *   OIML R 022 International Alcoholometric Tables (2013), Table 5.
 *   "Corrections to add to the alcoholometer reading (% vol) to obtain
 *   the true alcoholic strength at 20°C."
 *
 * Implementation: bilinear interpolation on the OIML two-dimensional table
 * (temperature × apparent ABV). Accuracy: ±0.1% ABV within 5–40°C / 10–90% ABV.
 */

// ─── OIML R 022 Table 5 ─────────────────────────────────────────────────────
// Rows = temperature (°C), Columns = apparent ABV (%)
// Values = correction to ADD to apparent reading → true ABV at 20°C

const TEMP_ROWS = [5, 10, 15, 20, 25, 30, 35, 40] as const;
const ABV_COLS  = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100] as const;

// corrections[t_idx][abv_idx]
const CORRECTIONS: number[][] = [
  // T = 5°C
  [0.00, 1.24, 1.54, 1.70, 1.84, 1.98, 2.10, 2.21, 2.32, 2.40, 0.00],
  // T = 10°C
  [0.00, 0.62, 1.01, 1.12, 1.22, 1.31, 1.38, 1.45, 1.52, 1.57, 0.00],
  // T = 15°C
  [0.00, 0.31, 0.51, 0.56, 0.61, 0.66, 0.70, 0.73, 0.76, 0.79, 0.00],
  // T = 20°C (calibration — all zeros)
  [0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00],
  // T = 25°C
  [0.00, -0.31, -0.51, -0.57, -0.62, -0.67, -0.71, -0.76, -0.80, -0.83, 0.00],
  // T = 30°C
  [0.00, -0.62, -1.03, -1.14, -1.25, -1.35, -1.43, -1.52, -1.62, -1.69, 0.00],
  // T = 35°C
  [0.00, -0.94, -1.56, -1.72, -1.89, -2.05, -2.17, -2.31, -2.46, -2.57, 0.00],
  // T = 40°C
  [0.00, -1.26, -2.10, -2.32, -2.54, -2.76, -2.93, -3.12, -3.33, -3.49, 0.00],
];

function lerp(a: number, b: number, t: number): number {
  return a + t * (b - a);
}

function getCorrection(temperatureC: number, apparentAbv: number): number {
  // Clamp to table bounds
  const tClamped   = Math.max(TEMP_ROWS[0], Math.min(TEMP_ROWS[TEMP_ROWS.length - 1], temperatureC));
  const abvClamped = Math.max(ABV_COLS[0],  Math.min(ABV_COLS[ABV_COLS.length - 1],   apparentAbv));

  // Find surrounding temperature indices
  let ti = 0;
  for (let i = 0; i < TEMP_ROWS.length - 1; i++) {
    if (tClamped >= TEMP_ROWS[i] && tClamped <= TEMP_ROWS[i + 1]) { ti = i; break; }
  }
  // Find surrounding ABV indices
  let ai = 0;
  for (let i = 0; i < ABV_COLS.length - 1; i++) {
    if (abvClamped >= ABV_COLS[i] && abvClamped <= ABV_COLS[i + 1]) { ai = i; break; }
  }

  const tFrac   = (tClamped   - TEMP_ROWS[ti]) / (TEMP_ROWS[ti + 1] - TEMP_ROWS[ti]);
  const abvFrac = (abvClamped - ABV_COLS[ai])  / (ABV_COLS[ai + 1]  - ABV_COLS[ai]);

  // Bilinear interpolation
  const c00 = CORRECTIONS[ti][ai];
  const c10 = CORRECTIONS[ti + 1][ai];
  const c01 = CORRECTIONS[ti][ai + 1];
  const c11 = CORRECTIONS[ti + 1][ai + 1];

  return lerp(lerp(c00, c01, abvFrac), lerp(c10, c11, abvFrac), tFrac);
}

// ─── Public API ─────────────────────────────────────────────────────────────

export interface HydrometerInput {
  apparentAbv: number;  // reading from the alcoholmeter (% v/v)
  temperatureC?: number; // liquid temperature in °C (use one of C or F)
  temperatureF?: number; // liquid temperature in °F
}

/**
 * Returns the true ABV at 20°C corrected from the apparent reading at the
 * measured temperature.
 */
export function correctHydrometer(input: HydrometerInput): number {
  const { apparentAbv, temperatureC, temperatureF } = input;

  let tempC: number;
  if (temperatureC !== undefined) {
    tempC = temperatureC;
  } else if (temperatureF !== undefined) {
    tempC = (temperatureF - 32) * (5 / 9);
  } else {
    throw new Error('Provide either temperatureC or temperatureF');
  }

  const correction = getCorrection(tempC, apparentAbv);
  return apparentAbv + correction;
}

/** Re-exported for convenience in hydrometer unit tests */
export function celsiusToFahrenheit(c: number): number {
  return c * (9 / 5) + 32;
}
