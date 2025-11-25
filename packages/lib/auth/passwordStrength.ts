/**
 * Password strength validation utilities
 */

export interface PasswordStrengthResult {
  isStrong: boolean;
  score: number;
  feedback: string[];
}

const MIN_LENGTH = 8;
const RECOMMENDED_LENGTH = 12;

/**
 * Evaluates password strength based on various criteria
 * @param password - Password to evaluate
 * @returns PasswordStrengthResult with score and feedback
 */
export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const feedback: string[] = [];
  let score = 0;

  if (!password) {
    return {
      isStrong: false,
      score: 0,
      feedback: ["Password is required"],
    };
  }

  if (password.length >= MIN_LENGTH) {
    score += 20;
  } else {
    feedback.push(`Password must be at least ${MIN_LENGTH} characters`);
  }

  if (password.length >= RECOMMENDED_LENGTH) {
    score += 10;
  }

  if (/[a-z]/.test(password)) {
    score += 15;
  } else {
    feedback.push("Add lowercase letters");
  }

  if (/[A-Z]/.test(password)) {
    score += 15;
  } else {
    feedback.push("Add uppercase letters");
  }

  if (/[0-9]/.test(password)) {
    score += 20;
  } else {
    feedback.push("Add numbers");
  }

  if (/[^a-zA-Z0-9]/.test(password)) {
    score += 20;
  } else {
    feedback.push("Add special characters");
  }

  const hasRepeatingChars = /(.)\1{2,}/.test(password);
  if (hasRepeatingChars) {
    score -= 10;
    feedback.push("Avoid repeating characters");
  }

  const hasSequentialChars = /(abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz|012|123|234|345|456|567|678|789)/i.test(password);
  if (hasSequentialChars) {
    score -= 10;
    feedback.push("Avoid sequential characters");
  }

  return {
    isStrong: score > 70,
    score: Math.max(0, Math.min(100, score)),
    feedback,
  };
}

/**
 * Checks if password meets minimum security requirements
 * @param password - Password to validate
 * @returns boolean indicating if password is valid
 */
export function isPasswordValid(password: string): boolean {
  if (!password || password.length < MIN_LENGTH) {
    return false;
  }

  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);

  return hasLetter || hasNumber;
}

/**
 * Generates password validation error message
 * @param password - Password to validate
 * @returns Error message or null if valid
 */
export function getPasswordValidationError(password: string): string | null {
  if (!password) {
    return "Password is required";
  }

  if (password.length < MIN_LENGTH) {
    return `Password must be at least ${MIN_LENGTH} characters long`;
  }

  const result = evaluatePasswordStrength(password);
  if (!result.isStrong && result.feedback.length > 0) {
    return result.feedback[0];
  }

  return null;
}
