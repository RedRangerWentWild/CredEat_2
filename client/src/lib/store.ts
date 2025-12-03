import { create } from 'zustand';
import { subDays, addDays, format, isSameDay } from 'date-fns';

// --- Types ---
export type UserRole = 'admin' | 'student' | 'vendor';

export interface MessMenuItem {
  id: string;
  name: string;
  date: string; // ISO Date
  mealType: 'breakfast' | 'lunch' | 'snacks' | 'dinner';
  description: string;
  isVeg: boolean;
  isHealthy: boolean; // 🌿 badge
  isFavorite: boolean; // ❤️ badge
  calories: number;
  image: string;
  stock: number; // Legacy field for compatibility if needed, or for "extra" items
}

export interface Attendance {
  userId: string;
  date: string;
  mealType: 'breakfast' | 'lunch' | 'snacks' | 'dinner';
  status: 'eating' | 'skipped';
  creditEarned: number;
}

export interface VendorItem {
  id: string;
  vendorId: string;
  name: string;
  price: number; // In credits
  image: string;
  isVeg: boolean;
  category?: string; // For filtering
  stock: number; // For compatibility
}

export interface Vendor {
  id: string;
  name: string;
  rating: number;
  hygieneScore: number; // 0-100
  image: string;
}

export interface VendorOrder {
  id: string;
  userId: string;
  vendorId: string;
  items: { itemId: string; quantity: number; name: string; price: number }[];
  total: number;
  status: 'pending' | 'accepted' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  timestamp: string;
}

export interface Complaint {
  id: string;
  userId: string;
  type: 'hygiene' | 'quality' | 'safety' | 'other';
  subject: string;
  description: string;
  status: 'open' | 'in_progress' | 'resolved';
  date: string;
  image?: string;
}

export interface Transaction {
  id: string;
  type: 'earned' | 'spent';
  amount: number;
  description: string;
  date: string;
  expiryDate?: string;
}

// --- Mock Data ---
// ... (Keep previous mock data generators if possible, or inline simple ones) ...
const generateWeeklyMenu = (): MessMenuItem[] => {
  const meals = [];
  const mealTypes = ['breakfast', 'lunch', 'snacks', 'dinner'] as const;
  const today = new Date();
  
  const foodItems = {
    breakfast: ['Masala Dosa', 'Idli Sambar', 'Poha', 'Aloo Paratha'],
    lunch: ['Rajma Chawal', 'Paneer Butter Masala', 'Veg Biryani', 'Dal Makhani'],
    snacks: ['Samosa', 'Veg Puff', 'Sandwich', 'Pakora'],
    dinner: ['Roti Sabzi', 'Fried Rice', 'Egg Curry', 'Khichdi']
  };

  for (let i = 0; i < 7; i++) {
    const date = addDays(today, i);
    mealTypes.forEach(type => {
      meals.push({
        id: `meal-${format(date, 'yyyy-MM-dd')}-${type}`,
        name: foodItems[type][i % 4],
        date: date.toISOString(),
        mealType: type,
        description: 'Served with accompaniments',
        isVeg: i % 3 !== 0,
        isHealthy: i % 2 === 0,
        isFavorite: i % 5 === 0,
        calories: 300 + Math.floor(Math.random() * 400),
        image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80',
        stock: 100
      });
    });
  }
  return meals;
};

const MOCK_VENDORS: Vendor[] = [
  { id: 'v1', name: 'Campus Cafe', rating: 4.5, hygieneScore: 92, image: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=500&q=80' },
  { id: 'v2', name: 'Juice Junction', rating: 4.8, hygieneScore: 98, image: 'https://images.unsplash.com/photo-1603569283847-aa295f0d016a?w=500&q=80' },
  { id: 'v3', name: 'Spicy Corner', rating: 4.0, hygieneScore: 85, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&q=80' },
];

const MOCK_VENDOR_ITEMS: VendorItem[] = [
  { id: 'vi1', vendorId: 'v1', name: 'Cold Coffee', price: 50, isVeg: true, stock: 50, image: 'https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?w=500&q=80' },
  { id: 'vi2', vendorId: 'v1', name: 'Cheese Sandwich', price: 80, isVeg: true, stock: 50, image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=500&q=80' },
  { id: 'vi3', vendorId: 'v2', name: 'Orange Juice', price: 60, isVeg: true, stock: 50, image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=500&q=80' },
];

// --- Store ---

interface AppState {
  // User Context
  userRole: UserRole | null;
  setUserRole: (role: UserRole | null) => void;
  
  // Mess Data
  messMenu: MessMenuItem[];
  attendance: Attendance[];
  toggleAttendance: (date: string, mealType: Attendance['mealType']) => void;
  
  // Credits & Wallet
  credits: number;
  transactions: Transaction[];
  
  // Vendors & Orders
  vendors: Vendor[];
  vendorItems: VendorItem[];
  cart: { itemId: string; quantity: number }[];
  vendorOrders: VendorOrder[];
  
  // Actions
  addToCart: (itemId: string) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  placeVendorOrder: () => void;
  updateOrderStatus: (orderId: string, status: VendorOrder['status']) => void;

  // Complaints
  complaints: Complaint[];
  addComplaint: (data: Omit<Complaint, 'id' | 'date' | 'status'>) => void;

  // Stats
  impactStats: {
    foodSavedKg: number;
    mealsSkipped: number;
  };
}

export const useStore = create<AppState>((set, get) => ({
  userRole: null,
  setUserRole: (role) => set({ userRole: role }),

  messMenu: generateWeeklyMenu(),
  attendance: [],
  
  credits: 450,
  transactions: [
    { id: 't1', type: 'earned', amount: 50, description: 'Skipped Lunch (Yesterday)', date: subDays(new Date(), 1).toISOString() },
  ],
  
  vendors: MOCK_VENDORS,
  vendorItems: MOCK_VENDOR_ITEMS,
  cart: [],
  vendorOrders: [], // Start empty or add mocks
  
  complaints: [],
  impactStats: { foodSavedKg: 42.5, mealsSkipped: 128 },

  toggleAttendance: (date, mealType) => set((state) => {
    const existingIndex = state.attendance.findIndex(
      a => isSameDay(new Date(a.date), new Date(date)) && a.mealType === mealType
    );

    let newAttendance = [...state.attendance];
    let creditChange = 0;
    let newTransaction: Transaction | null = null;

    if (existingIndex >= 0) {
      const record = newAttendance[existingIndex];
      if (record.status === 'skipped') {
         creditChange = -50; 
         newTransaction = { id: `ref-${Date.now()}`, type: 'spent', amount: 50, description: `Reverted Skip: ${mealType}`, date: new Date().toISOString() };
      }
      newAttendance.splice(existingIndex, 1);
    } else {
      newAttendance.push({ userId: 'STU-001', date, mealType, status: 'skipped', creditEarned: 50 });
      creditChange = 50;
      newTransaction = { id: `earn-${Date.now()}`, type: 'earned', amount: 50, description: `Skipped: ${mealType}`, date: new Date().toISOString() };
    }

    return {
      attendance: newAttendance,
      credits: state.credits + creditChange,
      transactions: newTransaction ? [newTransaction, ...state.transactions] : state.transactions,
      impactStats: {
        ...state.impactStats,
        mealsSkipped: state.impactStats.mealsSkipped + (creditChange > 0 ? 1 : -1),
        foodSavedKg: state.impactStats.foodSavedKg + (creditChange > 0 ? 0.4 : -0.4)
      }
    };
  }),

  addToCart: (itemId) => set((state) => {
    const existing = state.cart.find(i => i.itemId === itemId);
    if (existing) {
      return { cart: state.cart.map(i => i.itemId === itemId ? { ...i, quantity: i.quantity + 1 } : i) };
    }
    return { cart: [...state.cart, { itemId, quantity: 1 }] };
  }),

  removeFromCart: (itemId) => set((state) => {
    const existing = state.cart.find(i => i.itemId === itemId);
    if (existing && existing.quantity > 1) {
      return { cart: state.cart.map(i => i.itemId === itemId ? { ...i, quantity: i.quantity - 1 } : i) };
    }
    return { cart: state.cart.filter(i => i.itemId !== itemId) };
  }),

  clearCart: () => set({ cart: [] }),

  placeVendorOrder: () => {
    const state = get();
    const total = state.cart.reduce((sum, item) => {
      const vItem = state.vendorItems.find(vi => vi.id === item.itemId);
      return sum + (vItem ? vItem.price * item.quantity : 0);
    }, 0);

    if (state.credits < total) return false;

    const newOrder: VendorOrder = {
      id: `ORD-${Math.floor(Math.random() * 10000)}`,
      userId: 'STU-001',
      vendorId: 'v1', // Simplified for now, assuming single vendor or first item's vendor
      items: state.cart.map(i => {
        const v = state.vendorItems.find(vi => vi.id === i.itemId)!;
        return { itemId: i.itemId, quantity: i.quantity, name: v.name, price: v.price };
      }),
      total,
      status: 'pending',
      timestamp: new Date().toISOString()
    };

    set({
      credits: state.credits - total,
      transactions: [{ id: `sp-${Date.now()}`, type: 'spent', amount: total, description: `Vendor Order #${newOrder.id}`, date: new Date().toISOString() }, ...state.transactions],
      vendorOrders: [newOrder, ...state.vendorOrders],
      cart: []
    });
    return true;
  },

  updateOrderStatus: (orderId, status) => set((state) => ({
    vendorOrders: state.vendorOrders.map(o => o.id === orderId ? { ...o, status } : o)
  })),

  addComplaint: (data) => set((state) => ({
    complaints: [{ 
      id: `cmp-${Date.now()}`, 
      userId: 'STU-001', 
      status: 'open', 
      date: new Date().toISOString(),
      ...data 
    }, ...state.complaints]
  }))
}));
