import type { Metadata } from "next";
import { MockInterviewClient } from "@/components/dashboard/MockInterviewClient";

export const metadata: Metadata = {
  title: "Mock Interview",
};

export default function MockInterviewPage() {
  return <MockInterviewClient />;
}
