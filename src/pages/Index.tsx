import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Shield, Clock, Headphones, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import SearchBar from "@/components/SearchBar";
import HotelCard from "@/components/HotelCard";
import heroImage from "@/assets/hero-hotel.jpg";
import { supabase } from "@/integrations/supabase/client";

const features = [
  { icon: Shield, title: "Best Price Guarantee", desc: "We match any lower price you find" },
  { icon: Clock, title: "Instant Booking", desc: "Confirm your stay in seconds" },
  { icon: Headphones, title: "24/7 Support", desc: "We're here whenever you need us" },
  { icon: Star, title: "Verified Reviews", desc: "Real reviews from real guests" },
];

interface DBHotel {
  id: string; name: string; city: string; price: number; rating: number | null;
  amenities: string[]; featured: boolean;
}

const Index = () => {
  const [hotels, setHotels] = useState<DBHotel[]>([]);
  const [tours, setTours] = useState<any[]>([]);
  const [hotelImages, setHotelImages] = useState<Record<string, string>>({});

  useEffect(() => {
    const load = async () => {
      const { data: h } = await supabase.from("hotels").select("*").eq("featured", true).limit(6);
      setHotels((h as DBHotel[]) || []);

      if (h && h.length > 0) {
        const ids = h.map(hotel => hotel.id);
        const { data: imgs } = await supabase.from("hotel_images").select("hotel_id, image_url").in("hotel_id", ids);
        const imgMap: Record<string, string> = {};
        (imgs || []).forEach(img => { if (!imgMap[img.hotel_id]) imgMap[img.hotel_id] = img.image_url; });
        setHotelImages(imgMap);
      }

      const { data: t } = await supabase.from("tour_packages").select("*").limit(4);
      setTours(t || []);
    };
    load();
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative min-h-[600px] flex items-center justify-center overflow-hidden">
        <img src={heroImage} alt="Luxury hotel at sunset" className="absolute inset-0 w-full h-full object-cover" width={1920} height={1080} />
        <div className="absolute inset-0 bg-gradient-to-b from-foreground/60 via-foreground/40 to-foreground/70" />
        <div className="relative z-10 container mx-auto px-4 text-center text-primary-foreground py-20">
          <h1 className="text-4xl md:text-6xl font-bold mb-4 animate-fade-up">Find Your Perfect Stay</h1>
          <p className="text-lg md:text-xl opacity-90 mb-10 max-w-2xl mx-auto animate-fade-up" style={{ animationDelay: "0.1s" }}>
            Discover amazing hotels, resorts, and tour packages across India at the best prices
          </p>
          <div className="flex justify-center animate-fade-up" style={{ animationDelay: "0.2s" }}>
            <SearchBar />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {features.map((f) => (
              <div key={f.title} className="text-center p-4">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 text-primary mb-3">
                  <f.icon className="h-6 w-6" />
                </div>
                <h3 className="font-semibold text-sm">{f.title}</h3>
                <p className="text-xs text-muted-foreground mt-1">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Hotels */}
      {hotels.length > 0 && (
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="flex items-end justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold">Featured Hotels</h2>
                <p className="text-muted-foreground mt-1">Handpicked stays for an unforgettable experience</p>
              </div>
              <Button variant="ghost" className="hidden md:flex gap-1 text-primary" asChild>
                <Link to="/hotels">View All <ArrowRight className="h-4 w-4" /></Link>
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {hotels.map((hotel) => (
                <HotelCard
                  key={hotel.id}
                  id={hotel.id}
                  name={hotel.name}
                  city={hotel.city}
                  image={hotelImages[hotel.id] || "/placeholder.svg"}
                  price={hotel.price}
                  rating={hotel.rating || 0}
                  amenities={hotel.amenities || []}
                  featured={hotel.featured}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Tour Packages */}
      {tours.length > 0 && (
        <section className="py-16 bg-muted/50">
          <div className="container mx-auto px-4">
            <div className="flex items-end justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold">Popular Tour Packages</h2>
                <p className="text-muted-foreground mt-1">Curated travel experiences just for you</p>
              </div>
              <Button variant="ghost" className="hidden md:flex gap-1 text-primary" asChild>
                <Link to="/tours">View All <ArrowRight className="h-4 w-4" /></Link>
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {tours.map((pkg) => (
                <Link key={pkg.id} to="/tours" className="group bg-card rounded-xl overflow-hidden card-shadow hover:card-shadow-hover transition-all duration-300 hover:-translate-y-1">
                  <div className="aspect-[3/2] overflow-hidden">
                    <img src={pkg.image_url || "/placeholder.svg"} alt={pkg.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold group-hover:text-primary transition-colors">{pkg.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{pkg.destination}</p>
                    <p className="text-xs text-muted-foreground">{pkg.duration}</p>
                    <div className="mt-3 flex items-end justify-between">
                      <span className="text-xl font-bold text-primary">₹{pkg.price.toLocaleString()}</span>
                      <span className="text-xs text-muted-foreground">per person</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="hero-gradient py-20">
        <div className="container mx-auto px-4 text-center text-primary-foreground">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready for Your Next Adventure?</h2>
          <p className="text-lg opacity-90 mb-8 max-w-xl mx-auto">Get in touch with our travel experts and plan your dream vacation today</p>
          <Button size="lg" variant="secondary" asChild><Link to="/contact">Contact Us</Link></Button>
        </div>
      </section>
    </div>
  );
};

export default Index;
