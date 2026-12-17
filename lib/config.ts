// Behaviour switches in one place.
export const CONFIG = {
  // Measurements pop-up: how often to bring it back while the form is incomplete.
  measurementReminderMinutes: 5,
  // 0 = keep re-opening the pop-up every interval until the form is complete.
  // Set to 2, say, to show the pop-up twice a session and then only a slim banner.
  maxMeasurementPopupsPerSession: 0,
  // How long a member may undo an approval.
  approvalUndoMinutes: 10,
  // Day of the month royalties are paid, for bookings cleared in the previous month.
  payoutDay: 10,
};
