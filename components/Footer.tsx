export default function Footer() {
  return (
    <footer className="bg-forest text-cream mt-24">
      <div className="max-w-6xl mx-auto px-6 py-12 grid gap-8 sm:grid-cols-3">
        <div>
          <p className="font-display italic text-xl mb-2">Rooted Wellness</p>
          <p className="text-sm text-cream/70">
            Edmark products, sold direct, delivered around Cape Town.
          </p>
        </div>
        <div className="text-sm text-cream/70">
          <p className="font-medium text-cream mb-2">Ordering</p>
          <p>Pay by PayFast or EFT.</p>
          <p>EFT orders ship once proof of payment is received.</p>
        </div>
        <div className="text-sm text-cream/70">
          <p className="font-medium text-cream mb-2">Contact</p>
          <p>Reply to your order confirmation email with any questions.</p>
        </div>
      </div>
      <div className="ripple opacity-30" />
      <div className="max-w-6xl mx-auto px-6 py-4 text-xs text-cream/50">
        © {new Date().getFullYear()} Rooted Wellness. Independent Edmark reseller.
      </div>
    </footer>
  );
}
