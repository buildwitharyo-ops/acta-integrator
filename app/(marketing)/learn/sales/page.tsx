import { redirect } from "next/navigation";
import { salesPath } from "@/lib/academy/paths";

export default function LegacySalesPage() {
  redirect(salesPath);
}
