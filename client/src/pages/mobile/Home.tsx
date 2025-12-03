import MobileLayout from "@/layouts/MobileLayout";
import { useStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, Plus, Minus, Wallet } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function MobileHome() {
  const { menu, cart, addToCart, removeFromCart, walletBalance } = useStore();
  const { toast } = useToast();
  const [category, setCategory] = useState<'all' | 'breakfast' | 'lunch' | 'snacks' | 'dinner'>('all');

  const filteredMenu = category === 'all' ? menu : menu.filter(m => m.category === category);

  const getItemQuantity = (id: string) => {
    return cart.find(i => i.itemId === id)?.quantity || 0;
  };

  return (
    <MobileLayout>
      {/* Header */}
      <div className="bg-primary px-6 pt-12 pb-24 rounded-b-[2.5rem] shadow-lg relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <div className="relative z-10 flex justify-between items-center mb-6">
          <div>
            <h1 className="text-white text-2xl font-bold">Hey, Student! 👋</h1>
            <p className="text-primary-foreground/80 text-sm">Hungry? Let's get some food.</p>
          </div>
          <div className="bg-white/20 backdrop-blur-md p-2 rounded-xl flex items-center gap-2">
            <Wallet className="text-white w-4 h-4" />
            <span className="text-white font-bold text-sm">₹{walletBalance}</span>
          </div>
        </div>
        
        {/* Search Bar */}
        <div className="relative z-10">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input 
              className="bg-white border-none pl-10 h-12 rounded-xl shadow-sm text-foreground placeholder:text-muted-foreground/70" 
              placeholder="Search for biryani, dosa..." 
            />
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="px-6 -mt-8 relative z-20 mb-6">
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {['all', 'breakfast', 'lunch', 'snacks', 'dinner'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat as any)}
              className={`px-4 py-2 rounded-full text-xs font-bold capitalize whitespace-nowrap shadow-sm transition-all
                ${category === cat ? 'bg-foreground text-background scale-105' : 'bg-white text-foreground'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Grid */}
      <div className="px-6 pb-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-lg">Popular Items</h2>
          <span className="text-xs text-primary font-medium">View All</span>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {filteredMenu.map((item) => {
            const qty = getItemQuantity(item.id);
            return (
              <Card key={item.id} className="overflow-hidden border-none shadow-md rounded-2xl">
                <CardContent className="p-0 flex h-32">
                  <div className="w-32 h-full relative">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    {item.isVeg ? (
                      <div className="absolute top-2 left-2 w-4 h-4 rounded-sm border border-green-600 flex items-center justify-center bg-white/90">
                        <div className="w-2 h-2 rounded-full bg-green-600"></div>
                      </div>
                    ) : (
                      <div className="absolute top-2 left-2 w-4 h-4 rounded-sm border border-red-600 flex items-center justify-center bg-white/90">
                        <div className="w-2 h-2 rounded-full bg-red-600"></div>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <h3 className="font-bold text-sm line-clamp-1">{item.name}</h3>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{item.calories} cal • {item.category}</p>
                    </div>
                    
                    <div className="flex items-center justify-between mt-2">
                      <div className="font-extrabold text-lg">₹{item.price}</div>
                      
                      {qty === 0 ? (
                        <Button 
                          size="sm" 
                          className="h-8 px-4 rounded-lg bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20"
                          onClick={() => {
                            addToCart(item.id);
                            toast({ title: "Added to cart", description: `${item.name} added.` });
                          }}
                        >
                          ADD
                        </Button>
                      ) : (
                        <div className="flex items-center bg-muted rounded-lg h-8">
                          <button 
                            className="w-8 h-full flex items-center justify-center hover:bg-muted-foreground/10 rounded-l-lg text-foreground"
                            onClick={() => removeFromCart(item.id)}
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-6 text-center text-sm font-bold">{qty}</span>
                          <button 
                            className="w-8 h-full flex items-center justify-center hover:bg-muted-foreground/10 rounded-r-lg text-primary"
                            onClick={() => addToCart(item.id)}
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </MobileLayout>
  );
}
