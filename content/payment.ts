/**
 * Payment configuration shown to customers (bank-transfer instructions).
 * TODO (owner): replace every field with the real business bank account
 * before enabling bank-transfer at launch.
 */

export const bankTransferDetails = {
  beneficiary: "TODO: Spirtaura LLC legal name",
  bank: "TODO: Bank name (e.g. TBC Bank)",
  iban: "TODO: GE00TB0000000000000000",
  /** Shown so the transfer can be matched to the order. */
  referenceHint: {
    ka: "გადარიცხვის დანიშნულებაში მიუთითეთ შეკვეთის ნომერი",
    en: "Include your order number in the transfer reference",
  },
} as const;

export function isBankTransferConfigured(): boolean {
  return !bankTransferDetails.iban.startsWith("TODO");
}
