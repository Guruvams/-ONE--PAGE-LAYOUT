CREATE TABLE "bookings" (
	"id" serial PRIMARY KEY,
	"customer_name" text NOT NULL,
	"customer_phone" text NOT NULL,
	"customer_email" text NOT NULL,
	"pickup_location" text NOT NULL,
	"drop_location" text NOT NULL,
	"pickup_time" timestamp NOT NULL,
	"vehicle_type" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"driver_id" integer,
	"estimated_fare" real,
	"actual_fare" real,
	"distance" real,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "drivers" (
	"id" serial PRIMARY KEY,
	"name" text NOT NULL,
	"phone" text NOT NULL,
	"email" text NOT NULL UNIQUE,
	"vehicle_type" text NOT NULL,
	"vehicle_number" text NOT NULL UNIQUE,
	"vehicle_model" text NOT NULL,
	"status" text DEFAULT 'available' NOT NULL,
	"rating" real DEFAULT 5,
	"total_trips" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_driver_id_drivers_id_fkey" FOREIGN KEY ("driver_id") REFERENCES "drivers"("id");