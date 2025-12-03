import MobileLayout from "@/layouts/MobileLayout";
import { useStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Check, X, Leaf, Heart, AlertCircle } from "lucide-react";
import { format, isSameDay, addDays } from "date-fns";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function MobileHome() {
  const { messMenu, attendance, toggleAttendance, credits } = useStore();
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Generate next 7 days for the calendar strip
  const dates = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i));

  const todaysMeals = messMenu.filter(m => isSameDay(new Date(m.date), selectedDate));

  const isSkipped = (date: string, type: any) => {
    return attendance.some(a => isSameDay(new Date(a.date), new Date(date)) && a.mealType === type && a.status === 'skipped');
  };

  const handleToggle = (meal: any) => {
    toggleAttendance(meal.date, meal.mealType);
    const skipping = !isSkipped(meal.date, meal.mealType);
    toast({
      title: skipping ? "Meal Skipped" : "Meal Opted-In",
      description: skipping ? "You earned 50 credits!" : "Attendance confirmed.",
      variant: skipping ? "default" : "default",
    });
  };

  return (
    <MobileLayout>
      {/* Header */}
      <div className="bg-background sticky top-0 z-30 pb-4 border-b">
        <div className="px-6 pt-6 pb-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-heading font-bold">Mess Menu</h1>
            <p className="text-muted-foreground text-sm">Plan your meals & earn credits</p>
          </div>
          <div className="bg-primary/10 text-primary px-3 py-1.5 rounded-full font-bold text-sm flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            {credits} pts
          </div>
        </div>

        {/* Calendar Strip */}
        <div className="flex gap-3 overflow-x-auto px-6 pb-2 scrollbar-hide">
          {dates.map((date) => {
            const isSelected = isSameDay(date, selectedDate);
            return (
              <button
                key={date.toISOString()}
                onClick={() => setSelectedDate(date)}
                className={`flex flex-col items-center justify-center min-w-[4rem] h-16 rounded-xl transition-all border ${
                  isSelected 
                    ? 'bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20' 
                    : 'bg-card text-muted-foreground border-border'
                }`}
              >
                <span className="text-xs font-medium uppercase">{format(date, 'EEE')}</span>
                <span className="text-lg font-bold">{format(date, 'd')}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Meals List */}
      <div className="p-6 space-y-6">
        {todaysMeals.map((meal) => {
          const skipped = isSkipped(meal.date, meal.mealType);
          
          return (
            <Card key={meal.id} className={`overflow-hidden border-none shadow-md transition-all ${skipped ? 'opacity-70 grayscale-[0.5]' : ''}`}>
              <div className="relative h-32">
                <img src={meal.image} alt={meal.name} className="w-full h-full object-cover" />
                <div className="absolute top-3 left-3 flex gap-2">
                   <Badge className="bg-white/90 text-black hover:bg-white uppercase text-[10px] font-bold tracking-wider shadow-sm">
                     {meal.mealType}
                   </Badge>
                   {meal.isHealthy && <Badge className="bg-green-100 text-green-800 hover:bg-green-100"><Leaf className="w-3 h-3 mr-1"/> Healthy</Badge>}
                   {meal.isFavorite && <Badge className="bg-red-100 text-red-800 hover:bg-red-100"><Heart className="w-3 h-3 mr-1 fill-red-800"/> Fav</Badge>}
                </div>
              </div>
              
              <CardContent className="p-5">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold font-heading">{meal.name}</h3>
                    <p className="text-muted-foreground text-sm mt-1">{meal.description}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                       <span>{meal.calories} kcal</span>
                       <span>•</span>
                       <span className={meal.isVeg ? "text-green-600" : "text-red-600"}>{meal.isVeg ? "Vegetarian" : "Non-Veg"}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-muted/50 p-1 rounded-xl flex relative">
                   {/* Selection Toggle */}
                   <div className="absolute inset-y-1 w-1/2 bg-white rounded-lg shadow-sm transition-all duration-300 ease-out" 
                        style={{ transform: skipped ? 'translateX(100%)' : 'translateX(0%)' }} 
                   />
                   
                   <button 
                     onClick={() => skipped && handleToggle(meal)}
                     className={`flex-1 py-3 text-sm font-medium relative z-10 flex items-center justify-center gap-2 transition-colors ${!skipped ? 'text-primary font-bold' : 'text-muted-foreground'}`}
                   >
                     <Check className="w-4 h-4" /> I'm Eating
                   </button>
                   
                   <button 
                      onClick={() => !skipped && handleToggle(meal)}
                      className={`flex-1 py-3 text-sm font-medium relative z-10 flex items-center justify-center gap-2 transition-colors ${skipped ? 'text-red-500 font-bold' : 'text-muted-foreground'}`}
                   >
                     <X className="w-4 h-4" /> Skip (+50 pts)
                   </button>
                </div>
              </CardContent>
            </Card>
          );
        })}
        
        {todaysMeals.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <AlertCircle className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p>No menu updated for this day yet.</p>
            </div>
        )}
      </div>
    </MobileLayout>
  );
}
