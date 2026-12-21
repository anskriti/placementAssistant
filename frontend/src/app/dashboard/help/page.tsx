import type { Metadata } from "next";
import { HelpClient } from "@/components/dashboard/HelpClient";

export const metadata: Metadata = {
  title: "Help & Support",
};

export default function HelpPage() {
  return <HelpClient />;
}
