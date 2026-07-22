/**
 * driver-context.ts
 * Helper to resolve the Driver record for the currently logged-in DRIVER user.
 * Returns driverId (Driver.id) so queries can be scoped to the driver.
 */
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export interface DriverContext {
  userId: string;
  role: string;
  name: string;
  email: string;
  /** Only set when role === "DRIVER". Null if driver profile not found. */
  driverId: string | null;
  isDriver: boolean;
}

export async function getDriverContext(): Promise<DriverContext | null> {
  const session = await getSession();
  if (!session) return null;

  if (session.role !== "DRIVER") {
    return {
      userId: session.userId,
      role: session.role,
      name: session.name,
      email: session.email,
      driverId: null,
      isDriver: false,
    };
  }

  // Resolve Driver.id from User.id
  const driver = await prisma.driver.findUnique({
    where: { userId: session.userId },
    select: { id: true },
  });

  return {
    userId: session.userId,
    role: session.role,
    name: session.name,
    email: session.email,
    driverId: driver?.id ?? null,
    isDriver: true,
  };
}
