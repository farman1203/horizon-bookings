import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, MapPin, CalendarDays, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const SearchBar = () => {
  const navigate = useNavigate();
  const [city, setCity] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("2");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (city) params.set("city", city);
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    if (guests) params.set("guests", guests);
    navigate(`/hotels?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSearch}
      className="bg-card rounded-2xl card-shadow p-3 grid grid-cols-1 md:grid-cols-5 gap-3 max-w-4xl w-full"
    >
      <div className="relative md:col-span-1">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="City or destination"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="pl-10 border-0 bg-muted/50 h-12"
        />
      </div>
      <div className="relative">
        <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="date"
          placeholder="Check-in"
          value={checkIn}
          onChange={(e) => setCheckIn(e.target.value)}
          className="pl-10 border-0 bg-muted/50 h-12"
        />
      </div>
      <div className="relative">
        <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="date"
          placeholder="Check-out"
          value={checkOut}
          onChange={(e) => setCheckOut(e.target.value)}
          className="pl-10 border-0 bg-muted/50 h-12"
        />
      </div>
      <div className="relative">
        <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="number"
          min={1}
          max={10}
          placeholder="Guests"
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
          className="pl-10 border-0 bg-muted/50 h-12"
        />
      </div>
      <Button type="submit" className="h-12 text-base gap-2">
        <Search className="h-4 w-4" />
        Search
      </Button>
    </form>
  );
};

export default SearchBar;
