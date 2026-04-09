import { useState, useEffect } from "react";
import { MapPin, Clock, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import tourHero from "@/assets/tour-hero.jpg";
import { supabase } from "@/integrations/supabase/client";

const Tours = () => {
  const [tours, setTours] = useState<any[]>([]);
  const [inquiry, setInquiry] = useState({ name: "", email: "", phone: "", date: "", guests: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    supabase.from("tour_packages").select("*").order("created_at", { ascending: false }).then(({ data }) => setTours(data || []));
  }, []);

  const handleSubmit = async (e: React.FormEvent, tourId: string) => {
    e.preventDefault();
    setSubmitting(true);
    const { error } = await supabase.from("tour_bookings").insert({
      tour_package_id: tourId,
      guest_name: inquiry.name,
      guest_email: inquiry.email,
      guest_phone: inquiry.phone,
      travel_date: inquiry.date,
      guests: Number(inquiry.guests),
      message: inquiry.message,
    });
    setSubmitting(false);
    if (error) { toast.error("Failed to submit. Please try again."); return; }
    toast.success("Tour inquiry submitted! Our team will contact you soon.");
    setInquiry({ name: "", email: "", phone: "", date: "", guests: "", message: "" });
  };

  return (
    <div className="min-h-screen">
      <section className="relative h-[400px] flex items-center justify-center overflow-hidden">
        <img src={tourHero} alt="Tour adventures" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-foreground/50 to-foreground/70" />
        <div className="relative z-10 text-center text-primary-foreground px-4">
          <h1 className="text-4xl md:text-5xl font-bold mb-3">Tours & Travels</h1>
          <p className="text-lg opacity-90 max-w-xl mx-auto">Explore curated tour packages and one-day picnic adventures</p>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12">
        {tours.length === 0 && <p className="text-center text-muted-foreground py-20">No tour packages available yet. Check back soon!</p>}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {tours.map((pkg) => (
            <Card key={pkg.id} className="overflow-hidden card-shadow hover:card-shadow-hover transition-all">
              <div className="md:flex">
                <div className="md:w-2/5 aspect-[4/3] md:aspect-auto overflow-hidden">
                  <img src={pkg.image_url || "/placeholder.svg"} alt={pkg.name} className="w-full h-full object-cover" loading="lazy" />
                </div>
                <div className="md:w-3/5 p-6">
                  <h3 className="text-xl font-bold">{pkg.name}</h3>
                  <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{pkg.destination}</span>
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{pkg.duration}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-3 line-clamp-2">{pkg.description}</p>
                  {pkg.highlights && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {pkg.highlights.map((h: string) => (
                        <Badge key={h} variant="secondary" className="text-xs"><Check className="h-3 w-3 mr-1" />{h}</Badge>
                      ))}
                    </div>
                  )}
                  <div className="flex items-end justify-between mt-4 pt-4 border-t">
                    <div>
                      <span className="text-2xl font-bold text-primary">₹{pkg.price.toLocaleString()}</span>
                      <span className="text-xs text-muted-foreground ml-1">/ person</span>
                    </div>
                    <Dialog>
                      <DialogTrigger asChild><Button size="sm">Inquire Now</Button></DialogTrigger>
                      <DialogContent>
                        <DialogHeader><DialogTitle>Inquiry for {pkg.name}</DialogTitle></DialogHeader>
                        <form onSubmit={(e) => handleSubmit(e, pkg.id)} className="space-y-4 mt-2">
                          <div><Label>Name</Label><Input required value={inquiry.name} onChange={(e) => setInquiry({ ...inquiry, name: e.target.value })} /></div>
                          <div><Label>Email</Label><Input type="email" required value={inquiry.email} onChange={(e) => setInquiry({ ...inquiry, email: e.target.value })} /></div>
                          <div><Label>Phone</Label><Input type="tel" required value={inquiry.phone} onChange={(e) => setInquiry({ ...inquiry, phone: e.target.value })} /></div>
                          <div className="grid grid-cols-2 gap-3">
                            <div><Label>Travel Date</Label><Input type="date" required value={inquiry.date} onChange={(e) => setInquiry({ ...inquiry, date: e.target.value })} /></div>
                            <div><Label>Guests</Label><Input type="number" min={1} required value={inquiry.guests} onChange={(e) => setInquiry({ ...inquiry, guests: e.target.value })} /></div>
                          </div>
                          <div><Label>Message</Label><Input value={inquiry.message} onChange={(e) => setInquiry({ ...inquiry, message: e.target.value })} /></div>
                          <Button type="submit" className="w-full" disabled={submitting}>{submitting ? "Submitting..." : "Submit Inquiry"}</Button>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Tours;
