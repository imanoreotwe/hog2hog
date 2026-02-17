/**
 * Curling board: ice sheet with house (concentric rings).
 * ViewBox uses the container's actual pixel dimensions; all coordinates scale from feet (WCF).
 *
 * Ring diameters: 12 ft, 8 ft, 4 ft; button at center.
 * Lines: back line 6 ft behind tee, hog line 21 ft in front of tee.
 */

// Visible sheet segment: back line to hog line (feet)
const SHEET_FEET_VISIBLE = 27

// Space between back line and bottom of container (fraction of viewBox height)
const BOTTOM_GAP_RATIO = 0.1
// Space between hog line and top of container
const TOP_GAP_RATIO = 0.08

// Line positions in feet from back line
const BACK_LINE_FT = 0
const TEE_FEET_FROM_BACK = 6
const HOG_LINE_FEET_FROM_BACK = 27

// House ring radii in feet (diameters 12, 8, 4 ft)
const R12_FT = 6
const R8_FT = 4
const R4_FT = 2
const BUTTON_RADIUS_FT = 0.75

function createCurlingSVG(viewBoxWidth, viewBoxHeight) {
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
  //hogLine.setAttribute("stroke-dasharray", `${6 * strokeWidth} ${4 * strokeWidth}`)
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

  return svg
}

/**
 * Mount a curling board inside the given container.
 * ViewBox width/height come from the container's contentRect; board is redrawn on resize.
 */
export function mountCurlingBoard(container) {
  if (!container) return

  let currentSvg = null

  function render(width, height) {
    if (!width || !height) return
    const svg = createCurlingSVG(width, height)
    if (currentSvg && currentSvg.parentNode) currentSvg.parentNode.removeChild(currentSvg)
    container.appendChild(svg)
    currentSvg = svg
  }

  const observer = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const { width, height } = entry.contentRect
      render(Math.round(width), Math.round(height))
    }
  })

  observer.observe(container)
  const w = container.clientWidth
  const h = container.clientHeight
  render(Math.round(w), Math.round(h))

  return () => {
    observer.disconnect()
    if (currentSvg && currentSvg.parentNode) currentSvg.parentNode.removeChild(currentSvg)
  }
}

/**
 * Initialize all elements with data-curling-board (or id="curling-board").
 * Call once on DOMContentLoaded.
 */
export function initCurlingBoards() {
  const el = document.getElementById("curling-board") || document.querySelector("[data-curling-board]")
  if (el) mountCurlingBoard(el)
}
