import { remoteSignal, sources, type Scene, type Signal } from "@/lib/learn/studio-simulation";

type Point = [number, number, number];
type Face = { corners: Point[]; color: string };
type Box = { center: Point; size: Point; colors: [string, string, string] };
type Cable = { points: Point[]; signal: Signal };
type Label = { at: Point; text: string };
type Model = { shell: Box[]; furniture: Box[]; cables: Cable[]; labels: Label[] };

const structure: Box["colors"] = ["#252f32", "#303c3e", "#344346"];
const floor: Box["colors"] = ["#3f4c4d", "#344044", "#536361"];
const timber: Box["colors"] = ["#5b4737", "#6f5641", "#977359"];
const metal: Box["colors"] = ["#283237", "#303d42", "#485960"];
const glass: Box["colors"] = ["#607472", "#718885", "#8b9e98"];
const signalFace = (signal: Signal): Box["colors"] => ["#384246", sources[signal].color, "#7c8b8e"];

function model() {
  const result: Model = { shell: [], furniture: [], cables: [], labels: [] };
  function box(center: Point, size: Point, colors = metal) {
    result.furniture.push({ center, size, colors });
  }
  function screen(x: number, z: number, signal: Signal, width = 1.65, split = false) {
    box([x, 1.76, z], [width, 1.03, 0.14], structure);
    box([x, 1.76, z + 0.081], [width - 0.14, 0.87, 0.025], signalFace(signal));
    if (split) {
      box([x + width * 0.3, 1.76, z + 0.107], [width * 0.32, 0.87, 0.022], signalFace("participants"));
      for (const dy of [-0.21, 0.21]) {
        box([x + width * 0.3, 1.76 + dy, z + 0.126], [0.19, 0.17, 0.016], ["#384246", "#3c5154", "#4d5c62"]);
      }
    }
    for (let row = 0; row < 3; row++) {
      const line = (width - 0.3) * (row === 1 ? 0.39 : split ? 0.53 : 0.72);
      box([x + (line - width + 0.3) / 2, 1.96 - row * 0.19, z + 0.101], [line, 0.065, 0.012], ["#374247", "#3c5154", "#4d5c62"]);
    }
  }
  function table(x: number, z: number, width: number, length: number) {
    box([x, 0.7, z], [width, 0.13, length], timber);
    for (const leg of [-1, 1]) box([x, 0.34, z + leg * length * 0.33], [width * 0.65, 0.67, 0.22]);
    for (const side of [-1, 1]) {
      for (const seat of [-1, 1]) {
        const cx = x + side * (width / 2 + 0.44);
        const cz = z + seat * length * 0.27;
        box([cx, 0.45, cz], [0.55, 0.16, 0.55], glass);
        box([cx + side * 0.25, 0.69, cz], [0.11, 0.53, 0.55], glass);
        box([cx, 0.22, cz], [0.13, 0.42, 0.13]);
      }
    }
  }
  return { result, box, screen, table };
}

function buildModel(scene: Scene): Model {
  const { result, box, screen, table } = model();
  if (scene.kind === "hybrid") {
    const online = remoteSignal(scene.state);
    result.shell.push(
      { center: [0, -0.15, 0], size: [6.45, 0.3, 5.48], colors: floor },
      { center: [0, 1.22, -2.68], size: [6.45, 2.45, 0.16], colors: structure },
      { center: [-3.14, 0.48, -0.55], size: [0.16, 0.96, 4.1], colors: structure },
    );
    screen(scene.dual ? -1.16 : 0, -2.53, scene.state.local, scene.dual ? 1.94 : 2.6, !scene.dual);
    if (scene.dual) screen(1.16, -2.53, "participants", 1.94);
    box([0, 1.06, -2.44], [0.66, 0.15, 0.18]);
    table(0, 0.15, 1.84, 2.6);
    for (const [x, signal] of [[-0.47, "a"], [0.47, "b"]] as const) {
      box([x, 0.82, 1.03], [0.67, 0.09, 0.48]);
      box([x, 1.06, 0.82], [0.67, 0.43, 0.06], signalFace(signal));
    }
    const localX = scene.state.local === "a" ? -0.47 : 0.47;
    const inputX = scene.state.input === "a" ? -0.47 : 0.47;
    box([2.46, 0.35, -1.81], [0.85, 0.7, 0.64]);
    box([2.46, 0.71, -1.81], [0.66, 0.16, 0.5], signalFace(scene.state.input));
    box([4.65, -0.11, -0.22], [1.95, 0.22, 1.5], floor);
    box([4.65, 0.51, -0.39], [0.2, 0.99, 0.21]);
    screen(4.65, -0.39, online, 1.56);
    result.cables.push(
      { points: [[localX, 0.035, 1.04], [-2.15, 0.035, 1.04], [-2.15, 0.035, -2.29], [scene.dual ? -1.16 : 0, 0.035, -2.29]], signal: scene.state.local },
      { points: [[inputX, 0.045, 1.12], [inputX, 0.045, 1.42], [2.46, 0.045, 1.42], [2.46, 0.045, -1.81]], signal: scene.state.input },
      { points: [[2.46, 0.08, -1.64], [4.65, 0.08, -1.64], [4.65, 0.08, -0.34]], signal: online },
    );
    result.labels.push({ at: [-1.18, 2.63, -2.31], text: "Ruang rapat" }, { at: [4.64, 2.52, -0.38], text: "Peserta online" });
    return result;
  }

  const positions = [-3.35, 0, 3.35];
  result.shell.push(
    { center: [0, -0.14, 0], size: [10.05, 0.28, 5.25], colors: floor },
    { center: [0, 1.11, -2.57], size: [10.05, 2.22, 0.15], colors: structure },
  );
  const walls = scene.partition === "separate" ? [-1.675, 1.675] : scene.partition === "pair" ? [1.675] : [];
  for (const wall of walls) box([wall, 0.68, -0.79], [0.1, 1.36, 3.42], structure);
  box([0, 0.14, 2.9], [1.47, 0.28, 0.64]);
  result.labels.push({ at: [0, 0.23, 3.54], text: "Matriks video" });
  positions.forEach((x, index) => {
    const output = scene.outputs[index]!;
    screen(x, -2.42, output);
    table(x, -0.34, 1.34, 1.92);
    box([x, 0.82, 0.12], [0.52, 0.08, 0.4]);
    box([x, 0.99, -0.04], [0.52, 0.29, 0.05], signalFace((["a", "b", "c"] as const)[index]!));
    const laneX = x + 1.16;
    const front = 1.69 + index * 0.23;
    result.cables.push({ points: [[index * 0.4 - 0.4, 0.05, 2.74], [laneX, 0.05, front], [laneX, 0.05, -2.16], [x, 0.05, -2.16]], signal: output });
    result.labels.push({ at: [x, 2.54, -2.27], text: `Ruang ${index + 1} · ${sources[output].label}` });
  });
  return result;
}

function visibleFaces(box: Box, angle: number): Face[] {
  const [x, y, z] = box.center;
  const [w, h, d] = box.size.map(size => size / 2) as Point;
  const left = x - w, right = x + w, bottom = y - h, top = y + h, back = z - d, front = z + d;
  const side = angle > 0 ? right : left;
  return [
    { corners: [[side, bottom, back], [side, top, back], [side, top, front], [side, bottom, front]], color: box.colors[0] },
    { corners: [[left, bottom, front], [right, bottom, front], [right, top, front], [left, top, front]], color: box.colors[1] },
    { corners: [[left, top, back], [right, top, back], [right, top, front], [left, top, front]], color: box.colors[2] },
  ];
}

export function drawRoom(canvas: HTMLCanvasElement, scene: Scene, opposite: boolean) {
  const context = canvas.getContext("2d");
  if (!context) return false;
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return false;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.scale(ratio, ratio);

  const angle = opposite ? -0.59 : 0.43;
  const elevation = scene.kind === "matrix" ? 0.53 : 0.49;
  const scale = Math.min(width / (scene.kind === "matrix" ? 11.95 : 11.35), height / 6.4);
  const ox = width * (scene.kind === "matrix" ? 0.5 : 0.435);
  const oy = height * 0.59;
  const horizontal = ([x, , z]: Point) => Math.sin(angle) * x + Math.cos(angle) * z;
  const project = (point: Point): [number, number] => {
    const [x, y, z] = point;
    return [ox + (Math.cos(angle) * x - Math.sin(angle) * z) * scale, oy + (horizontal(point) * Math.sin(elevation) - y * Math.cos(elevation)) * scale];
  };
  const depth = (point: Point) => horizontal(point) * Math.cos(elevation) + point[1] * Math.sin(elevation);

  function path(points: Point[], color: string, lineWidth: number, fill?: string) {
    if (!context) return;
    context.beginPath();
    points.forEach((point, index) => {
      const [x, y] = project(point);
      if (index) context.lineTo(x, y);
      else context.moveTo(x, y);
    });
    if (fill) {
      context.closePath();
      context.fillStyle = fill;
      context.fill();
    }
    context.lineJoin = "round";
    context.lineCap = "round";
    context.lineWidth = lineWidth;
    context.strokeStyle = color;
    context.stroke();
  }

  function paint(boxes: Box[]) {
    const faces = boxes.flatMap(item => visibleFaces(item, angle));
    faces.sort((a, b) => {
      const average = (face: Face) => face.corners.reduce((total, point) => total + depth(point), 0) / face.corners.length;
      return average(a) - average(b);
    });
    for (const face of faces) path(face.corners, "#1d272a50", 0.65, face.color);
  }

  const { shell, furniture, cables, labels } = buildModel(scene);
  paint(shell.slice(0, 1));
  paint(shell.slice(1));
  for (const { points, signal } of cables) {
    path(points, "#172429", 5);
    path(points, sources[signal].color, 2.3);
  }
  paint(furniture);
  for (const label of labels) {
    const [x, y] = project(label.at);
    context.font = `600 ${width < 460 ? 9 : 11}px system-ui`;
    const size = context.measureText(label.text).width;
    context.fillStyle = "#101b1e";
    context.fillRect(x - size / 2 - 5, y - 14, size + 10, 19);
    context.fillStyle = "#f4eee4";
    context.textAlign = "center";
    context.fillText(label.text, x, y);
  }
  return true;
}
