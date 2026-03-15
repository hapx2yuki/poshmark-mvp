import type { Metadata } from "next";

import { ClosetsScreen } from "@/components/screens";

export const metadata: Metadata = {
  title: "クローゼット",
};

export default function Page() {
  return <ClosetsScreen />;
}
