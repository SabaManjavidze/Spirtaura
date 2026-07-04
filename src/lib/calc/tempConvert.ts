/**
 * Temperature conversion between Celsius and Fahrenheit.
 * Formula: NIST Guide to the SI (SP 811), Appendix B.
 * °F = °C × 9/5 + 32  (exact)
 * °C = (°F − 32) × 5/9  (exact)
 */

export function celsiusToFahrenheit(celsius: number): number {
  return celsius * (9 / 5) + 32;
}

export function fahrenheitToCelsius(fahrenheit: number): number {
  return (fahrenheit - 32) * (5 / 9);
}
