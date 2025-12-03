import AdminLayout from "@/layouts/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useStore } from "@/lib/store";
import { format } from "date-fns";
import { AlertCircle, CheckCircle, Clock } from "lucide-react";

export default function AdminComplaints() {
  const { complaints } = useStore();

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'in_progress': return <Clock className="w-5 h-5 text-yellow-500" />;
      default: return <AlertCircle className="w-5 h-5 text-red-500" />;
    }
  };

  return (
    <AdminLayout title="Complaints & Feedback">
      <div className="grid gap-4">
        {complaints.map((complaint) => (
          <Card key={complaint.id} className="hover:bg-muted/20 transition-colors">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="mt-1">
                  {getStatusIcon(complaint.status)}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                       <h3 className="font-bold text-lg">{complaint.subject}</h3>
                       <p className="text-sm text-muted-foreground">From {complaint.userId} • {format(new Date(complaint.date), 'PPp')}</p>
                    </div>
                    <Badge variant="outline" className="capitalize">{complaint.status.replace('_', ' ')}</Badge>
                  </div>
                  <p className="text-foreground/80 mb-4 bg-muted/50 p-3 rounded-md border">
                    {complaint.description}
                  </p>
                  
                  <div className="flex gap-2 justify-end">
                    {complaint.status !== 'resolved' && (
                      <>
                         <Button variant="outline" size="sm">Reply</Button>
                         <Button size="sm">Resolve</Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </AdminLayout>
  );
}
