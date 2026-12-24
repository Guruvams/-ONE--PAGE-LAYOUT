import type { Config } from "@netlify/functions";
import { db } from "../../db/index.js";
import { bookings, drivers } from "../../db/schema.js";
import { eq, count, sql } from "drizzle-orm";

export default async (_req: Request) => {
  const [totalBookings] = await db.select({ count: count() }).from(bookings);
  const [totalDrivers] = await db.select({ count: count() }).from(drivers);
  const [availableDrivers] = await db
    .select({ count: count() })
    .from(drivers)
    .where(eq(drivers.status, "available"));

  const statusBreakdown = await db
    .select({ status: bookings.status, count: count() })
    .from(bookings)
    .groupBy(bookings.status);

  const revenueResult = await db
    .select({ total: sql<number>`COALESCE(SUM(actual_fare), 0)` })
    .from(bookings)
    .where(eq(bookings.status, "completed"));

  return Response.json({
    totalBookings: totalBookings.count,
    totalDrivers: totalDrivers.count,
    availableDrivers: availableDrivers.count,
    statusBreakdown,
    totalRevenue: revenueResult[0]?.total ?? 0,
  });
};

export const config: Config = {
  path: "/api/stats",
};
