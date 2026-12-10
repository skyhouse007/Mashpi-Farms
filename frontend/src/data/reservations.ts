/** Copy for the reservations sidebar (policies & highlights). */
export const RESERVATION_GUEST_NOTE = {
  greeting: 'Dear Guests,',
  policies: [
    'Mashpi Farms is a non-smoking estate. We ask that you smoke only in designated outdoor areas so we protect the land, wildlife, and other guests.',
    'We are not pet-friendly at this time so farm animals and grazing areas stay calm and safe.',
  ],
  blackout:
    'Bookings made during special event or blackout dates may be non-refundable and cannot be modified or cancelled—your confirmation will spell this out.',
};

export const RESERVATION_CANCELLATION_POLICY_LINES = [
  'If cancellation is done 15 or more days prior to arrival, then 18% of the booking amount will be charged.',
  'If cancellation is done between 7–15 days of arrival, then 35% of the booking amount will be charged.',
  'If cancellation is done between 1–7 days of arrival, then 50% of the booking amount will be charged.',
  'If cancellation is done within 24 hours of arrival, then full amount will be charged.',
  'No cancellation and postponement on blackout dates.',
  'Upon booking cancellation, the full GST amount will be charged.',
] as const;

export const RESERVATION_HIGHLIGHTS = [
  { label: 'Regenerative farm stays north of Bengaluru', icon: '🌿' },
  { label: 'Farm-to-table meals & estate produce', icon: '🍽️' },
  { label: 'Pool access & walking trails', icon: '🏊' },
  { label: 'About 1 hr 30 min from Kempegowda International Airport', icon: '✈️' },
] as const;