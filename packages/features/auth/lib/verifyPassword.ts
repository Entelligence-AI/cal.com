import { compare } from "bcryptjs";

/**
 * Verifies a password against a hashed password with timing attack protection
 * @param password - Plain text password to verify
 * @param hashedPassword - Hashed password to compare against
 * @returns Promise<boolean> indicating if password is valid
 */
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  if (!password || !hashedPassword) {
    return false;
  }

  try {
    const isValid = await compare(password, hashedPassword);
    return isValid;
  } catch (error) {
    console.error("Password verification failed", error);
    return false;
  }
}
