export type AuditInputs = {
  organicInterceptClicks: number
  brandPoachingAlerts: number
  bookingFrictionSteps: number
  averageTreatmentValue: number
}

export function computeLeak(inputs: AuditInputs) {
  const { organicInterceptClicks, brandPoachingAlerts, bookingFrictionSteps, averageTreatmentValue } =
    inputs

  // Clicks intercepted before they reach you, converting at a modest 2.1%.
  const mapsLeak = organicInterceptClicks * 0.021 * averageTreatmentValue * 0.42
  // Brand-name poaching: high-intent, so a heavier conversion assumption.
  const brandLeak = brandPoachingAlerts * 0.34 * averageTreatmentValue
  // Every booking step beyond three sheds ~19% of remaining intent.
  const excessSteps = Math.max(0, bookingFrictionSteps - 3)
  const bookingLeak = excessSteps * 0.19 * organicInterceptClicks * 0.021 * averageTreatmentValue * 0.3

  const total = mapsLeak + brandLeak + bookingLeak

  return {
    mapsLeak: Math.round(mapsLeak),
    brandLeak: Math.round(brandLeak),
    bookingLeak: Math.round(bookingLeak),
    total: Math.round(total),
  }
}
