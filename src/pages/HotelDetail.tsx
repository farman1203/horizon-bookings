import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { MapPin, Star, ChevronLeft, Check, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const HotelDetail = () => {
  const { id } = useParams();
  const [hotel, setHotel] = useState<any>(null);
  const [rooms, setRooms] = useState<any[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedRoom, setSelectedRoom] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", checkIn: "", checkOut: "", guests: "2" });

  useEffect(() => {
    const load = async () => {
      const { data: h } = await supabase.from("hotels").select("*").eq("id", id).single();
      setHotel(h);
      const { data: r } = await supabase.from("rooms").select("*").eq("hotel_id", id).order("price");
      setRooms(r || []);
      const { data: imgs } = await supabase.from("hotel_images").select("image_url").eq("hotel_id", id!).order("sort_order");
      setImages((imgs || []).map(i => i.image_url));
      setLoading(false);
    };
    if (id) load();
  }, [id]);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading...</div>;
  if (!hotel) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-4">Hotel not found</h2>
        <Button asChild><Link to="/hotels">Back to Hotels</Link></Button>
      </div>
    </div>
  );

  const room = rooms.find((r: any) => r.id === selectedRoom);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoom) { toast.error("Please select a room type"); return; }
    setSubmitting(true);

    const checkIn = new Date(formData.checkIn);
    const checkOut = new Date(formData.checkOut);
    const nights = Math.max(1, Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24)));
    const totalAmount = room ? room.price * nights : 0;

    const { error } = await supabase.from("bookings").insert({
      hotel_id: hotel.id,
      room_id: selectedRoom,
      guest_name: formData.name,
      guest_email: formData.email,
      guest_phone: formData.phone,
      check_in: formData.checkIn,
      check_out: formData.checkOut,
      guests: Number(formData.guests),
      total_amount: totalAmount,
    });

    setSubmitting(false);
    if (error) { toast.error("Failed to submit booking. Please try again."); return; }
    toast.success("Booking inquiry submitted! We'll contact you shortly.");
    setFormData({ name: "", email: "", phone: "", checkIn: "", checkOut: "", guests: "2" });
    setSelectedRoom("");
  };

  const displayImages = images.length > 0 ? images : ["/placeholder.svg"];

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-6">
        <Button variant="ghost" size="sm" className="mb-4 gap-1" asChild>
          <Link to="/hotels"><ChevronLeft className="h-4 w-4" /> Back to Hotels</Link>
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="space-y-3">
              <div className="aspect-[16/9] rounded-2xl overflow-hidden">
                <img src={displayImages[selectedImage]} alt={hotel.name} className="w-full h-full object-cover" />
              </div>
              {displayImages.length > 1 && (
                <div className="flex gap-3">
                  {displayImages.map((img: string, i: number) => (
                    <button key={i} onClick={() => setSelectedImage(i)} className={`aspect-[4/3] w-24 rounded-lg overflow-hidden border-2 transition-colors ${i === selectedImage ? "border-primary" : "border-transparent"}`}>
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="flex items-start justify-between flex-wrap gap-4">
                <div>
                  <h1 className="text-3xl font-bold">{hotel.name}</h1>
                  <div className="flex items-center gap-2 mt-2 text-muted-foreground">
                    <MapPin className="h-4 w-4" /><span>{hotel.city}</span>
                    <span className="mx-2">•</span>
                    <Star className="h-4 w-4 fill-star text-star" />
                    <span className="font-semibold text-foreground">{hotel.rating || 0}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm text-muted-foreground">Starting from</span>
                  <div className="text-3xl font-bold text-primary">₹{hotel.price.toLocaleString()}</div>
                  <span className="text-sm text-muted-foreground">per night</span>
                </div>
              </div>
              <p className="mt-4 text-muted-foreground leading-relaxed">{hotel.description}</p>
            </div>

            {hotel.amenities && hotel.amenities.length > 0 && (
              <Card>
                <CardHeader><CardTitle>Amenities</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {hotel.amenities.map((a: string) => (
                      <div key={a} className="flex items-center gap-2 text-sm"><Check className="h-4 w-4 text-success" /><span>{a}</span></div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {rooms.length > 0 && (
              <Card>
                <CardHeader><CardTitle>Available Rooms</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {rooms.map((r: any) => (
                    <div key={r.id} onClick={() => setSelectedRoom(r.id)} className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedRoom === r.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"}`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold">{r.name}</h4>
                          <p className="text-sm text-muted-foreground mt-1">{r.description}</p>
                          <div className="flex items-center gap-1 mt-2 text-sm text-muted-foreground"><Users className="h-3.5 w-3.5" /><span>Up to {r.capacity} guests</span></div>
                        </div>
                        <div className="text-right">
                          <div className="text-xl font-bold text-primary">₹{r.price.toLocaleString()}</div>
                          <span className="text-xs text-muted-foreground">per night</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          <div>
            <Card className="sticky top-20 card-shadow">
              <CardHeader><CardTitle>Book This Hotel</CardTitle></CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div><Label>Full Name</Label><Input required placeholder="Your name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} /></div>
                  <div><Label>Email</Label><Input type="email" required placeholder="you@email.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} /></div>
                  <div><Label>Phone</Label><Input type="tel" required placeholder="+91 98765 43210" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>Check-in</Label><Input type="date" required value={formData.checkIn} onChange={(e) => setFormData({ ...formData, checkIn: e.target.value })} /></div>
                    <div><Label>Check-out</Label><Input type="date" required value={formData.checkOut} onChange={(e) => setFormData({ ...formData, checkOut: e.target.value })} /></div>
                  </div>
                  <div>
                    <Label>Guests</Label>
                    <Select value={formData.guests} onValueChange={(v) => setFormData({ ...formData, guests: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{[1,2,3,4,5].map(n => <SelectItem key={n} value={String(n)}>{n} Guest{n > 1 ? "s" : ""}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Room Type</Label>
                    <Select value={selectedRoom} onValueChange={setSelectedRoom}>
                      <SelectTrigger><SelectValue placeholder="Select a room" /></SelectTrigger>
                      <SelectContent>{rooms.map((r: any) => <SelectItem key={r.id} value={r.id}>{r.name} — ₹{r.price.toLocaleString()}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  {room && (
                    <div className="bg-muted/50 rounded-lg p-3 text-sm">
                      <div className="flex justify-between"><span>{room.name}</span><span className="font-semibold">₹{room.price.toLocaleString()}/night</span></div>
                    </div>
                  )}
                  <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                    {submitting ? "Submitting..." : "Submit Booking Inquiry"}
                  </Button>
                  <p className="text-xs text-center text-muted-foreground">No payment required. We'll confirm availability first.</p>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HotelDetail;
