import projection from "@/public/images/learn/hybrid/projection.json";
import { remoteSignal, sources, type HybridScene, type HybridSource } from "@/lib/learn/studio-simulation";

type Context = CanvasRenderingContext2D;
type View = keyof typeof projection;
export type Trace = "room" | "online" | "off";

export function viewName(scene: HybridScene, opposite: boolean): View {
  return `${scene.dual ? "dual" : "single"}-${opposite ? "left" : "right"}`;
}

function slide(c: Context, source: HybridSource) {
  const a = source === "a";
  c.fillStyle = a ? "#fff2db" : "#d6f0fe";
  c.fillRect(0, 0, 320, 180);
  c.fillStyle = "#152629";
  c.font = "bold 33px system-ui";
  c.fillText(a ? "Anggaran" : "Rencana", 18, 44);
  c.fillStyle = a ? "#9e571b" : "#186598";
  [41, 69, 56, 94, 85, 104].forEach((h, i) => {
    if (a) c.fillRect(21 + 47*i, 162-h, 34, h);
    else c.fillRect(21 + i*36, 58 + i*18, h, 11);
  });
}

function participants(c: Context) {
  c.fillStyle = "#1a262a";
  c.fillRect(0, 0, 320, 180);
  ["#6c8a9c", "#8b604e", "#3f7a77", "#566477"].forEach((color, i) => {
    const x = 81 + (i%2)*158, y = 5 + Math.floor(i/2)*87;
    c.fillStyle = color;
    c.fillRect(x-76, y, 152, 82);
    c.fillStyle = "#f8efdc";
    c.beginPath();
    c.arc(x, y+31, 18, 0, Math.PI*2);
    c.fill();
    c.beginPath();
    c.arc(x, y+82, 29, Math.PI, 2*Math.PI);
    c.fill();
  });
}

// Each display is an orthographic plane. Its axes are the exported top and left
// edges, so the source stays on the physical screen from either camera.
function screen(c: Context, plane: number[][], content: () => void) {
  const [a,b,d] = plane as [[number,number],[number,number],[number,number]];
  c.save();
  c.transform((b[0]-a[0])/320, (b[1]-a[1])/320, (d[0]-a[0])/180, (d[1]-a[1])/180, a[0], a[1]);
  content();
  c.restore();
}

export function drawHybrid(canvas: HTMLCanvasElement, scene: HybridScene, view: View,
  room: HTMLImageElement, camera: HTMLImageElement, trace: Trace) {
  const c = canvas.getContext("2d");
  if (!c || !canvas.clientWidth) return false;
  canvas.width = Math.min(1800, Math.round(canvas.clientWidth * Math.max(1.5, window.devicePixelRatio)));
  canvas.height = Math.round(canvas.width * 2 / 3);
  c.scale(canvas.width / 1200, canvas.height / 800);
  c.drawImage(room, 0, 0, 1200, 800);
  const p = projection[view];
  const { state } = scene;
  screen(c, p.a, () => slide(c, "a"));
  screen(c, p.b, () => slide(c, "b"));
  screen(c, p.local, () => {
    if (scene.dual) return slide(c, state.local);
    c.fillStyle = "#233139";
    c.fillRect(0, 0, 320, 180);
    c.translate(0, 31);
    c.scale(.65, .65);
    slide(c, state.local);
    c.translate(326, 42);
    c.scale(.51, .51);
    participants(c);
  });
  if ("people" in p) screen(c, p.people, () => participants(c));

  const remote = remoteSignal(state);
  const x = view.endsWith("left") ? 856 : 24;
  if (trace !== "off") {
    const isLocal = trace === "room";
    const source = isLocal ? state.local : state.input;
    const middle = (plane: number[][]) => [(plane[1]![0]! + plane[2]![0]!)/2, (plane[1]![1]! + plane[2]![1]!)/2];
    const route = (points: number[][], color: string) => {
      c.beginPath();
      points.forEach(([px,py], i) => i ? c.lineTo(px!,py!) : c.moveTo(px!,py!));
      c.lineJoin = "round";
      c.lineWidth = 12;
      c.strokeStyle = "#101c23b0";
      c.stroke();
      c.lineWidth = 6;
      c.strokeStyle = color;
      c.stroke();
      for (const pt of [points[0]!, points.at(-1)!]) {
        c.fillStyle = "#102329";
        c.beginPath();
        c.arc(pt[0]!, pt[1]!, 9, 0, Math.PI*2);
        c.fill();
        c.stroke();
      }
    }
    const endpoint = isLocal ? middle(p.local) : p.rack;
    route([middle(p[source]), p.hub, [endpoint[0]!,p.hub[1]! - 70], endpoint], sources[source].color);
    if (!isLocal) {
      const start = state.sharing ? p.rack : p.camera;
      route([start, [x+160, start[1]!], [x+160,246]], sources[remote].color);
    }
  }
  c.fillStyle = "#0c171a";
  c.fillRect(x-5, 20, 330, 231);
  c.fillStyle = "#f1f1e6";
  c.font = "600 28px system-ui";
  c.fillText("Peserta online", x+10, 54);
  c.translate(x, 66);
  if (remote === "camera") c.drawImage(camera, 0, 0, 320, 180);
  else slide(c, state.input);
  return true;
}
