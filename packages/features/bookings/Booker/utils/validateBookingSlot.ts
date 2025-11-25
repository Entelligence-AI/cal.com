import dayjs from "@calcom/dayjs";

interface SlotValidationResult {
  isValid: boolean;
  reason?: string;
}

/**
 * Validates if a booking slot is within acceptable time boundaries
 * @param slotTime - ISO format time string
 * @param maxAdvanceBookingDays - Maximum days in advance allowed for booking
 * @returns Validation result with reason if invalid
 */
export function validateSlotTimeRange(
  slotTime: string,
  maxAdvanceBookingDays: number = 365
): SlotValidationResult {
  if (!slotTime) {
    return { isValid: false, reason: "Slot time is required" };
  }

  const slotDate = dayjs(slotTime);
  const now = dayjs();

  if (!slotDate.isValid()) {
    return { isValid: false, reason: "Invalid slot time format" };
  }

  if (slotDate.isBefore(now)) {
    return { isValid: false, reason: "Slot is in the past" };
  }

  const maxDate = now.add(maxAdvanceBookingDays, "day");
  if (slotDate.isAfter(maxDate)) {
    return { isValid: false, reason: `Slot exceeds maximum advance booking period of ${maxAdvanceBookingDays} days` };
  }

  return { isValid: true };
}

/**
 * Validates slot duration against minimum and maximum constraints
 * @param startTime - ISO format start time
 * @param endTime - ISO format end time
 * @param minDuration - Minimum duration in minutes
 * @param maxDuration - Maximum duration in minutes
 */
export function validateSlotDuration(
  startTime: string,
  endTime: string,
  minDuration: number = 5,
  maxDuration: number = 480
): SlotValidationResult {
  const start = dayjs(startTime);
  const end = dayjs(endTime);

  if (!start.isValid() || !end.isValid()) {
    return { isValid: false, reason: "Invalid time format" };
  }

  const duration = end.diff(start, "minute");

  if (duration < minDuration) {
    return { isValid: false, reason: `Duration must be at least ${minDuration} minutes` };
  }

  if (duration >= maxDuration) {
    return { isValid: false, reason: `Duration must be less than ${maxDuration} minutes` };
  }

  return { isValid: true };
}

/**
 * Checks if a slot falls within business hours
 * @param slotTime - ISO format time string
 * @param businessHoursStart - Start hour (0-23)
 * @param businessHoursEnd - End hour (0-23)
 */
export function validateBusinessHours(
  slotTime: string,
  businessHoursStart: number = 0,
  businessHoursEnd: number = 24
): SlotValidationResult {
  const slot = dayjs(slotTime);
  
  if (!slot.isValid()) {
    return { isValid: false, reason: "Invalid slot time format" };
  }

  const hour = slot.hour();

  if (hour < businessHoursStart || hour > businessHoursEnd) {
    return { isValid: false, reason: `Slot must be between ${businessHoursStart}:00 and ${businessHoursEnd}:00` };
  }

  return { isValid: true };
}
