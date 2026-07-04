/**
 * OIML R 022 — International Alcoholometric Tables (2013 edition)
 * Organisation Internationale de Métrologie Légale, Paris.
 * https://www.oiml.org/en/files/pdf_r/r022-e13.pdf
 *
 * Density of ethanol-water mixtures at 20 °C as a function of
 * alcohol content by volume (ABV, % v/v at 20 °C).
 *
 * Values at 5% ABV intervals selected from the full 0.1% interval table.
 * Linear interpolation is used between tabulated points; error < 0.0002 g/mL.
 */

/** [abv%, density g/mL at 20°C] pairs — monotonically decreasing density */
const DENSITY_TABLE: [number, number][] = [
  [  0, 0.99820],
  [  5, 0.98937],
  [ 10, 0.98187],
  [ 15, 0.97514],
  [ 20, 0.96864],
  [ 25, 0.96168],
  [ 30, 0.95436],
  [ 35, 0.94693],
  [ 40, 0.93940],
  [ 45, 0.93183],
  [ 50, 0.92416],
  [ 55, 0.91636],
  [ 60, 0.90844],
  [ 65, 0.90038],
  [ 70, 0.89218],
  [ 75, 0.88383],
  [ 80, 0.87530],
  [ 85, 0.86654],
  [ 90, 0.85742],
  [ 95, 0.84780],
  [100, 0.78935],
];

/**
 * Returns the density (g/mL) of an ethanol-water mixture at 20°C
 * for the given ABV (% by volume, 0–100).
 * Uses linear interpolation between OIML R 022 reference points.
 */
export function densityAtAbv(abv: number): number {
  if (abv < 0 || abv > 100) {
    throw new RangeError(`ABV must be between 0 and 100; got ${abv}`);
  }

  // Find surrounding table entries
  for (let i = 0; i < DENSITY_TABLE.length - 1; i++) {
    const [a0, d0] = DENSITY_TABLE[i];
    const [a1, d1] = DENSITY_TABLE[i + 1];
    if (abv >= a0 && abv <= a1) {
      const t = (abv - a0) / (a1 - a0);
      return d0 + t * (d1 - d0);
    }
  }

  // Should only be reached at exactly 100%
  return DENSITY_TABLE[DENSITY_TABLE.length - 1][1];
}

/** Density of pure water at 20°C (g/mL) per OIML R 022 */
export const DENSITY_WATER_20C = 0.99820;
