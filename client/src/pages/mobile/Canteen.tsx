import MobileLayout from "@/layouts/MobileLayout";
import { useStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, Leaf, ShoppingBag } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function MobileCanteen() {
  const { vendors, vendorItems, addToCart, cart } = useStore();
  const { toast } = useToast();

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <MobileLayout>
      <div className="p-6 pb-24">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold font-heading">Campus Canteen</h1>
            <p className="text-muted-foreground text-sm">Spend your credits here</p>
          </div>
          <div className="relative">
            <Button size="icon" variant="outline" className="rounded-full">
              <ShoppingBag className="w-5 h-5" />
            </Button>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-primary text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">
                {cartCount}
              </span>
            )}
          </div>
        </div>

        {/* Vendors List */}
        <div className="space-y-8">
          {vendors.map((vendor) => (
            <div key={vendor.id}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <img src={vendor.image} alt={vendor.name} className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <h3 className="font-bold text-lg">{vendor.name}</h3>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1 text-yellow-600 font-medium"><Star className="w-3 h-3 fill-yellow-500" /> {vendor.rating}</span>
                      <span>•</span>
                      <span className="text-green-600">Hygiene: {vendor.hygieneScore}%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Items for this vendor */}
              <div className="grid grid-cols-2 gap-4">
                {vendorItems.filter(i => i.vendorId === vendor.id).map((item) => (
                  <Card key={item.id} className="overflow-hidden border-none shadow-sm hover:shadow-md transition-all">
                    <div className="h-24 relative">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <CardContent className="p-3">
                      <h4 className="font-medium text-sm line-clamp-1">{item.name}</h4>
                      <div className="flex justify-between items-center mt-2">
                        <span className="font-bold text-primary text-sm">{item.price} pts</span>
                        <Button 
                          size="sm" 
                          className="h-7 px-3 rounded-full text-xs"
                          onClick={() => {
                            addToCart(item.id);
                            toast({ title: "Added to cart", description: `${item.name} added.` });
                          }}
                        >
                          Add
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </MobileLayout>
  );
}
