import { GLYPHS, MARKS } from "../lib/brands";

/**
 * One skill mark: a brand logo where the vendor has one, else the concept glyph drawn for it,
 * else nothing. Colour is `currentColor` unless `brandColor` is passed.
 */
export function BrandMark({ skill, size = 14, brandColor = false, className = "" }) {
  // Brand marks are filled paths and concept glyphs are stroked, on one grid and one component.
  const mark = MARKS[skill];
  const glyph = mark ? null : GLYPHS[skill];
  const art = mark ?? glyph;
  if (!art) return null;

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={glyph ? "none" : "currentColor"}
      stroke={glyph ? "currentColor" : undefined}
      strokeWidth={glyph ? 1.6 : undefined}
      strokeLinecap={glyph ? "round" : undefined}
      strokeLinejoin={glyph ? "round" : undefined}
      className={className}
      style={brandColor ? { color: art.hex } : undefined}
    >
      <path d={art.d} />
    </svg>
  );
}
