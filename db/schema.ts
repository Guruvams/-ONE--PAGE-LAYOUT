import { pgTable, serial, text, timestamp, integer, real } from "drizzle-orm/pg-core";

export const drivers = pgTable("drivers", {
  id: serial().primaryKey(),
  name: text().notNull(),
  phone: text().notNull(),
  email: text().notNull().unique(),
  vehicleType: text("vehicle_type").notNull(),
  vehicleNumber: text("vehicle_number").notNull().unique(),
  vehicleModel: text("vehicle_model").notNull(),
  status: text().notNull().default("available"),
  rating: real().default(5.0),
  totalTrips: integer("total_trips").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const bookings = pgTable("bookings", {
  id: serial().primaryKey(),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone").notNull(),
  customerEmail: text("customer_email").notNull(),
  pickupLocation: text("pickup_location").notNull(),
  dropLocation: text("drop_location").notNull(),
  pickupTime: timestamp("pickup_time").notNull(),
  vehicleType: text("vehicle_type").notNull(),
  status: text().notNull().default("pending"),
  driverId: integer("driver_id").references(() => drivers.id),
  estimatedFare: real("estimated_fare"),
  actualFare: real("actual_fare"),
  distance: real(),
  notes: text(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
