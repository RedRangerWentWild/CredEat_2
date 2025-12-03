import AdminLayout from "@/layouts/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useStore } from "@/lib/store";
import { format } from "date-fns";
import { Check, Clock, X, ChefHat } from "lucide-react";

export default function AdminOrders() {
  const { vendorOrders, updateOrderStatus } = useStore();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'ready': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'preparing': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'accepted': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const filteredOrders = (statusGroup: string) => {
    if (statusGroup === 'active') return vendorOrders.filter(o => ['pending', 'accepted', 'preparing', 'ready'].includes(o.status));
    if (statusGroup === 'completed') return vendorOrders.filter(o => o.status === 'completed');
    return vendorOrders;
  };

  return (
    <AdminLayout title="Vendor Order Queue">
      <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-3">
        <ChefHat className="text-yellow-600 w-6 h-6" />
        <div>
           <h3 className="font-bold text-yellow-800">Vendor View Mode</h3>
           <p className="text-sm text-yellow-700">This page mimics what the "Campus Cafe" vendor would see.</p>
        </div>
      </div>

      <Tabs defaultValue="active" className="w-full">
        <TabsList className="mb-8 w-full justify-start bg-transparent border-b rounded-none h-12 p-0">
          <TabsTrigger value="active" className="data-[state=active]:border-primary data-[state=active]:text-primary border-b-2 border-transparent rounded-none px-6 h-full">Active Orders</TabsTrigger>
          <TabsTrigger value="completed" className="data-[state=active]:border-primary data-[state=active]:text-primary border-b-2 border-transparent rounded-none px-6 h-full">History</TabsTrigger>
        </TabsList>

        {['active', 'completed'].map((tab) => (
          <TabsContent key={tab} value={tab} className="mt-0">
            <div className="grid gap-4">
              {filteredOrders(tab).length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">No orders found in queue.</div>
              ) : (
                filteredOrders(tab).map((order) => (
                  <Card key={order.id} className="overflow-hidden">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between p-6 gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                          #{order.id.split('-')[1]}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-lg">{order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}</h3>
                          </div>
                          <p className="text-sm text-muted-foreground flex items-center gap-2">
                            <Clock className="w-3 h-3" /> {format(new Date(order.timestamp), 'hh:mm a, MMM d')}
                            <span className="mx-1">•</span>
                            Ordered by {order.userId}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-6 ml-auto">
                         <div className="text-right mr-4">
                            <div className="font-bold text-lg">{order.total} pts</div>
                            <Badge variant="outline" className={`capitalize ${getStatusColor(order.status)}`}>
                              {order.status.replace('_', ' ')}
                            </Badge>
                         </div>

                        {order.status === 'pending' && (
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => updateOrderStatus(order.id, 'cancelled')}>
                              Reject
                            </Button>
                            <Button size="sm" onClick={() => updateOrderStatus(order.id, 'accepted')}>
                              Accept
                            </Button>
                          </div>
                        )}
                        
                        {order.status === 'accepted' && (
                          <Button size="sm" onClick={() => updateOrderStatus(order.id, 'preparing')}>
                            Start Cooking
                          </Button>
                        )}

                        {order.status === 'preparing' && (
                          <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={() => updateOrderStatus(order.id, 'ready')}>
                            Mark Ready
                          </Button>
                        )}

                        {order.status === 'ready' && (
                          <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => updateOrderStatus(order.id, 'completed')}>
                            Complete
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </AdminLayout>
  );
}
