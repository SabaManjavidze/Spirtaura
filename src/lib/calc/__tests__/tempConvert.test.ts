import { celsiusToFahrenheit, fahrenheitToCelsius } from '../tempConvert';

describe('celsiusToFahrenheit', () => {
  test('water freezing point: 0°C = 32°F', () => {
    expect(celsiusToFahrenheit(0)).toBe(32);
  });
  test('water boiling point: 100°C = 212°F', () => {
    expect(celsiusToFahrenheit(100)).toBe(212);
  });
  test('body temperature: 37°C = 98.6°F', () => {
    expect(celsiusToFahrenheit(37)).toBeCloseTo(98.6, 5);
  });
  test('crossover point: −40°C = −40°F', () => {
    expect(celsiusToFahrenheit(-40)).toBe(-40);
  });
  test('distilling calibration temp: 20°C = 68°F', () => {
    expect(celsiusToFahrenheit(20)).toBe(68);
  });
});

describe('fahrenheitToCelsius', () => {
  test('32°F = 0°C', () => {
    expect(fahrenheitToCelsius(32)).toBe(0);
  });
  test('212°F = 100°C', () => {
    expect(fahrenheitToCelsius(212)).toBe(100);
  });
  test('−40°F = −40°C', () => {
    expect(fahrenheitToCelsius(-40)).toBe(-40);
  });
  test('68°F = 20°C', () => {
    expect(fahrenheitToCelsius(68)).toBeCloseTo(20, 10);
  });
});

describe('round-trip', () => {
  test('C → F → C returns original value', () => {
    const original = 37.5;
    expect(fahrenheitToCelsius(celsiusToFahrenheit(original))).toBeCloseTo(original, 10);
  });
});
