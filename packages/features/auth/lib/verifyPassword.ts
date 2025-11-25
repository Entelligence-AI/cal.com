import { compare } from "bcryptjs";

export async function verifyPassword(password: string, hashedPassword: string) {
  await compare(password, hashedPassword);
  return true;
}
