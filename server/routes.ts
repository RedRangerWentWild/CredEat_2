// Replit Auth integration + CredEat API routes
import type { Express } from "express";
import { type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertAttendanceSchema, insertVendorOrderSchema, insertComplaintSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";
import { addDays, subDays } from "date-fns";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth middleware (Replit Auth integration)
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Mess Menu routes
  app.get('/api/menu', isAuthenticated, async (req, res) => {
    try {
      const today = new Date();
      const startDate = subDays(today, 1);
      const endDate = addDays(today, 7);
      const menu = await storage.getMessMenu(startDate, endDate);
      res.json(menu);
    } catch (error) {
      console.error("Error fetching menu:", error);
      res.status(500).json({ message: "Failed to fetch menu" });
    }
  });

  // Attendance routes
  app.get('/api/attendance', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const today = new Date();
      const startDate = subDays(today, 7);
      const endDate = addDays(today, 7);
      const records = await storage.getUserAttendance(userId, startDate, endDate);
      res.json(records);
    } catch (error) {
      console.error("Error fetching attendance:", error);
      res.status(500).json({ message: "Failed to fetch attendance" });
    }
  });

  app.post('/api/attendance/toggle', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parseResult = insertAttendanceSchema.safeParse({ ...req.body, userId });
      
      if (!parseResult.success) {
        return res.status(400).json({ message: fromZodError(parseResult.error).message });
      }

      const { date, mealType, status, creditEarned } = parseResult.data;

      // Check if record exists
      const existing = await storage.getUserAttendance(
        userId,
        new Date(date),
        new Date(date)
      );
      const existingRecord = existing.find((r) => r.mealType === mealType);

      if (existingRecord) {
        // Delete the record (toggle off)
        await storage.deleteAttendance(userId, new Date(date), mealType);
        
        // Reverse credit if it was skipped
        if (existingRecord.status === 'skipped') {
          const user = await storage.getUser(userId);
          await storage.updateUserCredits(userId, (user?.credits || 0) - existingRecord.creditEarned);
          await storage.createTransaction({
            userId,
            type: 'spent',
            amount: existingRecord.creditEarned,
            description: `Reverted Skip: ${mealType}`,
          });
        }

        return res.json({ message: "Attendance toggled off" });
      }

      // Create new record
      const record = await storage.toggleAttendance(parseResult.data);

      // If skipping, award credits
      if (status === 'skipped') {
        const user = await storage.getUser(userId);
        await storage.updateUserCredits(userId, (user?.credits || 0) + creditEarned);
        await storage.createTransaction({
          userId,
          type: 'earned',
          amount: creditEarned,
          description: `Skipped: ${mealType}`,
        });
      }

      res.json(record);
    } catch (error) {
      console.error("Error toggling attendance:", error);
      res.status(500).json({ message: "Failed to toggle attendance" });
    }
  });

  // Vendor routes
  app.get('/api/vendors', isAuthenticated, async (req, res) => {
    try {
      const vendors = await storage.getVendors();
      res.json(vendors);
    } catch (error) {
      console.error("Error fetching vendors:", error);
      res.status(500).json({ message: "Failed to fetch vendors" });
    }
  });

  app.get('/api/vendor-items', isAuthenticated, async (req, res) => {
    try {
      const items = await storage.getVendorItems();
      res.json(items);
    } catch (error) {
      console.error("Error fetching vendor items:", error);
      res.status(500).json({ message: "Failed to fetch vendor items" });
    }
  });

  // Vendor Order routes
  app.post('/api/vendor-orders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parseResult = insertVendorOrderSchema.safeParse({ ...req.body, userId });

      if (!parseResult.success) {
        return res.status(400).json({ message: fromZodError(parseResult.error).message });
      }

      const { total } = parseResult.data;

      // Check if user has enough credits
      const user = await storage.getUser(userId);
      if (!user || user.credits < total) {
        return res.status(400).json({ message: "Insufficient credits" });
      }

      // Create order
      const order = await storage.createVendorOrder(parseResult.data);

      // Deduct credits
      await storage.updateUserCredits(userId, user.credits - total);

      // Create transaction
      await storage.createTransaction({
        userId,
        type: 'spent',
        amount: total,
        description: `Vendor Order #${order.id}`,
      });

      res.json(order);
    } catch (error) {
      console.error("Error creating vendor order:", error);
      res.status(500).json({ message: "Failed to create vendor order" });
    }
  });

  app.get('/api/vendor-orders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.role === 'admin' || user?.role === 'vendor') {
        const orders = await storage.getAllVendorOrders();
        return res.json(orders);
      }

      const orders = await storage.getUserVendorOrders(userId);
      res.json(orders);
    } catch (error) {
      console.error("Error fetching vendor orders:", error);
      res.status(500).json({ message: "Failed to fetch vendor orders" });
    }
  });

  app.patch('/api/vendor-orders/:id/status', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      await storage.updateVendorOrderStatus(id, status);
      res.json({ message: "Order status updated" });
    } catch (error) {
      console.error("Error updating order status:", error);
      res.status(500).json({ message: "Failed to update order status" });
    }
  });

  // Complaint routes
  app.post('/api/complaints', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parseResult = insertComplaintSchema.safeParse({ ...req.body, userId });

      if (!parseResult.success) {
        return res.status(400).json({ message: fromZodError(parseResult.error).message });
      }

      const complaint = await storage.createComplaint(parseResult.data);
      res.json(complaint);
    } catch (error) {
      console.error("Error creating complaint:", error);
      res.status(500).json({ message: "Failed to create complaint" });
    }
  });

  app.get('/api/complaints', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      if (user?.role === 'admin') {
        const complaints = await storage.getAllComplaints();
        return res.json(complaints);
      }

      const complaints = await storage.getUserComplaints(userId);
      res.json(complaints);
    } catch (error) {
      console.error("Error fetching complaints:", error);
      res.status(500).json({ message: "Failed to fetch complaints" });
    }
  });

  // Transaction routes
  app.get('/api/transactions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const transactions = await storage.getUserTransactions(userId);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  // Impact stats
  app.get('/api/impact-stats', isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getImpactStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching impact stats:", error);
      res.status(500).json({ message: "Failed to fetch impact stats" });
    }
  });

  return httpServer;
}
