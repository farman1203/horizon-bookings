import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import HotelCard from "@/components/HotelCard";
import SearchBar from "@/components/SearchBar";
import { supabase } from "@/integrations/supabase/client";

const Hotels = () => {
  const [searchParams] = useSearchParams();
  const initialCity = searchParams.get("city") || "";
  const [cityFilter, setCityFilter] = useState(initialCity);
  const [sortBy, setSortBy] = useState("featured");
  const [priceMax, setPriceMax] = useState("");
  const [hotels, setHotels] = useState<any[]>([]);
  const [hotelImages, setHotelImages] = useState<Record<string, string>>({});
  const [cities, setCities] = useState<string[]>([]);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from("hotels").select("*").order("created_at", { ascending: false });
      const list = data || [];
      setHotels(list);
      setCities([...new Set(list.map((h: any) => h.city))]);

      if (list.length > 0) {
        const { data: imgs } = await supabase.from("hotel_images").select("hotel_id, image_url");
        const imgMap: Record<string, string> = {};
        (imgs || []).forEach((img: any) => { if (!imgMap[img.hotel_id]) imgMap[img.hotel_id] = img.image_url; });
        setHotelImages(imgMap);
      }
    };
    load();
  }, []);

  const filtered = useMemo(() => {
    let result = [...hotels];
    if (cityFilter && cityFilter !== "all") result = result.filter((h) => h.city.toLowerCase().includes(cityFilter.toLowerCase()));
    if (priceMax) result = result.filter((h) => h.price <= Number(priceMax));
    if (sortBy === "price-low") result.sort((a, b) => a.price - b.price);
    if (sortBy === "price-high") result.sort((a, b) => b.price - a.price);
    if (sortBy === "rating") result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    return result;
  }, [hotels, cityFilter, sortBy, priceMax]);

  return (
    <div className="min-h-screen">
      <section className="hero-gradient py-12">
        <div className="container mx-auto px-4 text-center text-primary-foreground">
          <h1 className="text-3xl md:text-4xl font-bold mb-6">Find Your Ideal Hotel</h1>
          <div className="flex justify-center"><SearchBar /></div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-wrap items-center gap-3 mb-8 p-4 bg-card rounded-xl card-shadow">
          <SlidersHorizontal className="h-5 w-5 text-muted-foreground" />
          <Select value={cityFilter} onValueChange={setCityFilter}>
            <SelectTrigger className="w-[160px]"><SelectValue placeholder="All Cities" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Cities</SelectItem>
              {cities.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Input type="number" placeholder="Max price" value={priceMax} onChange={(e) => setPriceMax(e.target.value)} className="w-[140px]" />
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[160px]"><SelectValue placeholder="Sort by" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="featured">Featured</SelectItem>
              <SelectItem value="price-low">Price: Low to High</SelectItem>
              <SelectItem value="price-high">Price: High to Low</SelectItem>
              <SelectItem value="rating">Top Rated</SelectItem>
            </SelectContent>
          </Select>
          {(cityFilter || priceMax) && (
            <Button variant="ghost" size="sm" onClick={() => { setCityFilter(""); setPriceMax(""); }}>Clear Filters</Button>
          )}
        </div>

        <p className="text-muted-foreground mb-6">{filtered.length} hotels found</p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((hotel) => (
            <HotelCard key={hotel.id} id={hotel.id} name={hotel.name} city={hotel.city}
              image={hotelImages[hotel.id] || "/placeholder.svg"} price={hotel.price}
              rating={hotel.rating || 0} amenities={hotel.amenities || []} featured={hotel.featured} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20 text-muted-foreground">
            <p className="text-lg">No hotels found matching your filters.</p>
            <Button variant="outline" className="mt-4" onClick={() => { setCityFilter(""); setPriceMax(""); }}>Reset Filters</Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Hotels;
