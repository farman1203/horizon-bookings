const Disclaimer = () => (
  <div className="min-h-screen">
    <section className="hero-gradient py-16">
      <div className="container mx-auto px-4 text-center text-primary-foreground">
        <h1 className="text-4xl font-bold">Disclaimer</h1>
      </div>
    </section>

    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <div className="prose text-muted-foreground space-y-6">
        <section>
          <h2 className="text-xl font-bold text-foreground">General Information</h2>
          <p>The information provided on StayVoyage is for general informational purposes only. While we strive to keep the information up to date and accurate, we make no representations or warranties of any kind about the completeness, accuracy, reliability, or availability of the website or the information, products, services, or related graphics contained on the website.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-foreground">Hotel & Tour Information</h2>
          <p>Hotel images, prices, amenities, and availability are subject to change without prior notice. Actual hotel facilities and room appearances may differ from the images displayed. Prices shown are indicative and may vary based on season, availability, and other factors.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-foreground">Booking & Payments</h2>
          <p>All bookings are subject to availability and confirmation. Payment processing is handled through secure third-party payment gateways. StayVoyage is not responsible for any issues arising from payment gateway services.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-foreground">Cancellation & Refunds</h2>
          <p>Cancellation and refund policies vary by hotel and tour package. Please review the specific terms before making a booking. Refunds, if applicable, will be processed as per the individual hotel or tour operator's policy.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-foreground">External Links</h2>
          <p>This website may contain links to external websites that are not controlled by StayVoyage. We have no control over the content and nature of these sites and are not responsible for the content or privacy practices of other sites.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-foreground">Contact</h2>
          <p>If you have any questions about this disclaimer, please contact us at info@stayvoyage.com.</p>
        </section>
      </div>
    </div>
  </div>
);

export default Disclaimer;
