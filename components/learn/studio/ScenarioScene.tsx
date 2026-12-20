import { ArrowRight, AudioLines, FileText, Headphones, Laptop, Mic, MicVocal, Monitor, MonitorPlay, Phone, Speaker, Users, Video } from "lucide-react";
import type { StoryKey } from "@/lib/learn/studio-content";
import { Mixer } from "./Mixer";
import s from "./scenario.module.css";

type View = { topic: StoryKey; step: number };

// Illustrative states, deliberately qualitative. They never use the visitor's camera,
// microphone or speaker. Differences are also explained in the adjacent transcript.
export function Scene({ topic, step }: View) {
  if (topic === "studio" || topic === "theatre") {
    return <Mixer topic={topic} step={step} />;
  }

  if (topic === "dante") {
    return <div className={s.patch}>
      <div className={s.patchHead}>Pengirim<span>Perekam · Rx 1</span></div>
      {["Moderator · Tx 1", "Musik · Tx 2"].map((name, i) => {
        const selected = i === (step === 0 ? 1 : 0);
        return <div key={name} data-active={selected}>{name}
          <span>{selected && <><span className="sr-only">Tersambung</span>✓</>} {!selected ? "Lepas" : step === 2 ? "Senyap" : "Ada suara"}</span>
        </div>;
      })}
    </div>;
  }

  if (topic === "captions" || topic === "gallery") {
    const gallery = topic === "gallery";
    const lines = gallery
      ? ["Peron Terakhir · Film diputar berulang", "[peluit kereta]  Tunggu!", "Nomor peron berubah. Peluit berbunyi. Ia berlari menuju peron baru."]
      : ["Penyiar   Semua peserta bersiap.", "[peluit berbunyi]", "Peluit berbunyi. Para pelari melesat dan nomor 8 mencapai garis akhir lebih dulu."];
    return <div className={s.frame}>
      {step === 2 ? <FileText size={36} aria-hidden="true" /> : (
        <svg viewBox="0 0 400 130" aria-hidden="true" className={s.film}>
          {gallery ? <>
            <path fill="#405959" d="M0 6h314q50 0 58 54l5 36H0Z" />
            <path fill="#182a2c" d="M0 18h314q37 0 44 33H0Z" />
            {[0,1,2,3,4,5].map(i => <rect key={i} x={12+i*47} y="24" width="36" height="21" fill="#cddbd2" />)}
            <path d="M0 80h373M0 106h400M0 120h400" stroke="#eba966" strokeWidth="4" />
            <path d="M154 13h42v83h-42zm126 0h39v83h-39z" fill="#132223" />
          </> : <>
            <path d="M0 0h400v130H0z" fill="#355754" />
            {[12,40,68,96,124].map(y => <path key={y} d={`M0 ${y}H400`} stroke="#aebfba" />)}
            <path d="M310 0l32 130" stroke="#fff" strokeWidth="5" />
            {[78,140,104,57].map((x,i) => <g key={x} transform={`translate(${step ? x+145 : 42} ${i*28 + 26})`}>
              <circle r="8" fill={i === 1 ? "#f4b567" : "#d4e9e6"} /><path d="M-11 -7L-4 -4M-13 7l7 -2" stroke="#f4e2c0" strokeWidth="3"/>
            </g>)}
          </>}
        </svg>
      )}
      <p>{lines[step]}</p>
    </div>;
  }

  if (topic === "camera" || topic === "campus") {
    const closeUp = step === (topic === "camera" ? 2 : 1);
    const wide = topic === "camera" && step === 0;
    const student = topic === "campus" && step === 2;
    return <div className={s.camera} aria-hidden="true">
      {closeUp ? <svg viewBox="0 0 360 136">
        <path d="M0 68h104" stroke="#729695" strokeWidth="15"/>
        <path d="M90 46h42v44H90z" fill="#547572"/>
        <rect x="126" y="33" width="107" height="70" rx="6" fill="#99c6bd" />
        <path d="M143 33l11 -14h65v14" fill="#f2bd72"/>
        <path d="M233 43h56v50h-56" fill="#dbe6df"/>
        <path d="M246 48v40m13-40v40m13-40v40" stroke="#a28755" strokeWidth="7"/>
        <text x="180" y="76" textAnchor="middle" fontSize="24" fill="#132021">B-04</text>
      </svg> : <svg viewBox={wide ? "0 0 440 182" : "138 9 164 80"}>
        <rect x="0" width="440" height="182" fill="#315353" />
        <rect x="105" y="12" width="230" height="76" fill="#153737" stroke="#a0bcb6" strokeWidth="2" />
        {[0,1,2].map(i => <path key={i} d={`M${250+i*14} 60v${-10-i*9}h8v${10+i*9}Z`} fill="#88afa5" />)}
        <path d="M142 41h37m-37 7h28m-28 7h31" stroke="#88afa5" strokeWidth="2" />
        <g transform="translate(220 36)">
          <path d="M-24 50L-22 28Q-19 17 0 17T22 28L24 50" fill={student ? "#7cb6ae" : "#ffbf70"}/>
          <rect x="-4" y="8" width="8" height="13" rx="4" fill="#cf875e" />
          <ellipse rx="10.5" ry="13.5" fill="#efbd94"/>
          <path d="M-10 4Q-18 -15 1 -16T10 3L6 -7Q-3 -6 -8 -3" fill="#192327" />
          <path d="M-4 7q4 3 8 0" fill="none" stroke="#7b4536"/>
          <circle cx="-4" r="1"/><circle cx="4" r="1"/>
          {student && <g transform="rotate(-12)">
            <rect x="-4" y="28" width="22" height="12" rx="2" fill="#80a398" stroke="#b6e5ce"/>
            <path d="M-6 34h-15m39 0h6" strokeWidth="4" stroke="#ead3a6"/>
            <text x="7" y="36.5" fontSize="7" textAnchor="middle" fill="#132021">B-04</text>
          </g>}
        </g>
        <rect x="125" y="78" width="190" height="14" fill="#ba996f"/>
        {!student && <path d="M156 76h32m-8 -2h7" stroke="#b5e4d4" strokeWidth="3" />}
        <path d="M140 98H300L400 181H40Z" fill="#996c4b" />
        {[0,1,2,3].map((i) => <g key={i} transform={`translate(${[114,326,57,383][i]} ${i < 2 ? 91 : 131}) scale(${i%2 ? -1 : 1} 1)`}>
          <circle cy="-3" r="14" fill="#d79c71"/>
          <path d="M-13 6q-9-29 13-27t13 18l-8-6 2 12" fill="#142627" />
          <path d="M-24 51q0-39 24-39t24 39" fill={i === 1 ? "#d8b782" : "#86afa3"}/>
          <path d="M-25 32h38v23h-38z" fill="#102b2c" />
        </g>)}
      </svg>}
      <i />
    </div>;
  }

  if (topic === "sharing") {
    const Display = [Laptop, MonitorPlay, Monitor][step]!;
    return <div className={s.share}>
      <Display size={64} strokeWidth={1.45} aria-hidden="true" />
      <div><strong>{["Jendela demo", "Film + suara", "Layar lokal"][step]}</strong><span>{["Periksa dialog baru", "Periksa notifikasi", "Cek koneksi HDMI"][step]}</span></div>
      {step === 1 ? <AudioLines aria-hidden="true" size={38} /> : <Video aria-hidden="true" size={32}/>}
    </div>;
  }

  if (topic === "mic") {
    const Icon = [MicVocal, Mic, Headphones][step]!;
    return <div className={s.mic}>
      <svg viewBox="0 0 340 150" aria-hidden="true">
        <path d="M46 149v-16q4-23 60-37l5-24Q96 58 97 30q1-25 35-25t33 32l8 16-10 3q0 36-26 28v13q38 18 40 52" fill="#577873"/>
        <path d="M137 85q-13-4-17-14m41-5h-11" stroke="#bdd4ce" fill="none" strokeWidth="2"/>
        {step === 0 ? <g transform="translate(192 65) rotate(-35)"><rect x="-6" y="11" width="12" height="62" rx="3" fill="#e4ded2"/><circle r="12" fill="#f8bb70" /></g> :
          step === 1 ? <><path d="M142 107v37" stroke="#122324" strokeWidth="3"/><rect x="136" y="105" width="12" height="18" rx="4" fill="#f8bb70"/></> :
          <><path d="M100 24q19-3 27 21t26 21" stroke="#f0d3a1" strokeWidth="3" fill="none"/><circle cx="154" cy="66" r="5" fill="#f8bb70"/></>}
      </svg>
      <Icon size={44} aria-hidden="true" strokeWidth={1.4} />
    </div>;
  }

  const echo = topic === "echo";
  const closed = echo ? step !== 2 : step === 0;
  const Source = echo ? (closed ? Laptop : Phone) : Users;
  const Middle = echo && !closed ? Speaker : Mic;
  const End = echo ? (closed ? Users : Phone) : Speaker;
  return <div className={s.loop} data-loop={closed}>
    <div><Source size={30} aria-hidden="true"/><span>{echo ? (closed ? "Laptop" : "Cabang") : "Pembicara"}</span></div>
    <ArrowRight size={16} aria-hidden="true"/>
    <div><Middle size={30} aria-hidden="true"/><span>{echo ? (closed ? "Mic ruang" : "Audio ruang") : "Mikrofon"}</span></div>
    <ArrowRight size={16} aria-hidden="true"/>
    <div><End size={30} aria-hidden="true"/><span>{echo ? (closed ? "Cabang" : "Peserta") : "Speaker"}</span></div>
    <small>{echo ? ["Audio ganda", "Speaker laptop aktif", "Audio laptop lepas"][step] : ["Suara masuk kembali", "Mic lebih dekat", "Kanal kosong ditutup"][step]}</small>
  </div>;
}
