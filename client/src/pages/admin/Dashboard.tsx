import AdminLayout from "@/layouts/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Utensils, Users, AlertCircle, Leaf, TrendingUp } from "lucide-react";
import { useStore } from "@/lib/store";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const data = [
  { name: "Mon", wasted: 12, saved: 45 },
  { name: "Tue", wasted: 8, saved: 52 },
  { name: "Wed", wasted: 15, saved: 38 },
  { name: "Thu", wasted: 10, saved: 60 },
  { name: "Fri", wasted: 5, saved: 75 },
  { name: "Sat", wasted: 20, saved: 30 },
  { name: "Sun", wasted: 18, saved: 35 },
];

export default function AdminDashboard() {
  const { complaints, impactStats } = useStore();
  const activeComplaints = complaints.filter(c => c.status !== 'resolved').length;

  return (
    <AdminLayout title="Dashboard & Impact">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="bg-primary text-primary-foreground border-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium opacity-90">Food Saved</CardTitle>
            <Leaf className="h-4 w-4 text-white" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{impactStats.foodSavedKg} kg</div>
            <p className="text-xs opacity-80 mt-1">This week's impact</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Meals Skipped</CardTitle>
            <Users className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{impactStats.mealsSkipped}</div>
            <p className="text-xs text-muted-foreground">Pre-informed absences</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Complaints</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeComplaints}</div>
            <p className="text-xs text-muted-foreground">Requires resolution</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Credits Issued</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{impactStats.mealsSkipped * 50} pts</div>
            <p className="text-xs text-muted-foreground">Value created for vendors</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Wastage vs Saved Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorSaved" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}kg`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Area type="monotone" dataKey="saved" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorSaved)" name="Food Saved (kg)" />
                  <Area type="monotone" dataKey="wasted" stroke="#ef4444" strokeWidth={2} fillOpacity={0.1} fill="#ef4444" name="Wastage (kg)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Vendors</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { name: "Campus Cafe", count: 4500, rating: 4.5 },
                { name: "Juice Junction", count: 3200, rating: 4.8 },
                { name: "Spicy Corner", count: 2100, rating: 4.0 },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold">
                      {i + 1}
                    </div>
                    <div>
                      <span className="font-medium text-sm block">{item.name}</span>
                      <span className="text-xs text-muted-foreground flex items-center gap-1"><Star className="w-3 h-3 fill-yellow-500 text-yellow-500"/> {item.rating}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-sm">{item.count} pts</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}

import { Star } from "lucide-react";
