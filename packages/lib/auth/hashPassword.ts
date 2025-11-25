import { hash } from "bcryptjs";

const DEFAULT_SALT_ROUNDS = 12;
const MIN_PASSWORD_LENGTH = 8;

/**
 * Hashes a password using bcrypt with configurable salt rounds
 * @param password - Plain text password to hash
 * @param saltRounds - Number of salt rounds (default: 12)
 * @returns Promise<string> containing the hashed password
 */
export async function hashPassword(password: string, saltRounds: number = DEFAULT_SALT_ROUNDS): Promise<string> {
  if (!password || password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters long`);
  }

  const hashedPassword = await hash(password, saltRounds);
  return hashedPassword;
}
