import type { Config, Context } from "@netlify/functions";
import { db } from "../../db/index.js";
import { bookings, drivers } from "../../db/schema.js";
import { eq, desc } from "drizzle-orm";

export default async (req: Request, context: Context) => {
  const url = new URL(req.url);
  const id = context.params?.id ? parseInt(context.params.id) : null;

  if (req.method === "GET") {
    if (id) {
      const [booking] = await db
        .select()
        .from(bookings)
        .leftJoin(drivers, eq(bookings.driverId, drivers.id))
        .where(eq(bookings.id, id));
      if (!booking) return new Response("Not found", { status: 404 });
      return Response.json(booking);
    }

    const allBookings = await db
      .select({
        id: bookings.id,
        customerName: bookings.customerName,
        customerPhone: bookings.customerPhone,
        customerEmail: bookings.customerEmail,
        pickupLocation: bookings.pickupLocation,
        dropLocation: bookings.dropLocation,
        pickupTime: bookings.pickupTime,
        vehicleType: bookings.vehicleType,
        status: bookings.status,
        driverId: bookings.driverId,
        estimatedFare: bookings.estimatedFare,
        actualFare: bookings.actualFare,
        distance: bookings.distance,
        notes: bookings.notes,
        createdAt: bookings.createdAt,
        updatedAt: bookings.updatedAt,
        driverName: drivers.name,
        driverPhone: drivers.phone,
        vehicleNumber: drivers.vehicleNumber,
      })
      .from(bookings)
      .leftJoin(drivers, eq(bookings.driverId, drivers.id))
      .orderBy(desc(bookings.createdAt));

    return Response.json(allBookings);
  }

  if (req.method === "POST") {
    const body = await req.json();
    const {
      customerName, customerPhone, customerEmail,
      pickupLocation, dropLocation, pickupTime,
      vehicleType, notes, estimatedFare, distance,
    } = body;

    if (!customerName || !customerPhone || !pickupLocation || !dropLocation || !pickupTime || !vehicleType) {
      return Response.json({ error: "Missing required fields" }, { status: 400 });
    }

    const [newBooking] = await db
      .insert(bookings)
      .values({
        customerName,
        customerPhone,
        customerEmail: customerEmail || "",
        pickupLocation,
        dropLocation,
        pickupTime: new Date(pickupTime),
        vehicleType,
        notes: notes || null,
        estimatedFare: estimatedFare || null,
        distance: distance || null,
      })
      .returning();

    return Response.json(newBooking, { status: 201 });
  }

  if (req.method === "PUT") {
    if (!id) return new Response("ID required", { status: 400 });
    const body = await req.json();

    const updateData: Record<string, unknown> = {};
    if (body.status !== undefined) updateData.status = body.status;
    if (body.driverId !== undefined) updateData.driverId = body.driverId;
    if (body.actualFare !== undefined) updateData.actualFare = body.actualFare;
    if (body.estimatedFare !== undefined) updateData.estimatedFare = body.estimatedFare;
    if (body.distance !== undefined) updateData.distance = body.distance;
    if (body.notes !== undefined) updateData.notes = body.notes;
    updateData.updatedAt = new Date();

    const [updated] = await db
      .update(bookings)
      .set(updateData)
      .where(eq(bookings.id, id))
      .returning();

    if (!updated) return new Response("Not found", { status: 404 });

    if (body.status === "completed" && body.driverId) {
      const [driver] = await db.select().from(drivers).where(eq(drivers.id, body.driverId));
      if (driver) {
        await db
          .update(drivers)
          .set({
            status: "available",
            totalTrips: (driver.totalTrips || 0) + 1,
          })
          .where(eq(drivers.id, body.driverId));
      }
    } else if (body.status === "in_progress" && body.driverId) {
      await db
        .update(drivers)
        .set({ status: "on_trip" })
        .where(eq(drivers.id, body.driverId));
    } else if (body.status === "cancelled" && body.driverId) {
      await db
        .update(drivers)
        .set({ status: "available" })
        .where(eq(drivers.id, body.driverId));
    }

    return Response.json(updated);
  }

  if (req.method === "DELETE") {
    if (!id) return new Response("ID required", { status: 400 });
    await db.delete(bookings).where(eq(bookings.id, id));
    return new Response(null, { status: 204 });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config: Config = {
  path: ["/api/bookings", "/api/bookings/:id"],
};
