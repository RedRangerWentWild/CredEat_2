// Replit Auth integration + CredEat storage implementation
import {
  users,
  messMenuItems,
  attendance,
  vendors,
  vendorItems,
  vendorOrders,
  complaints,
  transactions,
  type User,
  type UpsertUser,
  type MessMenuItem,
  type InsertMessMenuItem,
  type Attendance,
  type InsertAttendance,
  type Vendor,
  type InsertVendor,
  type VendorItem,
  type InsertVendorItem,
  type VendorOrder,
  type InsertVendorOrder,
  type Complaint,
  type InsertComplaint,
  type Transaction,
  type InsertTransaction,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, desc } from "drizzle-orm";

export interface IStorage {
  // User operations (Required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserCredits(userId: string, credits: number): Promise<void>;
  
  // Mess Menu operations
  getMessMenu(startDate: Date, endDate: Date): Promise<MessMenuItem[]>;
  
  // Attendance operations
  getUserAttendance(userId: string, startDate: Date, endDate: Date): Promise<Attendance[]>;
  toggleAttendance(data: InsertAttendance): Promise<Attendance>;
  deleteAttendance(userId: string, date: Date, mealType: string): Promise<void>;
  
  // Vendor operations
  getVendors(): Promise<Vendor[]>;
  getVendorItems(): Promise<VendorItem[]>;
  
  // Vendor Order operations
  createVendorOrder(order: InsertVendorOrder): Promise<VendorOrder>;
  getUserVendorOrders(userId: string): Promise<VendorOrder[]>;
  getAllVendorOrders(): Promise<VendorOrder[]>;
  updateVendorOrderStatus(orderId: string, status: string): Promise<void>;
  
  // Complaint operations
  createComplaint(complaint: InsertComplaint): Promise<Complaint>;
  getAllComplaints(): Promise<Complaint[]>;
  getUserComplaints(userId: string): Promise<Complaint[]>;
  
  // Transaction operations
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  getUserTransactions(userId: string): Promise<Transaction[]>;
  
  // Impact stats
  getImpactStats(): Promise<{ foodSavedKg: number; mealsSkipped: number }>;
}

export class DatabaseStorage implements IStorage {
  // User operations (Required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserCredits(userId: string, credits: number): Promise<void> {
    await db.update(users).set({ credits }).where(eq(users.id, userId));
  }

  // Mess Menu operations
  async getMessMenu(startDate: Date, endDate: Date): Promise<MessMenuItem[]> {
    const items = await db
      .select()
      .from(messMenuItems)
      .where(
        and(
          gte(messMenuItems.date, startDate),
          lte(messMenuItems.date, endDate)
        )
      )
      .orderBy(messMenuItems.date);
    return items;
  }

  // Attendance operations
  async getUserAttendance(userId: string, startDate: Date, endDate: Date): Promise<Attendance[]> {
    const records = await db
      .select()
      .from(attendance)
      .where(
        and(
          eq(attendance.userId, userId),
          gte(attendance.date, startDate),
          lte(attendance.date, endDate)
        )
      );
    return records;
  }

  async toggleAttendance(data: InsertAttendance): Promise<Attendance> {
    const [record] = await db.insert(attendance).values(data).returning();
    return record;
  }

  async deleteAttendance(userId: string, date: Date, mealType: string): Promise<void> {
    await db
      .delete(attendance)
      .where(
        and(
          eq(attendance.userId, userId),
          eq(attendance.date, date),
          eq(attendance.mealType, mealType as any)
        )
      );
  }

  // Vendor operations
  async getVendors(): Promise<Vendor[]> {
    return await db.select().from(vendors);
  }

  async getVendorItems(): Promise<VendorItem[]> {
    return await db.select().from(vendorItems);
  }

  // Vendor Order operations
  async createVendorOrder(order: InsertVendorOrder): Promise<VendorOrder> {
    const [newOrder] = await db.insert(vendorOrders).values(order).returning();
    return newOrder;
  }

  async getUserVendorOrders(userId: string): Promise<VendorOrder[]> {
    return await db
      .select()
      .from(vendorOrders)
      .where(eq(vendorOrders.userId, userId))
      .orderBy(desc(vendorOrders.createdAt));
  }

  async getAllVendorOrders(): Promise<VendorOrder[]> {
    return await db.select().from(vendorOrders).orderBy(desc(vendorOrders.createdAt));
  }

  async updateVendorOrderStatus(orderId: string, status: string): Promise<void> {
    await db
      .update(vendorOrders)
      .set({ status: status as any })
      .where(eq(vendorOrders.id, orderId));
  }

  // Complaint operations
  async createComplaint(complaint: InsertComplaint): Promise<Complaint> {
    const [newComplaint] = await db.insert(complaints).values(complaint).returning();
    return newComplaint;
  }

  async getAllComplaints(): Promise<Complaint[]> {
    return await db.select().from(complaints).orderBy(desc(complaints.createdAt));
  }

  async getUserComplaints(userId: string): Promise<Complaint[]> {
    return await db
      .select()
      .from(complaints)
      .where(eq(complaints.userId, userId))
      .orderBy(desc(complaints.createdAt));
  }

  // Transaction operations
  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [newTxn] = await db.insert(transactions).values(transaction).returning();
    return newTxn;
  }

  async getUserTransactions(userId: string): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .where(eq(transactions.userId, userId))
      .orderBy(desc(transactions.createdAt));
  }

  // Impact stats
  async getImpactStats(): Promise<{ foodSavedKg: number; mealsSkipped: number }> {
    const records = await db.select().from(attendance).where(eq(attendance.status, "skipped"));
    const mealsSkipped = records.length;
    const foodSavedKg = mealsSkipped * 0.4; // 0.4kg per meal skipped
    return { foodSavedKg, mealsSkipped };
  }
}

export const storage = new DatabaseStorage();
