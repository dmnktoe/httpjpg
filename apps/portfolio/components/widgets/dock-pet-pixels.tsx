import { PET_COLORS } from "@/lib/dock-pet/pixels";

export interface DockPetPixelsProps {
  rows: string[];
  x?: number;
  y?: number;
}

export function DockPetPixels({ rows, x = 0, y = 0 }: DockPetPixelsProps) {
  return (
    <>
      {rows.flatMap((row, rowIndex) =>
        [...row].map((key, column) => {
          const fill = PET_COLORS[key];
          return fill ? (
            <rect
              key={`${column}-${rowIndex}`}
              x={x + column}
              y={y + rowIndex}
              width={1}
              height={1}
              fill={fill}
            />
          ) : null;
        }),
      )}
    </>
  );
}
