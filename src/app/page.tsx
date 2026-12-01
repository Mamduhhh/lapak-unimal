import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { MarketplaceCatalog } from "@/components/catalog/marketplace-catalog";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <MarketplaceCatalog />
      </main>
      <Footer />
    </div>
  );
}
