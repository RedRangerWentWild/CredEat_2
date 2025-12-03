import MobileLayout from "@/layouts/MobileLayout";
import { useStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ChefHat, CheckCircle2, Clock, Package } from "lucide-react";

export default function MobileOrders() {
  const { vendorOrders } = useStore();
  // Filter only active user orders (mocking userId check)
  const myOrders = vendorOrders.filter(o => o.userId === 'STU-001');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'ready': return 'bg-blue-100 text-blue-800';
      case 'preparing': return 'bg-yellow-100 text-yellow-800';
      case 'accepted': return 'bg-orange-100 text-orange-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="w-4 h-4" />;
      case 'preparing': return <ChefHat className="w-4 h-4" />;
      case 'ready': return <Package className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <MobileLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold font-heading mb-6">My Orders</h1>

        <div className="space-y-4">
          {myOrders.length === 0 ? (
             <div className="text-center py-12 text-muted-foreground">No active orders.</div>
          ) : (
            myOrders.map((order) => (
              <Card key={order.id} className="border-none shadow-sm">
                <CardContent className="p-5">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                        #{order.id.split('-')[1]}
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">{format(new Date(order.timestamp), 'PPp')}</p>
                        <h3 className="font-bold">Campus Cafe</h3>
                      </div>
                    </div>
                    <Badge variant="secondary" className={`gap-1 ${getStatusColor(order.status)}`}>
                      {getStatusIcon(order.status)}
                      <span className="capitalize">{order.status.replace('_', ' ')}</span>
                    </Badge>
                  </div>

                  <div className="space-y-2 mb-4 border-t border-dashed pt-3">
                    {order.items.map((item, i) => (
                      <div key={i} className="flex justify-between text-sm">
                        <span>{item.quantity}x {item.name}</span>
                        <span className="font-medium">{item.price * item.quantity} pts</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between items-center pt-3 border-t">
                    <span className="text-sm font-medium text-muted-foreground">Total Paid</span>
                    <span className="text-lg font-bold">{order.total} pts</span>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </MobileLayout>
  );
}
