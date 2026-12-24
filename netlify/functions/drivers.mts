import type { Config, Context } from "@netlify/functions";
import { db } from "../../db/index.js";
import { drivers } from "../../db/schema.js";
import { eq, desc } from "drizzle-orm";

export default async (req: Request, context: Context) => {
  const id = context.params?.id ? parseInt(context.params.id) : null;

  if (req.method === "GET") {
    if (id) {
      const [driver] = await db.select().from(drivers).where(eq(drivers.id, id));
      if (!driver) return new Response("Not found", { status: 404 });
      return Response.json(driver);
    }

    const allDrivers = await db.select().from(drivers).orderBy(desc(drivers.createdAt));
    return Response.json(allDrivers);
  }

  if (req.method === "POST") {
    const body = await req.json();
    const { name, phone, email, vehicleType, vehicleNumber, vehicleModel } = body;

    if (!name || !phone || !email || !vehicleType || !vehicleNumber || !vehicleModel) {
      return Response.json({ error: "Missing required fields" }, { status: 400 });
    }

    const [newDriver] = await db
      .insert(drivers)
      .values({ name, phone, email, vehicleType, vehicleNumber, vehicleModel })
      .returning();

    return Response.json(newDriver, { status: 201 });
  }

  if (req.method === "PUT") {
    if (!id) return new Response("ID required", { status: 400 });
    const body = await req.json();

    const updateData: Record<string, unknown> = {};
    if (body.name !== undefined) updateData.name = body.name;
    if (body.phone !== undefined) updateData.phone = body.phone;
    if (body.email !== undefined) updateData.email = body.email;
    if (body.vehicleType !== undefined) updateData.vehicleType = body.vehicleType;
    if (body.vehicleNumber !== undefined) updateData.vehicleNumber = body.vehicleNumber;
    if (body.vehicleModel !== undefined) updateData.vehicleModel = body.vehicleModel;
    if (body.status !== undefined) updateData.status = body.status;
    if (body.rating !== undefined) updateData.rating = body.rating;

    const [updated] = await db
      .update(drivers)
      .set(updateData)
      .where(eq(drivers.id, id))
      .returning();

    if (!updated) return new Response("Not found", { status: 404 });
    return Response.json(updated);
  }

  if (req.method === "DELETE") {
    if (!id) return new Response("ID required", { status: 400 });
    await db.delete(drivers).where(eq(drivers.id, id));
    return new Response(null, { status: 204 });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config: Config = {
  path: ["/api/drivers", "/api/drivers/:id"],
};
