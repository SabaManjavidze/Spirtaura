import { abvToProof, proofToAbv } from '../abvProof';

describe('abvToProof', () => {
  // US Proof = ABV × 2, exactly by TTB definition (27 CFR §30.11)
  test('0% ABV = 0 proof', () => {
    expect(abvToProof(0)).toBe(0);
  });
  test('40% ABV = 80 proof (typical whisky)', () => {
    expect(abvToProof(40)).toBe(80);
  });
  test('50% ABV = 100 proof', () => {
    expect(abvToProof(50)).toBe(100);
  });
  test('100% ABV = 200 proof', () => {
    expect(abvToProof(100)).toBe(200);
  });
  test('57.15% ABV = 114.3 proof', () => {
    expect(abvToProof(57.15)).toBeCloseTo(114.3, 5);
  });
});

describe('proofToAbv', () => {
  test('0 proof = 0% ABV', () => {
    expect(proofToAbv(0)).toBe(0);
  });
  test('80 proof = 40% ABV', () => {
    expect(proofToAbv(80)).toBe(40);
  });
  test('100 proof = 50% ABV', () => {
    expect(proofToAbv(100)).toBe(50);
  });
  test('200 proof = 100% ABV', () => {
    expect(proofToAbv(200)).toBe(100);
  });
});

describe('round-trip', () => {
  test('ABV → proof → ABV returns original', () => {
    expect(proofToAbv(abvToProof(43.5))).toBeCloseTo(43.5, 10);
  });
});
