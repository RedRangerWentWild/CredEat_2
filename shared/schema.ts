import { sql } from 'drizzle-orm';
import {
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  timestamp,
  varchar,
  text,
  boolean,
  real,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (Required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User roles
export const userRoleEnum = pgEnum("user_role", ["student", "admin", "vendor"]);

// Users table (Required for Replit Auth + CredEat extensions)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: userRoleEnum("role").default("student").notNull(),
  credits: integer("credits").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Mess menu items
export const mealTypeEnum = pgEnum("meal_type", ["breakfast", "lunch", "snacks", "dinner"]);

export const messMenuItems = pgTable("mess_menu_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  date: timestamp("date").notNull(),
  mealType: mealTypeEnum("meal_type").notNull(),
  description: text("description"),
  isVeg: boolean("is_veg").default(true).notNull(),
  isHealthy: boolean("is_healthy").default(false).notNull(),
  isFavorite: boolean("is_favorite").default(false).notNull(),
  calories: integer("calories").default(0).notNull(),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMessMenuItemSchema = createInsertSchema(messMenuItems).omit({
  id: true,
  createdAt: true,
});

export type InsertMessMenuItem = z.infer<typeof insertMessMenuItemSchema>;
export type MessMenuItem = typeof messMenuItems.$inferSelect;

// Attendance tracking
export const attendanceStatusEnum = pgEnum("attendance_status", ["eating", "skipped"]);

export const attendance = pgTable("attendance", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  date: timestamp("date").notNull(),
  mealType: mealTypeEnum("meal_type").notNull(),
  status: attendanceStatusEnum("status").notNull(),
  creditEarned: integer("credit_earned").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAttendanceSchema = createInsertSchema(attendance).omit({
  id: true,
  createdAt: true,
});

export type InsertAttendance = z.infer<typeof insertAttendanceSchema>;
export type Attendance = typeof attendance.$inferSelect;

// Vendors
export const vendors = pgTable("vendors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  rating: real("rating").default(0).notNull(),
  hygieneScore: integer("hygiene_score").default(0).notNull(),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertVendorSchema = createInsertSchema(vendors).omit({
  id: true,
  createdAt: true,
});

export type InsertVendor = z.infer<typeof insertVendorSchema>;
export type Vendor = typeof vendors.$inferSelect;

// Vendor items
export const vendorItems = pgTable("vendor_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vendorId: varchar("vendor_id").notNull().references(() => vendors.id),
  name: varchar("name", { length: 255 }).notNull(),
  price: integer("price").notNull(), // In credits
  imageUrl: text("image_url"),
  isVeg: boolean("is_veg").default(true).notNull(),
  stock: integer("stock").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertVendorItemSchema = createInsertSchema(vendorItems).omit({
  id: true,
  createdAt: true,
});

export type InsertVendorItem = z.infer<typeof insertVendorItemSchema>;
export type VendorItem = typeof vendorItems.$inferSelect;

// Vendor orders
export const orderStatusEnum = pgEnum("order_status", ["pending", "accepted", "preparing", "ready", "completed", "cancelled"]);

export const vendorOrders = pgTable("vendor_orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  vendorId: varchar("vendor_id").notNull().references(() => vendors.id),
  items: jsonb("items").notNull(), // Array of {itemId, quantity, name, price}
  total: integer("total").notNull(),
  status: orderStatusEnum("status").default("pending").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertVendorOrderSchema = createInsertSchema(vendorOrders).omit({
  id: true,
  createdAt: true,
});

export type InsertVendorOrder = z.infer<typeof insertVendorOrderSchema>;
export type VendorOrder = typeof vendorOrders.$inferSelect;

// Complaints
export const complaintTypeEnum = pgEnum("complaint_type", ["hygiene", "quality", "safety", "other"]);
export const complaintStatusEnum = pgEnum("complaint_status", ["open", "in_progress", "resolved"]);

export const complaints = pgTable("complaints", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: complaintTypeEnum("type").notNull(),
  subject: varchar("subject", { length: 255 }).notNull(),
  description: text("description").notNull(),
  status: complaintStatusEnum("status").default("open").notNull(),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertComplaintSchema = createInsertSchema(complaints).omit({
  id: true,
  createdAt: true,
  status: true,
});

export type InsertComplaint = z.infer<typeof insertComplaintSchema>;
export type Complaint = typeof complaints.$inferSelect;

// Transactions
export const transactionTypeEnum = pgEnum("transaction_type", ["earned", "spent"]);

export const transactions = pgTable("transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: transactionTypeEnum("type").notNull(),
  amount: integer("amount").notNull(),
  description: text("description").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  createdAt: true,
});

export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactions.$inferSelect;
