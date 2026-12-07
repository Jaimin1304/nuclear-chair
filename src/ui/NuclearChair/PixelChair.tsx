import type { SVGProps } from 'react';
export function PixelChair({
  size = 24,
  ...props
}: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      {...props}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        d="M6 2h12v2h2v7h2v8h-2v3h-3v-3H7v3H4v-3H2v-8h2V4h2Zm1 3v8h10V5ZM5 13v3h14v-3h-2v3H7v-3Z"
        fillRule="evenodd"
      />
    </svg>
  );
}
