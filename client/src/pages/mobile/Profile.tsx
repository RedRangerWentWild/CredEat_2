import MobileLayout from "@/layouts/MobileLayout";
import { useStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Wallet, History, Settings, LogOut, CreditCard, Plus } from "lucide-react";
import { format } from "date-fns";
import { Link, useLocation } from "wouter";

export default function MobileProfile() {
  const { walletBalance, transactions, setUserRole } = useStore();
  const [, setLocation] = useLocation();

  return (
    <MobileLayout>
      <div className="bg-primary/10 px-6 pt-12 pb-8 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <Avatar className="w-20 h-20 border-4 border-white shadow-lg">
            <AvatarImage src="https://github.com/shadcn.png" />
            <AvatarFallback>ST</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-2xl font-bold">Student Name</h1>
            <p className="text-muted-foreground">B.Tech - CS • Year 3</p>
            <p className="text-xs text-muted-foreground mt-1">ID: STU-001</p>
          </div>
        </div>

        <Card className="bg-primary text-primary-foreground border-none shadow-lg">
          <CardContent className="p-6 flex justify-between items-center">
            <div>
              <p className="text-primary-foreground/80 text-sm font-medium mb-1">Wallet Balance</p>
              <h2 className="text-3xl font-bold">₹{walletBalance}</h2>
            </div>
            <Button variant="secondary" size="icon" className="h-12 w-12 rounded-full shadow-md">
              <Plus className="w-6 h-6 text-primary" />
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="px-6 space-y-6">
        <div>
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <History className="w-4 h-4" /> Recent Transactions
          </h3>
          <div className="space-y-3">
            {transactions.slice(0, 5).map((txn) => (
              <div key={txn.id} className="flex items-center justify-between bg-white p-3 rounded-xl border shadow-sm">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${txn.type === 'credit' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                    {txn.type === 'credit' ? <CreditCard className="w-5 h-5" /> : <Wallet className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{txn.description}</p>
                    <p className="text-xs text-muted-foreground">{format(new Date(txn.date), 'PP')}</p>
                  </div>
                </div>
                <span className={`font-bold ${txn.type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>
                  {txn.type === 'credit' ? '+' : '-'}₹{txn.amount}
                </span>
              </div>
            ))}
          </div>
        </div>
        
        <div className="grid gap-2">
          <Button variant="outline" className="w-full justify-start h-12 text-base font-normal">
            <Settings className="mr-3 w-5 h-5 text-muted-foreground" /> Settings
          </Button>
          <Link href="/">
            <Button variant="ghost" className="w-full justify-start h-12 text-base font-normal text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => setUserRole(null)}>
              <LogOut className="mr-3 w-5 h-5" /> Logout
            </Button>
          </Link>
        </div>
      </div>
    </MobileLayout>
  );
}
