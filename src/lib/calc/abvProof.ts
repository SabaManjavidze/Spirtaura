/**
 * ABV ↔ US Proof conversion.
 * Source: US Code of Federal Regulations, Title 27, §30.11 (TTB).
 * "Proof" means twice the percentage of ethanol by volume at 60°F (US definition).
 * US Proof = ABV × 2  (exact, by definition)
 */

export function abvToProof(abv: number): number {
  return abv * 2;
}

export function proofToAbv(proof: number): number {
  return proof / 2;
}
