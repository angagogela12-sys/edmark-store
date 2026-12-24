import { CartProvider } from '@/components/CartContext';
import Header from '@/components/Header';
import CartPanel from '@/components/CartPanel';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <a href="#content" className="sr-only focus:not-sr-only focus:p-4">Skip to content</a>
      <Header />
      <main id="content" className="flex-1">{children}</main>
      <Footer />
      <WhatsAppButton />
      <CartPanel />
    </CartProvider>
  );
}
