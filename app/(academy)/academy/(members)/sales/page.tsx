import type { Metadata } from "next";
import { SalesSyllabus } from "@/components/learn/sales/SalesSyllabus";
import { requireAcademy, trainingRoles } from "@/lib/academy/auth";
import { salesPath } from "@/lib/academy/paths";

export const metadata: Metadata = { title: "Silabus Sales AV" };

export default async function SalesPage() {
  await requireAcademy(salesPath, trainingRoles);
  return <SalesSyllabus />;
}
