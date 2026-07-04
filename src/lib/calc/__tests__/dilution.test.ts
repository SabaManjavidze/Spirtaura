import { diluteSimple, dilutePrecise, type DilutionInput } from '../dilution';

// ─── Simple formula: Water = V × (C1 − C2) / C2 ────────────────────────────

describe('diluteSimple', () => {
  test('1 L @ 60% → 40%: add 0.5 L, final 1.5 L', () => {
    const r = diluteSimple({ volume: 1, currentAbv: 60, targetAbv: 40 });
    expect(r.waterToAdd).toBeCloseTo(0.5, 6);
    expect(r.finalVolume).toBeCloseTo(1.5, 6);
  });

  test('1 L @ 50% → 25%: add 1 L, final 2 L', () => {
    const r = diluteSimple({ volume: 1, currentAbv: 50, targetAbv: 25 });
    expect(r.waterToAdd).toBeCloseTo(1.0, 6);
    expect(r.finalVolume).toBeCloseTo(2.0, 6);
  });

  test('10 L @ 96% → 40%: reference case', () => {
    // Water = 10 × (96 − 40) / 40 = 14 L; final = 24 L
    const r = diluteSimple({ volume: 10, currentAbv: 96, targetAbv: 40 });
    expect(r.waterToAdd).toBeCloseTo(14, 6);
    expect(r.finalVolume).toBeCloseTo(24, 6);
  });

  test('water volume scales linearly with input volume', () => {
    const r1 = diluteSimple({ volume: 1, currentAbv: 60, targetAbv: 40 });
    const r5 = diluteSimple({ volume: 5, currentAbv: 60, targetAbv: 40 });
    expect(r5.waterToAdd).toBeCloseTo(r1.waterToAdd * 5, 8);
    expect(r5.finalVolume).toBeCloseTo(r1.finalVolume * 5, 8);
  });

  test('current == target: add 0 water', () => {
    const r = diluteSimple({ volume: 1, currentAbv: 40, targetAbv: 40 });
    expect(r.waterToAdd).toBe(0);
    expect(r.finalVolume).toBe(1);
  });

  test('small dilution: 1 L @ 41% → 40%', () => {
    const r = diluteSimple({ volume: 1, currentAbv: 41, targetAbv: 40 });
    expect(r.waterToAdd).toBeCloseTo(1 / 40, 6);
  });
});

// ─── Precise formula (OIML contraction-corrected) ───────────────────────────

describe('dilutePrecise', () => {
  test('1 L @ 60% → 40%: precise adds MORE water than simple (contraction compensation)', () => {
    const simple = diluteSimple({ volume: 1, currentAbv: 60, targetAbv: 40 });
    const precise = dilutePrecise({ volume: 1, currentAbv: 60, targetAbv: 40 });
    // Contraction means you must add a bit more water to hit the target ABV
    expect(precise.waterToAdd).toBeGreaterThan(simple.waterToAdd);
    // The difference is small — typically <3% of the water volume
    expect(precise.waterToAdd).toBeLessThan(simple.waterToAdd * 1.05);
  });

  test('final volume formula: V2 = V1 × C1 / C2 (both modes agree)', () => {
    const input: DilutionInput = { volume: 1, currentAbv: 60, targetAbv: 40 };
    const simple = diluteSimple(input);
    const precise = dilutePrecise(input);
    expect(precise.finalVolume).toBeCloseTo(simple.finalVolume, 3);
    expect(precise.finalVolume).toBeCloseTo(1.5, 3);
  });

  test('at 20°C (calibration temp), at 20%→10% dilution, precise ≈ simple', () => {
    // Very dilute solutions have minimal contraction
    const simple = diluteSimple({ volume: 1, currentAbv: 20, targetAbv: 10 });
    const precise = dilutePrecise({ volume: 1, currentAbv: 20, targetAbv: 10 });
    expect(Math.abs(precise.waterToAdd - simple.waterToAdd)).toBeLessThan(0.05);
  });

  test('scales linearly with volume', () => {
    const r1 = dilutePrecise({ volume: 1, currentAbv: 60, targetAbv: 40 });
    const r5 = dilutePrecise({ volume: 5, currentAbv: 60, targetAbv: 40 });
    expect(r5.waterToAdd).toBeCloseTo(r1.waterToAdd * 5, 5);
  });
});
