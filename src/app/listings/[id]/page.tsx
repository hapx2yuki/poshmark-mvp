import type { Metadata } from "next";

import { ListingDetailScreen } from "@/components/screens";

export const metadata: Metadata = {
  title: "商品詳細",
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <ListingDetailScreen id={id} />;
}
