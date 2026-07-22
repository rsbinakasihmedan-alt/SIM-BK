/**
 * auth-node.ts — Node.js-only auth utilities
 * Uses bcryptjs & Prisma — NEVER import from Edge Runtime / middleware
 */
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import type { JWTPayload } from "./auth";

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function validateCredentials(
  email: string,
  password: string
): Promise<JWTPayload | null> {
  const user = await prisma.user.findUnique({
    where: { email, isActive: true },
  });
  if (!user) return null;
  const valid = await verifyPassword(password, user.password);
  if (!valid) return null;
  return {
    userId: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
  };
}
