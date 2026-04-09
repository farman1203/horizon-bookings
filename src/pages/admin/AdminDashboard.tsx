import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Hotel, Bed, CalendarCheck, MessageSquare, Package, CreditCard, LogOut, Plane } from "lucide-react";

const AdminDashboard = () => {
  const { signOut } = useAuth();
  const [stats, setStats] = useState({ hotels: 0, rooms: 0, bookings: 0, inquiries: 0, tours: 0, payments: 0 });

  useEffect(() => {
    const load = async () => {
      const [h, r, b, i, t, p] = await Promise.all([
        supabase.from("hotels").select("id", { count: "exact", head: true }),
        supabase.from("rooms").select("id", { count: "exact", head: true }),
        supabase.from("bookings").select("id", { count: "exact", head: true }),
        supabase.from("inquiries").select("id", { count: "exact", head: true }),
        supabase.from("tour_packages").select("id", { count: "exact", head: true }),
        supabase.from("payments").select("id", { count: "exact", head: true }),
      ]);
      setStats({
        hotels: h.count ?? 0, rooms: r.count ?? 0, bookings: b.count ?? 0,
        inquiries: i.count ?? 0, tours: t.count ?? 0, payments: p.count ?? 0,
      });
    };
    load();
  }, []);

  const cards = [
    { label: "Hotels", value: stats.hotels, icon: Hotel, to: "/admin/hotels", color: "text-primary" },
    { label: "Rooms", value: stats.rooms, icon: Bed, to: "/admin/hotels", color: "text-accent" },
    { label: "Bookings", value: stats.bookings, icon: CalendarCheck, to: "/admin/bookings", color: "text-success" },
    { label: "Payments", value: stats.payments, icon: CreditCard, to: "/admin/bookings", color: "text-warning" },
    { label: "Tour Packages", value: stats.tours, icon: Package, to: "/admin/tours", color: "text-primary" },
    { label: "Inquiries", value: stats.inquiries, icon: MessageSquare, to: "/admin/inquiries", color: "text-accent" },
  ];

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="bg-card border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl">
            <Plane className="h-6 w-6 text-primary" />
            <span className="text-gradient">Admin Panel</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild><Link to="/">View Site</Link></Button>
            <Button variant="outline" size="sm" onClick={signOut} className="gap-1">
              <LogOut className="h-4 w-4" /> Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          {cards.map((c) => (
            <Link key={c.label} to={c.to}>
              <Card className="hover:card-shadow-hover transition-shadow cursor-pointer">
                <CardContent className="p-5 flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl bg-muted flex items-center justify-center ${c.color}`}>
                    <c.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{c.value}</div>
                    <div className="text-sm text-muted-foreground">{c.label}</div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Button asChild variant="outline"><Link to="/admin/hotels">Manage Hotels</Link></Button>
          <Button asChild variant="outline"><Link to="/admin/bookings">View Bookings</Link></Button>
          <Button asChild variant="outline"><Link to="/admin/tours">Manage Tours</Link></Button>
          <Button asChild variant="outline"><Link to="/admin/inquiries">View Inquiries</Link></Button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
