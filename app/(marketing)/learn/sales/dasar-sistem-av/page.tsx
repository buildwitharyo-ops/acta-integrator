import { redirect } from "next/navigation";
import { fundamentalsPath } from "@/lib/academy/paths";

export default function LegacyFundamentalsPage() {
  redirect(fundamentalsPath);
}
