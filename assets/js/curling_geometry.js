/**
 * Coordinate conversion between feet (x from center, y from back line) and SVG x,y.
 */

/** Convert feet (x from center, y from back line) to SVG x,y. */
export function feetToSvg(geometry, xFeet, yFeet) {
  const x = geometry.houseCx + xFeet * geometry.feetToUnits
  const y = geometry.backLineY - yFeet * geometry.feetToUnits
  return { x, y }
}

/** Convert SVG coords to feet. */
export function svgToFeet(geometry, x, y) {
  const xFeet = (x - geometry.houseCx) / geometry.feetToUnits
  const yFeet = (geometry.backLineY - y) / geometry.feetToUnits
  return { xFeet, yFeet }
}
