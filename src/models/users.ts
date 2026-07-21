import {pgTable, uuid, varchar, timestamp, boolean} from "drizzle-orm/pg-core";


export const users = pgTable("users", {
    id: uuid("id").primaryKey().defaultRandom(),
    email: varchar("email", {length: 255}).notNull().unique(),
    passwordHash: varchar("password_hash", {length: 255}).notNull(),
    fullName: varchar("full_name", {length: 255}).notNull(),
    role: varchar("role", {length: 50}).default("user").notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;