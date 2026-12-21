import type { Metadata } from "next";
import { ApplicationsClient } from "@/components/dashboard/ApplicationsClient";

export const metadata: Metadata = {
  title: "Application Tracker",
};

export default function ApplicationsPage() {
  return <ApplicationsClient />;
}
