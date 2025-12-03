// Replit Auth integration - Authentication-aware routing
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";

// Admin Pages
import AdminDashboard from "@/pages/admin/Dashboard";
import AdminOrders from "@/pages/admin/Orders";
import AdminMenu from "@/pages/admin/Menu";
import AdminComplaints from "@/pages/admin/Complaints";
import AdminAnalytics from "@/pages/admin/Analytics";

// Mobile Pages
import MobileHome from "@/pages/mobile/Home";
import MobileCanteen from "@/pages/mobile/Canteen";
import MobileCart from "@/pages/mobile/Cart";
import MobileProfile from "@/pages/mobile/Profile";
import MobileOrders from "@/pages/mobile/Orders";

function Router() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Switch>
        <Route path="/" component={Landing} />
        <Route component={Landing} />
      </Switch>
    );
  }

  // Redirect based on user role
  const isAdmin = user?.role === "admin";

  return (
    <Switch>
      {/* Redirect root based on role */}
      <Route path="/">
        {() => {
          window.location.href = isAdmin ? "/admin/dashboard" : "/mobile/home";
          return null;
        }}
      </Route>

      {/* Admin Routes */}
      {isAdmin && (
        <>
          <Route path="/admin/dashboard" component={AdminDashboard} />
          <Route path="/admin/orders" component={AdminOrders} />
          <Route path="/admin/menu" component={AdminMenu} />
          <Route path="/admin/complaints" component={AdminComplaints} />
          <Route path="/admin/analytics" component={AdminAnalytics} />
        </>
      )}

      {/* Mobile App Routes (for students) */}
      {!isAdmin && (
        <>
          <Route path="/mobile/home" component={MobileHome} />
          <Route path="/mobile/canteen" component={MobileCanteen} />
          <Route path="/mobile/cart" component={MobileCart} />
          <Route path="/mobile/profile" component={MobileProfile} />
          <Route path="/mobile/orders" component={MobileOrders} />
        </>
      )}

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
        <Sonner />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
