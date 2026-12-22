/**
 * Business choices that must be confirmed before taking payment.
 * The refund page and terms read these values. They are not a guess hidden in the layout.
 */
export const policy = {
  priceUsd: 4,
  /** Change this number if you want a different refund window. */
  refundDays: 7,
  /**
   * Printed on the terms page as "These terms are governed by ${governingLaw}."
   */
  governingLaw: 'the laws of Ethiopia',
  /** Gumroad activation checks use this cap. The extension does not invent a second cap. */
  activationLimit: 3,
} as const
