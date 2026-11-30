/**
 * Business choices that must be confirmed before taking payment.
 * The refund page and terms read these values. They are not a guess hidden in the layout.
 */
export const policy = {
  priceUsd: 4,
  /** Change this number if you want a different refund window. */
  refundDays: 7,
  /**
   * Leave blank until you decide. The terms page says the law is unset while this is empty.
   * Example once you decide: "the laws of Kenya".
   */
  governingLaw: '',
  /** Polar license benefit should use this activation cap. The extension does not invent a second cap. */
  activationLimit: 3,
} as const
