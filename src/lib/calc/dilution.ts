/**
 * Dilution calculator — how much water to add to reduce ABV.
 *
 * Simple mode formula:
 *   Water = V × (C1 − C2) / C2
 *   Source: standard distilling textbooks (e.g. Whisky: Technology, Production
 *   and Marketing, 2nd ed., Inge Russell et al., Elsevier 2014, Chapter 14).
 *
 * Precise mode formula (OIML contraction-corrected):
 *   Uses OIML R 022 density tables to account for the volume contraction that
 *   occurs when ethanol and water are mixed. Because the mixture contracts,
 *   slightly more water must be added to achieve the target ABV.
 *
 *   V2        = V1 × C1 / C2                    (final contracted volume)
 *   W_mass    = V2 × ρ(C2) − V1 × ρ(C1)         (mass of water to add)
 *   W_volume  = W_mass / ρ_water                 (volume of water to measure)
 *
 *   Where ρ(x) is the density of the mixture at x% ABV from OIML R 022.
 *   Source: OIML R 022 International Alcoholometric Tables (2013), §4.
 */

import { densityAtAbv, DENSITY_WATER_20C } from '@/lib/density/oiml';

export interface DilutionInput {
  volume: number;    // litres (or any consistent unit)
  currentAbv: number; // % by volume, 0–100
  targetAbv: number;  // % by volume, must be < currentAbv
}

export interface DilutionResult {
  waterToAdd: number;  // same unit as input volume
  finalVolume: number; // same unit as input volume
}

export function diluteSimple(input: DilutionInput): DilutionResult {
  const { volume, currentAbv, targetAbv } = input;
  if (targetAbv >= currentAbv) {
    return { waterToAdd: 0, finalVolume: volume };
  }
  const waterToAdd = (volume * (currentAbv - targetAbv)) / targetAbv;
  const finalVolume = volume + waterToAdd;
  return { waterToAdd, finalVolume };
}

export function dilutePrecise(input: DilutionInput): DilutionResult {
  const { volume, currentAbv, targetAbv } = input;
  if (targetAbv >= currentAbv) {
    return { waterToAdd: 0, finalVolume: volume };
  }

  const rho1 = densityAtAbv(currentAbv); // density at current ABV (g/mL)
  const rho2 = densityAtAbv(targetAbv);  // density at target ABV (g/mL)

  // Final contracted volume (OIML definition: volume fraction preserved)
  const finalVolume = (volume * currentAbv) / targetAbv;

  // Mass of water to add = mass difference between final and initial mixtures
  const waterMass = finalVolume * rho2 - volume * rho1;

  // Convert mass of water to volume (ρ_water at 20°C per OIML R 022)
  const waterToAdd = waterMass / DENSITY_WATER_20C;

  return { waterToAdd, finalVolume };
}
