import type { Metadata } from "next";

import { OrdersScreen } from "@/components/screens";

export const metadata: Metadata = {
  title: "取引",
};

export default function Page() {
  return <OrdersScreen />;
}
