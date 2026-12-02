"use client";

import dynamic from "next/dynamic";

const Planner = dynamic(() => import("./Planner"), {
  ssr: false,
  loading: () => (
    <p className="ap-loading" role="status">
      Memuat editor ruang…
    </p>
  ),
});

export function PlanClient() {
  return <Planner />;
}
