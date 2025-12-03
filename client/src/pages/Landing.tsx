import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChefHat, Smartphone, ArrowRight } from "lucide-react";
import { useStore } from "@/lib/store";

export default function Landing() {
  const [, setLocation] = useLocation();
  const { setUserRole } = useStore();

  const handleRoleSelect = (role: 'admin' | 'student') => {
    setUserRole(role);
    if (role === 'admin') {
      setLocation('/admin/dashboard');
    } else {
      setLocation('/mobile/home');
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Abstract Background Shapes */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-500/10 blur-3xl" />

      <div className="text-center mb-12 z-10">
        <h1 className="text-6xl font-extrabold tracking-tight text-primary mb-4">CredEat</h1>
        <p className="text-xl text-muted-foreground max-w-md mx-auto">
          The smart mess management system for modern campuses.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 max-w-4xl w-full z-10">
        <Card 
          className="group hover:border-primary/50 transition-all duration-300 cursor-pointer hover:shadow-lg"
          onClick={() => handleRoleSelect('admin')}
        >
          <CardHeader className="text-center pt-10">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <ChefHat className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Admin Dashboard</CardTitle>
            <CardDescription>Manage orders, menu, stock, and complaints.</CardDescription>
          </CardHeader>
          <CardContent className="pb-10 flex justify-center">
            <Button variant="outline" className="group-hover:bg-primary group-hover:text-white transition-colors">
              Login as Admin <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </CardContent>
        </Card>

        <Card 
          className="group hover:border-blue-500/50 transition-all duration-300 cursor-pointer hover:shadow-lg"
          onClick={() => handleRoleSelect('student')}
        >
          <CardHeader className="text-center pt-10">
            <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <Smartphone className="w-8 h-8 text-blue-600" />
            </div>
            <CardTitle className="text-2xl">Student App</CardTitle>
            <CardDescription>Order food, check wallet, and track status.</CardDescription>
          </CardHeader>
          <CardContent className="pb-10 flex justify-center">
            <Button variant="outline" className="group-hover:bg-blue-600 group-hover:text-white transition-colors">
              Login as Student <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="mt-16 text-sm text-muted-foreground">
        <p>© 2025 CredEat Systems. Frontend Prototype.</p>
      </div>
    </div>
  );
}
