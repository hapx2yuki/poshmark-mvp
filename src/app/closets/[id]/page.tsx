import type { Metadata } from "next";

import { ClosetDetailScreen } from "@/components/screens";

export const metadata: Metadata = {
  title: "クローゼット詳細",
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <ClosetDetailScreen id={id} />;
}
