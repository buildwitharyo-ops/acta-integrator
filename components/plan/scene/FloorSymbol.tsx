import {
  cameraBasis,
  dimensions,
  opticalOrigin,
  pitchedEnvelope,
  type Entity,
} from "@/lib/plan/model";

import { TCC } from "@/lib/plan/products";

export function FloorSymbol({ entity }: { entity: Entity }) {
  const { width: w, depth: d } = pitchedEnvelope(entity);
  const x = -w / 2,
    z = -d / 2;
  if (entity.kind === "table")
    return (
      <g fill="#c7a179" stroke="#796349">
        {entity.params.shape === "oval" ? (
          <ellipse rx={w / 2} ry={d / 2} />
        ) : (
          <rect x={x} y={z} width={w} height={d} rx={Math.min(0.13, w / 10)} />
        )}
        <path
          d={`M 0 ${-d * 0.34} V ${d * 0.34}`}
          stroke="#917759"
          strokeDasharray=".08 .04"
        />
      </g>
    );
  if (entity.kind === "chair")
    return (
      <g fill="#536462" stroke="#344444">
        <rect
          x={x + w * 0.06}
          y={z + d * 0.06}
          width={w * 0.88}
          height={d * 0.94}
          rx={w * 0.16}
        />
        <rect
          x={x}
          y={z}
          width={w}
          height={d * 0.22}
          rx={w * 0.08}
          fill="#78908c"
        />
      </g>
    );
  if (entity.kind === "display" || entity.kind === "screen")
    return (
      <g>
        <rect
          x={x}
          y={z}
          width={w}
          height={d}
          rx={d * 0.2}
          fill="#233436"
          stroke="#162829"
        />
        <path
          d={`M ${x} ${d / 2} h ${w}`}
          stroke="#4f9096"
          strokeWidth=".045"
        />
      </g>
    );
  if (entity.profileId === TCC) {
    return (
      <g>
        <rect x={x} y={z} width={w} height={d} rx={0.006} fill="#e6e7e2" stroke="#5d6865" />
        <rect x={x + 0.025} y={z + 0.025} width={w - 0.05} height={d - 0.05} fill="none" stroke="#a7afaa" strokeWidth={0.008} />
      </g>
    );
  }
  if (["tableMic", "ceilingMic", "speaker"].includes(entity.kind))
    return (
      <g>
        <ellipse
          rx={w / 2}
          ry={d / 2}
          fill={entity.kind === "tableMic" ? "#394747" : "#f5f1e8"}
          stroke="#425253"
        />
        <ellipse rx={w * 0.25} ry={d * 0.25} fill="none" stroke="#667777" />
      </g>
    );
  // The containing SVG group already carries the mount yaw. Resolve the optical
  // centre and the two ends of the glass into that group's X/Z coordinates.
  let lensX = 0;
  let lensZ = Math.cos(entity.pitch) * dimensions(entity).depth / 2;
  let edgeX = -w / 4;
  let edgeZ = 0;
  if (entity.kind === "camera") {
    const origin = opticalOrigin(entity);
    const { right } = cameraBasis(entity);
    const cos = Math.cos(entity.yaw);
    const sin = Math.sin(entity.yaw);
    const dx = origin.x - entity.x;
    const dz = origin.z - entity.z;
    lensX = dx * cos - dz * sin;
    lensZ = dx * sin + dz * cos;
    edgeX = (right.x * cos - right.z * sin) * w / 4;
    edgeZ = (right.x * sin + right.z * cos) * w / 4;
  }
  return (
    <g>
      <rect
        x={x}
        y={z}
        width={w}
        height={d}
        rx={Math.min(0.04, w / 4)}
        fill={entity.kind === "camera" ? "#455557" : "#c6c7bb"}
        stroke="#465556"
      />
      {entity.kind === "camera" && (
        <line x1={0} y1={0} x2={lensX} y2={lensZ} stroke="#6bb3bc" strokeWidth=".022" />
      )}
      <path
        d={`M ${lensX + edgeX} ${lensZ + edgeZ} l ${-2 * edgeX} ${-2 * edgeZ}`}
        stroke="#3f929e"
        strokeWidth=".05"
      />
    </g>
  );
}
