import { redirect } from "next/navigation";
import { briefPath } from "@/lib/academy/paths";

export default function LegacyBriefPage() {
  redirect(briefPath);
}
