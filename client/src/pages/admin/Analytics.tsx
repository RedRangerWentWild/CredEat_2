import AdminLayout from "@/layouts/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie, Cell } from "recharts";

const dailyData = [
  { name: "Mon", revenue: 4000, orders: 24 },
  { name: "Tue", revenue: 3000, orders: 13 },
  { name: "Wed", revenue: 2000, orders: 98 },
  { name: "Thu", revenue: 2780, orders: 39 },
  { name: "Fri", revenue: 1890, orders: 48 },
  { name: "Sat", revenue: 2390, orders: 38 },
  { name: "Sun", revenue: 3490, orders: 43 },
];

const categoryData = [
  { name: "Lunch", value: 400 },
  { name: "Dinner", value: 300 },
  { name: "Snacks", value: 300 },
  { name: "Breakfast", value: 200 },
];

const COLORS = ['hsl(var(--primary))', '#0088FE', '#00C49F', '#FFBB28'];

export default function AdminAnalytics() {
  return (
    <AdminLayout title="Analytics & Reports">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Weekly Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} />
                  <Tooltip 
                    cursor={{ fill: 'hsl(var(--muted))' }}
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                  />
                  <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Orders by Category</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Peak Hours Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] w-full flex items-end justify-between gap-2">
              {[30, 50, 40, 20, 80, 95, 60, 40, 20, 10, 30, 50].map((h, i) => (
                <div key={i} className="flex-1 flex flex-col justify-end items-center group">
                  <div 
                    className="w-full bg-primary/20 group-hover:bg-primary transition-colors rounded-t-md" 
                    style={{ height: `${h}%` }}
                  ></div>
                  <span className="text-[10px] text-muted-foreground mt-2">{8 + i}:00</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
