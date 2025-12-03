import { db } from "./db";
import { vendors, vendorItems, messMenuItems } from "@shared/schema";
import { addDays, format } from "date-fns";

async function seed() {
  console.log("🌱 Seeding database...");

  // Clear existing data
  console.log("Clearing existing data...");
  await db.delete(vendorItems);
  await db.delete(vendors);
  await db.delete(messMenuItems);

  // Seed Vendors
  console.log("Seeding vendors...");
  const vendorData = [
    { 
      id: "vendor-1", 
      name: "Campus Cafe", 
      rating: 4.5, 
      hygieneScore: 92, 
      imageUrl: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=500&q=80" 
    },
    { 
      id: "vendor-2", 
      name: "Juice Junction", 
      rating: 4.8, 
      hygieneScore: 98, 
      imageUrl: "https://images.unsplash.com/photo-1603569283847-aa295f0d016a?w=500&q=80" 
    },
    { 
      id: "vendor-3", 
      name: "Spicy Corner", 
      rating: 4.0, 
      hygieneScore: 85, 
      imageUrl: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&q=80" 
    },
  ];

  await db.insert(vendors).values(vendorData);

  // Seed Vendor Items
  console.log("Seeding vendor items...");
  const itemsData = [
    { id: "item-1", vendorId: "vendor-1", name: "Cold Coffee", price: 50, isVeg: true, stock: 50, imageUrl: "https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?w=500&q=80" },
    { id: "item-2", vendorId: "vendor-1", name: "Cheese Sandwich", price: 80, isVeg: true, stock: 50, imageUrl: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=500&q=80" },
    { id: "item-3", vendorId: "vendor-1", name: "Veg Burger", price: 90, isVeg: true, stock: 40, imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&q=80" },
    { id: "item-4", vendorId: "vendor-2", name: "Orange Juice", price: 60, isVeg: true, stock: 50, imageUrl: "https://images.unsplash.com/photo-1613478223719-2ab802602423?w=500&q=80" },
    { id: "item-5", vendorId: "vendor-2", name: "Mango Shake", price: 70, isVeg: true, stock: 45, imageUrl: "https://images.unsplash.com/photo-1577805947697-89e18249d767?w=500&q=80" },
    { id: "item-6", vendorId: "vendor-3", name: "Samosa (2 pcs)", price: 30, isVeg: true, stock: 100, imageUrl: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=500&q=80" },
    { id: "item-7", vendorId: "vendor-3", name: "Veg Puff", price: 25, isVeg: true, stock: 80, imageUrl: "https://images.unsplash.com/photo-1619876850171-5f98f9e12b6b?w=500&q=80" },
    { id: "item-8", vendorId: "vendor-1", name: "Chocolate Shake", price: 75, isVeg: true, stock: 35, imageUrl: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=500&q=80" },
  ];

  await db.insert(vendorItems).values(itemsData);

  // Seed Mess Menu (7 days)
  console.log("Seeding mess menu...");
  const mealTypes = ["breakfast", "lunch", "snacks", "dinner"] as const;
  const foodItems = {
    breakfast: ["Masala Dosa", "Idli Sambar", "Poha", "Aloo Paratha", "Upma", "Puri Bhaji", "Bread Omelette"],
    lunch: ["Rajma Chawal", "Paneer Butter Masala", "Veg Biryani", "Dal Makhani", "Chole Bhature", "Mixed Veg", "Palak Paneer"],
    snacks: ["Samosa", "Veg Puff", "Sandwich", "Pakora", "Bread Pakora", "Cutlet", "Spring Roll"],
    dinner: ["Roti Sabzi", "Fried Rice", "Egg Curry", "Khichdi", "Pulao", "Dal Fry", "Veg Noodles"]
  };

  const today = new Date();
  const menuItems = [];

  for (let i = -1; i < 7; i++) {
    const date = addDays(today, i);
    mealTypes.forEach((type, index) => {
      const dayIndex = Math.abs(i) % foodItems[type].length;
      menuItems.push({
        id: `menu-${format(date, 'yyyy-MM-dd')}-${type}`,
        name: foodItems[type][dayIndex],
        date,
        mealType: type,
        description: "Served with accompaniments",
        isVeg: dayIndex % 3 !== 0,
        isHealthy: dayIndex % 2 === 0,
        isFavorite: dayIndex % 5 === 0,
        calories: 300 + Math.floor(Math.random() * 400),
        imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80",
      });
    });
  }

  await db.insert(messMenuItems).values(menuItems);

  console.log("✅ Database seeded successfully!");
  process.exit(0);
}

seed().catch((error) => {
  console.error("❌ Seeding failed:", error);
  process.exit(1);
});
