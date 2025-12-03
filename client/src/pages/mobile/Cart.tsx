import MobileLayout from "@/layouts/MobileLayout";
import { useStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2, CreditCard, ArrowRight, Wallet } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";

export default function MobileCart() {
  const { cart, vendorItems, removeFromCart, addToCart, placeVendorOrder, credits } = useStore();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const cartItems = cart.map(item => {
    const vItem = vendorItems.find(m => m.id === item.itemId);
    return { ...vItem!, quantity: item.quantity };
  });

  const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleOrder = () => {
    if (total > credits) {
      toast({ variant: "destructive", title: "Insufficient Credits", description: "Skipping more meals to earn credits." });
      return;
    }
    placeVendorOrder();
    toast({ title: "Order Placed!", description: "Pick up from the counter when ready." });
    setLocation('/mobile/orders');
  };

  return (
    <MobileLayout>
       <div className="p-6">
        <h1 className="text-2xl font-bold font-heading mb-6">Your Cart</h1>

        {cart.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[60vh] text-center">
            <div className="w-32 h-32 bg-muted rounded-full flex items-center justify-center mb-6">
              <CreditCard className="w-12 h-12 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Your cart is empty</h3>
            <p className="text-muted-foreground mb-8">Add some items from the canteen.</p>
            <Link href="/mobile/canteen">
              <Button className="rounded-full px-8">Go to Canteen</Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-4 mb-24">
              {cartItems.map((item) => (
                <Card key={item.id} className="border-none shadow-sm">
                  <CardContent className="p-4 flex gap-4 items-center">
                    <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded-lg" />
                    <div className="flex-1">
                      <h3 className="font-bold">{item.name}</h3>
                      <p className="text-sm text-muted-foreground mb-2">{item.price} pts</p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center bg-muted rounded-lg h-8">
                          <button 
                            className="w-8 h-full flex items-center justify-center hover:bg-muted-foreground/10 rounded-l-lg"
                            onClick={() => removeFromCart(item.id)}
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                          <button 
                            className="w-8 h-full flex items-center justify-center hover:bg-muted-foreground/10 rounded-r-lg"
                            onClick={() => addToCart(item.id)}
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="font-bold">{item.price * item.quantity} pts</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Bottom Sheet */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-6 pb-24 mobile-container mx-auto shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
              <div className="flex justify-between items-center mb-4">
                <span className="text-muted-foreground">Total Cost</span>
                <span className="text-2xl font-bold">{total} pts</span>
              </div>
              
              <Button 
                className="w-full h-14 text-lg rounded-xl shadow-lg shadow-primary/25 flex items-center justify-between px-6 group"
                onClick={handleOrder}
              >
                <span>Pay with Credits</span>
                <div className="flex items-center gap-2">
                   <Wallet className="w-4 h-4 opacity-80" />
                   <span className="text-sm font-normal opacity-80">Bal: {credits}</span>
                   <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                </div>
              </Button>
            </div>
          </>
        )}
       </div>
    </MobileLayout>
  );
}
