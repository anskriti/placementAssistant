import type { Metadata } from "next";
import { ResumeMatcherClient } from "@/components/dashboard/ResumeMatcherClient";

export const metadata: Metadata = {
  title: "Resume Matcher",
};

export default function ResumeMatcherPage() {
  return <ResumeMatcherClient />;
}
