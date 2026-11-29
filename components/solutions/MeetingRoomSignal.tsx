"use client";

import { SignalChainDiagram } from "@/components/shared/SignalChainDiagram";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const paths = [
  {
    label: "Audio",
    summary: "Di Triputra, mikrofon meja dan audio dari komputer masuk ke DSP. Dari sana, sinyal dikirim ke zona speaker sesuai preset ruang.",
    stages: [
      { label: "Sumber suara", sublabel: "Mikrofon Shure MXA310 dan audio PC melalui Dante AVIO." },
      { label: "Pengolahan", sublabel: "DSP Xilica Solaro menerima audio melalui jaringan Dante dan mengatur tujuan sinyal." },
      { label: "Speaker ruang", sublabel: "Amplifier menggerakkan speaker di zona yang digunakan." },
    ],
  },
  {
    label: "Presentasi",
    summary: "Materi dari satu laptop bisa tampil di beberapa ruang. Matriks menentukan layar tujuan sehingga ruang lain tetap bisa menampilkan materi sendiri.",
    stages: [
      { label: "Laptop", sublabel: "Pemateri menyambungkan perangkat ke input presentasi." },
      { label: "Matriks 8 × 8", sublabel: "Sumber video dipasangkan dengan satu atau beberapa output." },
      { label: "Layar tujuan", sublabel: "Layar atau proyektor menampilkan materi untuk kelompok yang dipilih." },
    ],
  },
];

export function MeetingRoomSignal() {
  return (
    <section className="container py-section" aria-labelledby="jalur-sinyal">
      <p className="mono-label text-accent-text">Desain sistem · Triputra</p>
      <h2 id="jalur-sinyal" className="display-lg mt-3">Ke mana suara dan gambar dikirim?</h2>
      <Tabs defaultValue="Audio" className="mt-6 border-y border-border py-5 md:py-8">
        <TabsList aria-label="Pilih jalur sinyal" className="h-auto">
          {paths.map(path => <TabsTrigger className="min-h-11 px-5" key={path.label} value={path.label}>{path.label}</TabsTrigger>)}
        </TabsList>
        {paths.map(path => (
          <TabsContent key={path.label} value={path.label} className="mt-6">
            <p className="body-md max-w-[66ch] text-muted-foreground">{path.summary}</p>
            <SignalChainDiagram stages={path.stages} className="mx-px mb-1 mt-6" />
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}
