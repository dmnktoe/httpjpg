import type { SceneFace } from "@/lib/dock-scene";

export interface SceneFacesProps {
  id: string;
  faces: SceneFace[];
}

export function SceneFaces({ id, faces }: SceneFacesProps) {
  return faces.map((face, index) => {
    // A face of one colour is one node instead of five: a lathe has hundreds of them.
    if (face.near === face.far) {
      return (
        <path
          key={face.d}
          d={face.d}
          fill={face.near}
          stroke={face.near}
          strokeWidth="0.35"
          strokeLinejoin="round"
        />
      );
    }
    return (
      <g key={face.d}>
        <linearGradient
          id={`${id}-${index}`}
          gradientUnits="userSpaceOnUse"
          x1={face.from[0]}
          y1={face.from[1]}
          x2={face.to[0]}
          y2={face.to[1]}
        >
          <stop offset="0" stopColor={face.near} />
          <stop offset="1" stopColor={face.far} />
        </linearGradient>
        <path
          d={face.d}
          fill={`url(#${id}-${index})`}
          stroke={`url(#${id}-${index})`}
          strokeWidth="0.35"
          strokeLinejoin="round"
        />
      </g>
    );
  });
}
