// Replit Auth integration - Login with Google, GitHub, Apple, X, or email/password
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChefHat, Leaf, LogIn } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Abstract Background Shapes */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-green-500/10 blur-3xl" />

      <div className="text-center mb-12 z-10">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center">
            <Leaf className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-6xl font-extrabold tracking-tight text-primary">CredEat</h1>
        </div>
        <p className="text-xl text-muted-foreground max-w-md mx-auto mb-2">
          Smart mess management for modern campuses
        </p>
        <p className="text-sm text-muted-foreground max-w-lg mx-auto">
          Reduce food waste, earn credits, and enjoy flexible dining options.
        </p>
      </div>

      <div className="max-w-md w-full z-10 space-y-6">
        <Card className="border-2 border-primary/20 shadow-xl">
          <CardHeader className="text-center pb-4">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
              <ChefHat className="w-6 h-6 text-primary" />
            </div>
            <CardTitle className="text-2xl">Welcome to CredEat</CardTitle>
            <CardDescription>Sign in to continue to your dashboard</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <a href="/api/login" className="block">
              <Button className="w-full h-12 text-base font-semibold rounded-xl shadow-lg shadow-primary/20">
                <LogIn className="mr-2 w-5 h-5" /> Sign in with Google
              </Button>
            </a>
            <p className="text-xs text-center text-muted-foreground">
              You can also sign in with GitHub, Apple, X, or email
            </p>
          </CardContent>
        </Card>

        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="bg-card p-4 rounded-xl border">
            <div className="text-2xl font-bold text-primary">42.5 kg</div>
            <div className="text-xs text-muted-foreground mt-1">Food Saved</div>
          </div>
          <div className="bg-card p-4 rounded-xl border">
            <div className="text-2xl font-bold text-green-600">128</div>
            <div className="text-xs text-muted-foreground mt-1">Meals Skipped</div>
          </div>
          <div className="bg-card p-4 rounded-xl border">
            <div className="text-2xl font-bold text-blue-600">89%</div>
            <div className="text-xs text-muted-foreground mt-1">Participation</div>
          </div>
        </div>
      </div>

      <div className="mt-16 text-sm text-muted-foreground z-10">
        <p>© 2025 CredEat. Reducing waste, one meal at a time.</p>
      </div>
    </div>
  );
}
