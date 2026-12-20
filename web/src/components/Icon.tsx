const paths = {
  check: 'M3 8.5l3.4 3.5L13 4.5',
  cross: 'M4 4l8 8M12 4l-8 8',
  dash: 'M3.5 8h9',
  back: 'M10 3L5 8l5 5',
};

interface Props {
  name: keyof typeof paths;
  size?: number;
}

/** Only decoration: the text next to it must say the same. */
export function Icon({ name, size = 16 }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={size < 14 ? 3 : 2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
