type ColorDotProps = {
  color: string;
};

export const ColorDot = ({ color }: ColorDotProps) => (
  <span
    className="size-3 shrink-0 rounded-full"
    style={{ backgroundColor: color }}
  />
);
