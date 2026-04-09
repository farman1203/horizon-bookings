import { Link } from "react-router-dom";
import { MapPin, Star, Wifi, Car, Coffee } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface HotelCardProps {
  id: string;
  name: string;
  city: string;
  image: string;
  price: number;
  rating: number;
  amenities: string[];
  featured?: boolean;
}

const amenityIcons: Record<string, React.ReactNode> = {
  wifi: <Wifi className="h-3.5 w-3.5" />,
  parking: <Car className="h-3.5 w-3.5" />,
  breakfast: <Coffee className="h-3.5 w-3.5" />,
};

const HotelCard = ({ id, name, city, image, price, rating, amenities, featured }: HotelCardProps) => (
  <Link
    to={`/hotels/${id}`}
    className="group block bg-card rounded-xl overflow-hidden card-shadow hover:card-shadow-hover transition-all duration-300 hover:-translate-y-1"
  >
    <div className="relative aspect-[4/3] overflow-hidden">
      <img
        src={image}
        alt={name}
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        loading="lazy"
      />
      {featured && (
        <Badge className="absolute top-3 left-3 bg-accent text-accent-foreground border-0">
          Featured
        </Badge>
      )}
      <div className="absolute top-3 right-3 bg-card/90 backdrop-blur-sm rounded-lg px-2 py-1 flex items-center gap-1">
        <Star className="h-3.5 w-3.5 fill-star text-star" />
        <span className="text-sm font-semibold">{rating}</span>
      </div>
    </div>

    <div className="p-4">
      <h3 className="font-semibold text-lg leading-tight group-hover:text-primary transition-colors">
        {name}
      </h3>
      <div className="flex items-center gap-1 mt-1 text-muted-foreground text-sm">
        <MapPin className="h-3.5 w-3.5" />
        <span>{city}</span>
      </div>

      <div className="flex items-center gap-2 mt-3">
        {amenities.slice(0, 3).map((a) => (
          <span key={a} className="flex items-center gap-1 text-xs text-muted-foreground bg-muted rounded-full px-2 py-1">
            {amenityIcons[a.toLowerCase()] || null}
            {a}
          </span>
        ))}
      </div>

      <div className="flex items-end justify-between mt-4 pt-3 border-t">
        <div>
          <span className="text-2xl font-bold text-primary">₹{price.toLocaleString()}</span>
          <span className="text-xs text-muted-foreground ml-1">/ night</span>
        </div>
        <span className="text-sm font-medium text-primary group-hover:underline">View Details →</span>
      </div>
    </div>
  </Link>
);

export default HotelCard;
