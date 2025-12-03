import { create } from 'zustand';
import { subDays, format, addDays } from 'date-fns';

// --- Types ---
export type UserRole = 'admin' | 'student';

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: 'breakfast' | 'lunch' | 'snacks' | 'dinner';
  image: string;
  isVeg: boolean;
  calories?: number;
}

export interface Order {
  id: string;
  userId: string;
  items: { itemId: string; quantity: number; name: string; price: number }[];
  total: number;
  status: 'pending' | 'accepted' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  timestamp: string;
  messId: string;
}

export interface Complaint {
  id: string;
  userId: string;
  subject: string;
  description: string;
  status: 'open' | 'in_progress' | 'resolved';
  date: string;
}

export interface WalletTransaction {
  id: string;
  type: 'credit' | 'debit';
  amount: number;
  description: string;
  date: string;
}

// --- Mock Data ---
export const MOCK_MENU: MenuItem[] = [
  { id: '1', name: 'Paneer Butter Masala', price: 120, stock: 45, category: 'lunch', isVeg: true, image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=500&q=80', calories: 450 },
  { id: '2', name: 'Chicken Biryani', price: 180, stock: 30, category: 'lunch', isVeg: false, image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500&q=80', calories: 600 },
  { id: '3', name: 'Masala Dosa', price: 60, stock: 50, category: 'breakfast', isVeg: true, image: 'https://images.unsplash.com/photo-1589301760576-416ccd542f31?w=500&q=80', calories: 320 },
  { id: '4', name: 'Veg Fried Rice', price: 90, stock: 40, category: 'dinner', isVeg: true, image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500&q=80', calories: 400 },
  { id: '5', name: 'Samosa (2 pcs)', price: 30, stock: 100, category: 'snacks', isVeg: true, image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=500&q=80', calories: 250 },
  { id: '6', name: 'Egg Curry', price: 100, stock: 25, category: 'dinner', isVeg: false, image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=500&q=80', calories: 350 },
];

const generateMockOrders = (): Order[] => {
  const statuses: Order['status'][] = ['completed', 'ready', 'preparing', 'accepted', 'pending'];
  return Array.from({ length: 15 }).map((_, i) => ({
    id: `ORD-${1000 + i}`,
    userId: 'STU-001',
    items: [
      { 
        itemId: MOCK_MENU[i % MOCK_MENU.length].id, 
        quantity: 1, 
        name: MOCK_MENU[i % MOCK_MENU.length].name, 
        price: MOCK_MENU[i % MOCK_MENU.length].price 
      }
    ],
    total: MOCK_MENU[i % MOCK_MENU.length].price,
    status: statuses[i % statuses.length],
    timestamp: subDays(new Date(), i % 5).toISOString(),
    messId: 'MESS-A',
  }));
};

const generateMockComplaints = (): Complaint[] => [
  { id: 'CMP-001', userId: 'STU-001', subject: 'Cold Food', description: 'The rice served today was cold.', status: 'open', date: new Date().toISOString() },
  { id: 'CMP-002', userId: 'STU-003', subject: 'Hygiene Issue', description: 'Found a hair in the dal.', status: 'in_progress', date: subDays(new Date(), 2).toISOString() },
  { id: 'CMP-003', userId: 'STU-005', subject: 'Late Service', description: 'Dinner was served 30 mins late.', status: 'resolved', date: subDays(new Date(), 5).toISOString() },
];

// --- Store ---
interface AppState {
  // User
  userRole: UserRole | null;
  setUserRole: (role: UserRole | null) => void;
  
  // Data
  menu: MenuItem[];
  orders: Order[];
  complaints: Complaint[];
  walletBalance: number;
  transactions: WalletTransaction[];
  
  // Cart
  cart: { itemId: string; quantity: number }[];
  addToCart: (itemId: string) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  
  // Actions
  placeOrder: () => void;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  addComplaint: (complaint: Omit<Complaint, 'id' | 'date' | 'status'>) => void;
}

export const useStore = create<AppState>((set, get) => ({
  userRole: null,
  setUserRole: (role) => set({ userRole: role }),
  
  menu: MOCK_MENU,
  orders: generateMockOrders(),
  complaints: generateMockComplaints(),
  walletBalance: 2500,
  transactions: [
    { id: 'TXN-1', type: 'credit', amount: 3000, description: 'Monthly Top-up', date: subDays(new Date(), 10).toISOString() },
    { id: 'TXN-2', type: 'debit', amount: 120, description: 'Order #ORD-1000', date: subDays(new Date(), 1).toISOString() },
  ],
  
  cart: [],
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
  
  placeOrder: () => set((state) => {
    const total = state.cart.reduce((sum, item) => {
      const menuItem = state.menu.find(m => m.id === item.itemId);
      return sum + (menuItem ? menuItem.price * item.quantity : 0);
    }, 0);
    
    if (total > state.walletBalance) {
      alert('Insufficient Balance!');
      return {};
    }

    const newOrder: Order = {
      id: `ORD-${Math.floor(Math.random() * 10000)}`,
      userId: 'STU-001',
      items: state.cart.map(i => {
        const m = state.menu.find(x => x.id === i.itemId)!;
        return { itemId: i.itemId, quantity: i.quantity, name: m.name, price: m.price };
      }),
      total,
      status: 'pending',
      timestamp: new Date().toISOString(),
      messId: 'MESS-A'
    };

    return {
      orders: [newOrder, ...state.orders],
      walletBalance: state.walletBalance - total,
      cart: [],
      transactions: [
        { id: `TXN-${Date.now()}`, type: 'debit', amount: total, description: `Order #${newOrder.id}`, date: new Date().toISOString() },
        ...state.transactions
      ]
    };
  }),
  
  updateOrderStatus: (orderId, status) => set((state) => ({
    orders: state.orders.map(o => o.id === orderId ? { ...o, status } : o)
  })),

  addComplaint: (data) => set((state) => ({
    complaints: [{ 
      id: `CMP-${Date.now()}`, 
      userId: 'STU-001', 
      status: 'open', 
      date: new Date().toISOString(),
      ...data 
    }, ...state.complaints]
  }))
}));
