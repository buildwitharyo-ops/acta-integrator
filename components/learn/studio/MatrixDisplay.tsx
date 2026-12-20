import { type Source, sources } from "@/lib/learn/studio-simulation";

// Top left of each display, projected by scripts/learn/render-matrix.py.
// The camera is orthographic, so all three screens share the same plane transform.
const origins = ["243.35 117.12", "705.93 160.81", "1168.5 204.5"];

export function MatrixDisplay({ signal, index }: { signal: Source; index: number }) {
  return (
    <g transform={`translate(${origins[index]}) matrix(1 .09444 0 .876 0 0)`}>
      <rect width="275.5" height="154" fill={sources[signal].color} />
      <text x="22" y="114" fontSize="106" fontFamily="sans-serif" fontWeight="700" fill="#162a2b">{signal.toUpperCase()}</text>
      <g fill="#203839">
        {signal === "a" && [38, 75, 51, 92].map((height, i) =>
          <rect key={i} x={128 + i * 32} y={122 - height} width="22" height={height} />)}
        {signal === "b" && <path d="M120 43h90v20h-90zM152 71h95v20h-95zM130 99h60v20h-60z" />}
        {signal === "c" && <path fillRule="evenodd" d="M186 26a52 52 0 1 1-52 52h30a22 22 0 1 0 22-22ZM177 17v30a22 22 0 0 0-22 22h-30a52 52 0 0 1 52-52Z" />}
      </g>
    </g>
  );
}
