/**
 * Builds the curling board SVG: ice sheet, lines, house rings, stone gradient, stones group.
 * ViewBox uses the container's pixel dimensions; coordinates scale from feet (WCF).
 */

import {
  SHEET_FEET_VISIBLE,
  SHEET_HALF_WIDTH_FT,
  BOTTOM_GAP_RATIO,
  TOP_GAP_RATIO,
  TEE_FEET_FROM_BACK,
  R12_FT,
  R8_FT,
  R4_FT,
  BUTTON_RADIUS_FT
} from "./curling_constants.js"

export function createCurlingSVG(viewBoxWidth, viewBoxHeight) {
  const w = viewBoxWidth
  const h = viewBoxHeight

  const topGap = h * TOP_GAP_RATIO
  const bottomGap = h * BOTTOM_GAP_RATIO
  const sheetHeight = h - topGap - bottomGap
  const feetToUnits = sheetHeight / SHEET_FEET_VISIBLE

  const houseCx = w / 2
  // Flip so house is at bottom; hog at top (below top gap), back line above bottom gap
  const hogLineY = topGap
  const backLineY = h - bottomGap
  const teeY = backLineY - TEE_FEET_FROM_BACK * feetToUnits
  const houseCy = teeY

  const r12 = R12_FT * feetToUnits
  const r8 = R8_FT * feetToUnits
  const r4 = R4_FT * feetToUnits
  const buttonR = Math.max(1.5, BUTTON_RADIUS_FT * feetToUnits)

  const strokeWidth = Math.max(1, Math.min(2, w / 200))

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg")
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`)
  svg.setAttribute("preserveAspectRatio", "xMidYMid meet")
  svg.setAttribute("aria-hidden", "true")
  svg.classList.add("curling-board-svg")
  svg.setAttribute("width", String(w))
  svg.setAttribute("height", String(h))

  // Ice sheet base
  const sheet = document.createElementNS("http://www.w3.org/2000/svg", "rect")
  sheet.setAttribute("width", w)
  sheet.setAttribute("height", h)
  sheet.setAttribute("fill", "white")
  sheet.setAttribute("stroke", "#b8d4e8")
  sheet.setAttribute("stroke-width", String(strokeWidth))
  svg.appendChild(sheet)

  // Baseline (back line): 6 ft behind tee
  const baseline = document.createElementNS("http://www.w3.org/2000/svg", "line")
  baseline.setAttribute("x1", 0)
  baseline.setAttribute("y1", backLineY)
  baseline.setAttribute("x2", w)
  baseline.setAttribute("y2", backLineY)
  baseline.setAttribute("stroke", "#64748b")
  baseline.setAttribute("stroke-opacity", "0.5")
  baseline.setAttribute("stroke-width", String(strokeWidth * 1.5))
  svg.appendChild(baseline)

  // Tee line: through center of house
  const teeLine = document.createElementNS("http://www.w3.org/2000/svg", "line")
  teeLine.setAttribute("x1", 0)
  teeLine.setAttribute("y1", teeY)
  teeLine.setAttribute("x2", w)
  teeLine.setAttribute("y2", teeY)
  teeLine.setAttribute("stroke", "#475569")
  teeLine.setAttribute("stroke-opacity", "0.5")
  teeLine.setAttribute("stroke-width", String(strokeWidth * 1.5))
  svg.appendChild(teeLine)

  // Hog line: 21 ft in front of tee
  const hogLine = document.createElementNS("http://www.w3.org/2000/svg", "line")
  hogLine.setAttribute("x1", 0)
  hogLine.setAttribute("y1", hogLineY)
  hogLine.setAttribute("x2", w)
  hogLine.setAttribute("y2", hogLineY)
  hogLine.setAttribute("stroke", "#5cda40")
  hogLine.setAttribute("stroke-opacity", "0.5")
  hogLine.setAttribute("stroke-width", String(strokeWidth * 4))
  svg.appendChild(hogLine)

  // Center line: runs down the middle of the sheet
  const centerLine = document.createElementNS("http://www.w3.org/2000/svg", "line")
  centerLine.setAttribute("x1", houseCx)
  centerLine.setAttribute("y1", 0)
  centerLine.setAttribute("x2", houseCx)
  centerLine.setAttribute("y2", h)
  centerLine.setAttribute("stroke", "#94a3b8")
  centerLine.setAttribute("stroke-width", String(strokeWidth))
  centerLine.setAttribute("stroke-dasharray", `${3 * strokeWidth} ${3 * strokeWidth}`)
  svg.appendChild(centerLine)

  // House: 12-foot ring (blue)
  const ring12 = document.createElementNS("http://www.w3.org/2000/svg", "circle")
  ring12.setAttribute("cx", houseCx)
  ring12.setAttribute("cy", houseCy)
  ring12.setAttribute("r", r12)
  ring12.setAttribute("fill", "#3b82f6")
  ring12.setAttribute("fill-opacity", "0.5")
  svg.appendChild(ring12)

  // 8-foot ring (white)
  const ring8 = document.createElementNS("http://www.w3.org/2000/svg", "circle")
  ring8.setAttribute("cx", houseCx)
  ring8.setAttribute("cy", houseCy)
  ring8.setAttribute("r", r8)
  ring8.setAttribute("fill", "#f8fafc")
  svg.appendChild(ring8)

  // 4-foot ring (red)
  const ring4 = document.createElementNS("http://www.w3.org/2000/svg", "circle")
  ring4.setAttribute("cx", houseCx)
  ring4.setAttribute("cy", houseCy)
  ring4.setAttribute("r", r4)
  ring4.setAttribute("fill", "#5cda40")
  ring4.setAttribute("fill-opacity", "0.7")
  svg.appendChild(ring4)

  // Button (center)
  const button = document.createElementNS("http://www.w3.org/2000/svg", "circle")
  button.setAttribute("cx", houseCx)
  button.setAttribute("cy", houseCy)
  button.setAttribute("r", buttonR)
  button.setAttribute("fill", "#f8fafc")
  svg.appendChild(button)

  // Light granite gradient (Ailsa Craig–style: pale gray with slight blue)
  const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs")
  const stoneGradient = document.createElementNS("http://www.w3.org/2000/svg", "radialGradient")
  stoneGradient.setAttribute("id", "curling-stone-body-gradient")
  ;[
    ["0%", "#e8eef4"],
    ["40%", "#d1dae5"],
    ["75%", "#b8c4d0"],
    ["100%", "#9ca8b8"]
  ].forEach(([offset, color]) => {
    const stop = document.createElementNS("http://www.w3.org/2000/svg", "stop")
    stop.setAttribute("offset", offset)
    stop.setAttribute("stop-color", color)
    stoneGradient.appendChild(stop)
  })
  defs.appendChild(stoneGradient)
  svg.appendChild(defs)

  // Stones layer (drawn on top)
  const stonesGroup = document.createElementNS("http://www.w3.org/2000/svg", "g")
  stonesGroup.setAttribute("class", "curling-stones")
  svg.appendChild(stonesGroup)

  const geometry = {
    w, h, houseCx, houseCy, backLineY, hogLineY, feetToUnits,
    sheetTop: hogLineY, sheetBottom: backLineY,
    sheetLeft: houseCx - SHEET_HALF_WIDTH_FT * feetToUnits,
    sheetRight: houseCx + SHEET_HALF_WIDTH_FT * feetToUnits
  }
  return { svg, geometry, stonesGroup }
}
