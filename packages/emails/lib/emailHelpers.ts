import type { CalendarEvent } from "@calcom/types/Calendar";

/**
 * Email helper utilities for common email operations
 */

/**
 * Validates email address format
 * @param email - Email address to validate
 * @returns boolean indicating if email is valid
 */
export function isValidEmail(email: string): boolean {
  if (!email) return false;
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Sanitizes email content to prevent injection
 * @param content - Content to sanitize
 * @returns Sanitized content
 */
export function sanitizeEmailContent(content: string): string {
  if (!content) return "";
  
  return content
    .replace(/<script[^>]*>.*?<\/script>/gi, "")
    .replace(/<iframe[^>]*>.*?<\/iframe>/gi, "")
    .replace(/javascript:/gi, "")
    .trim();
}

/**
 * Formats attendee list for email display
 * @param attendees - Array of attendee objects
 * @returns Formatted string of attendee names
 */
export function formatAttendeeList(attendees: CalendarEvent["attendees"]): string {
  if (!attendees || attendees.length === 0) {
    return "No attendees";
  }

  if (attendees.length === 1) {
    return attendees[0].name;
  }

  if (attendees.length === 2) {
    return `${attendees[0].name} and ${attendees[1].name}`;
  }

  const firstAttendees = attendees.slice(0, 2).map(a => a.name).join(", ");
  return `${firstAttendees}, and ${attendees.length - 2} other${attendees.length - 2 > 1 ? "s" : ""}`;
}

/**
 * Checks if an email should be rate limited
 * @param recipientEmail - Email address of recipient
 * @param eventType - Type of email event
 * @returns boolean indicating if email should be sent
 */
export function shouldRateLimitEmail(recipientEmail: string, eventType: string): boolean {
  // Placeholder for rate limiting logic
  // In production, this would check against a rate limit store
  return false;
}

/**
 * Extracts domain from email address
 * @param email - Email address
 * @returns Domain portion of email
 */
export function extractEmailDomain(email: string): string | null {
  if (!isValidEmail(email)) {
    return null;
  }

  const parts = email.split("@");
  return parts.length === 2 ? parts[1] : null;
}
