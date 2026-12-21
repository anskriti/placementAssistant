import type { Metadata } from "next";
import { SkillPlannerClient } from "@/components/dashboard/SkillPlannerClient";

export const metadata: Metadata = {
  title: "Skill Planner",
};

export default function SkillPlannerPage() {
  return <SkillPlannerClient />;
}
