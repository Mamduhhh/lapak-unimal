import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ItemDetailClient } from "@/components/catalog/item-detail-client";
import type { CatalogItem } from "@/types/marketplace";

export const dynamic = "force-dynamic";

export default async function ItemDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const itemId = Number(params.id);
  if (Number.isNaN(itemId)) {
    notFound();
  }

  const item = await prisma.item.findUnique({
    where: { id: itemId },
    include: {
      category: {
        select: { id: true, nama_kategori: true },
      },
      user: {
        select: {
          id: true,
          nim: true,
          nama: true,
          fakultas: true,
          no_wa: true,
        },
      },
    },
  });

  if (!item) {
    notFound();
  }

  const serializedItem: CatalogItem = {
    ...item,
    created_at: item.created_at.toISOString(),
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <ItemDetailClient item={serializedItem} />
      </main>
      <Footer />
    </div>
  );
}
