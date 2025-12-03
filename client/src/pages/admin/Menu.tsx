import AdminLayout from "@/layouts/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useStore, MessMenuItem } from "@/lib/store";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Plus, Search, Edit2, Leaf, Heart } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";

export default function AdminMenu() {
  const { messMenu } = useStore();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredMenu = messMenu.filter(item => item.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <AdminLayout title="Mess Menu Management">
      <div className="flex justify-between items-center mb-8">
        <div className="relative max-w-md w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input 
            placeholder="Search items..." 
            className="pl-10 bg-white"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" /> Add New Meal
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMenu.map((item) => (
          <Card key={item.id} className="overflow-hidden group hover:shadow-md transition-all">
            <div className="relative h-40">
              <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
              <div className="absolute top-2 right-2 flex gap-1">
                 {item.isHealthy && <Badge className="bg-green-500 hover:bg-green-600"><Leaf className="w-3 h-3 mr-1"/> Healthy</Badge>}
                 {item.isFavorite && <Badge className="bg-red-500 hover:bg-red-600"><Heart className="w-3 h-3 mr-1 fill-white"/> Fav</Badge>}
              </div>
              <div className="absolute bottom-2 left-2 bg-black/60 text-white px-2 py-1 rounded text-xs">
                {format(new Date(item.date), 'EEE, MMM d')} • {item.mealType}
              </div>
            </div>
            <CardContent className="p-5">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-bold text-lg">{item.name}</h3>
                  <p className="text-sm text-muted-foreground capitalize">{item.calories} cal</p>
                </div>
              </div>
              
              <div className="flex items-center justify-between mt-6 pt-4 border-t">
                <div className="flex items-center gap-2">
                   <Switch checked={true} />
                   <Label className="text-xs text-muted-foreground">Active</Label>
                </div>
                <Button variant="outline" size="sm">
                  <Edit2 className="w-4 h-4 mr-2" /> Edit
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </AdminLayout>
  );
}
