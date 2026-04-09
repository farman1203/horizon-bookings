import { Link } from "react-router-dom";
import { Plane, Mail, Phone, MapPin } from "lucide-react";

const Footer = () => (
  <footer className="bg-foreground text-primary-foreground">
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 font-bold text-xl mb-4">
            <Plane className="h-6 w-6" />
            <span>StayVoyage</span>
          </div>
          <p className="text-sm opacity-70 leading-relaxed">
            Your trusted travel partner for hotels, tours, and unforgettable experiences across the globe.
          </p>
        </div>

        <div>
          <h4 className="font-semibold mb-4">Quick Links</h4>
          <div className="flex flex-col gap-2 text-sm opacity-70">
            <Link to="/hotels" className="hover:opacity-100 transition-opacity">Hotels</Link>
            <Link to="/tours" className="hover:opacity-100 transition-opacity">Tours & Travels</Link>
            <Link to="/about" className="hover:opacity-100 transition-opacity">About Us</Link>
            <Link to="/contact" className="hover:opacity-100 transition-opacity">Contact</Link>
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-4">Legal</h4>
          <div className="flex flex-col gap-2 text-sm opacity-70">
            <Link to="/disclaimer" className="hover:opacity-100 transition-opacity">Disclaimer</Link>
            <Link to="/contact" className="hover:opacity-100 transition-opacity">Support</Link>
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-4">Contact Us</h4>
          <div className="flex flex-col gap-3 text-sm opacity-70">
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 flex-shrink-0" />
              <span>+1 234 567 890</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 flex-shrink-0" />
              <span>info@stayvoyage.com</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 flex-shrink-0" />
              <span>123 Travel Street, City</span>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-primary-foreground/20 mt-8 pt-6 text-center text-sm opacity-50">
        © {new Date().getFullYear()} StayVoyage. All rights reserved.
      </div>
    </div>
  </footer>
);

export default Footer;
