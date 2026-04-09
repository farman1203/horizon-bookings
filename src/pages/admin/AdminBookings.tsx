import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";

const AdminBookings = () => {
  const [bookings, setBookings] = useState<any[]>([]);

  const load = async () => {
    const { data } = await supabase
      .from("bookings")
      .select("*, hotels(name), rooms(name)")
      .order("created_at", { ascending: false });
    setBookings(data || []);
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Status updated");
    load();
  };

  const statusColor = (s: string) => {
    if (s === "confirmed") return "bg-success/10 text-success border-success/20";
    if (s === "cancelled") return "bg-destructive/10 text-destructive border-destructive/20";
    return "bg-warning/10 text-warning border-warning/20";
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="bg-card border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild><Link to="/admin"><ArrowLeft className="h-4 w-4 mr-1" /> Dashboard</Link></Button>
          <h1 className="font-bold">Bookings</h1>
        </div>
      </header>
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Guest</TableHead><TableHead>Hotel</TableHead><TableHead>Room</TableHead>
                  <TableHead>Dates</TableHead><TableHead>Guests</TableHead><TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead><TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map(b => (
                  <TableRow key={b.id}>
                    <TableCell>
                      <div className="font-medium">{b.guest_name}</div>
                      <div className="text-xs text-muted-foreground">{b.guest_email}</div>
                      <div className="text-xs text-muted-foreground">{b.guest_phone}</div>
                    </TableCell>
                    <TableCell>{b.hotels?.name || "—"}</TableCell>
                    <TableCell>{b.rooms?.name || "—"}</TableCell>
                    <TableCell className="text-sm">{b.check_in} → {b.check_out}</TableCell>
                    <TableCell>{b.guests}</TableCell>
                    <TableCell>₹{(b.total_amount || 0).toLocaleString()}</TableCell>
                    <TableCell><Badge className={statusColor(b.status)}>{b.status}</Badge></TableCell>
                    <TableCell>
                      <Select value={b.status} onValueChange={(v) => updateStatus(b.id, v)}>
                        <SelectTrigger className="w-[120px] h-8 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="confirmed">Confirmed</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
                {bookings.length === 0 && <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-8">No bookings yet</TableCell></TableRow>}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminBookings;
