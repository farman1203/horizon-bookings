import { Users, Globe, Award, Heart } from "lucide-react";

const stats = [
  { icon: Users, value: "10,000+", label: "Happy Guests" },
  { icon: Globe, value: "50+", label: "Destinations" },
  { icon: Award, value: "200+", label: "Partner Hotels" },
  { icon: Heart, value: "4.8★", label: "Average Rating" },
];

const About = () => (
  <div className="min-h-screen">
    <section className="hero-gradient py-20">
      <div className="container mx-auto px-4 text-center text-primary-foreground">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">About StayVoyage</h1>
        <p className="text-lg opacity-90 max-w-2xl mx-auto">
          Your trusted travel companion since 2020, making dream vacations a reality
        </p>
      </div>
    </section>

    <section className="py-16">
      <div className="container mx-auto px-4 max-w-3xl">
        <h2 className="text-2xl font-bold mb-6">Our Story</h2>
        <div className="prose text-muted-foreground space-y-4">
          <p>
            StayVoyage was born from a simple vision — to make travel booking seamless, affordable, and enjoyable for everyone. Founded in 2020, we've grown from a small startup to one of India's most trusted hotel and tour booking platforms.
          </p>
          <p>
            We partner with over 200 handpicked hotels, resorts, and lodges across India to bring you the best stays at the most competitive prices. Our tour packages are curated by experienced travel experts who know every destination inside out.
          </p>
          <p>
            At StayVoyage, we believe that every journey should be memorable. That's why we focus on quality, transparency, and exceptional customer service. From the moment you search for a hotel to the day you check out, we're with you every step of the way.
          </p>
        </div>
      </div>
    </section>

    <section className="py-16 bg-muted/50">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 text-primary mb-3">
                <s.icon className="h-7 w-7" />
              </div>
              <div className="text-3xl font-bold">{s.value}</div>
              <div className="text-sm text-muted-foreground mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section className="py-16">
      <div className="container mx-auto px-4 max-w-3xl">
        <h2 className="text-2xl font-bold mb-6">Why Choose Us</h2>
        <div className="grid gap-4">
          {[
            { title: "Best Price Guarantee", desc: "We constantly monitor prices to ensure you get the best deal." },
            { title: "Verified Hotels", desc: "Every property is personally inspected by our team." },
            { title: "24/7 Support", desc: "Our support team is available around the clock for assistance." },
            { title: "Secure Payments", desc: "All transactions are encrypted and 100% secure." },
          ].map((item) => (
            <div key={item.title} className="bg-card rounded-xl p-5 card-shadow">
              <h3 className="font-semibold">{item.title}</h3>
              <p className="text-sm text-muted-foreground mt-1">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  </div>
);

export default About;
