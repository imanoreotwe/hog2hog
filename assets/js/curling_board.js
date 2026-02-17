/**
 * Curling board: ice sheet with house (concentric rings).
 * ViewBox uses the container's actual pixel dimensions; all coordinates scale from that.
 *
 * Ring diameters (standard): 12ft (outer), 8ft, 4ft, button (center).
 * Lines: back line 6 ft behind tee, hog line 21 ft in front of tee (WCF).
 */

// Proportional positions (0–1) from top of viewBox: back line, tee, hog (same layout as 180-unit reference)
const TEE_Y_RATIO = 52 / 180
const BACK_LINE_Y_RATIO = 22 / 180
const HOG_LINE_Y_RATIO = 157 / 180

// House ring radii as fraction of viewBox height (from 180-unit reference: 48, 32, 16, 4)
const R12_RATIO = 48 / 180
const R8_RATIO = 32 / 180
const R4_RATIO = 16 / 180
const BUTTON_R_RATIO = 5 / 180

function createCurlingSVG(viewBoxWidth, viewBoxHeight) {
  const w = viewBoxWidth
  const h = viewBoxHeight

  const houseCx = w / 2
  const houseCy = h * TEE_Y_RATIO
  const teeY = houseCy
  const backLineY = h * BACK_LINE_Y_RATIO
  const hogLineY = h * HOG_LINE_Y_RATIO
  const r12 = h * R12_RATIO
  const r8 = h * R8_RATIO
  const r4 = h * R4_RATIO
  const buttonR = Math.max(1.5, h * BUTTON_R_RATIO)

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
  sheet.setAttribute("fill", "#e0f4ff")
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
  baseline.setAttribute("stroke-width", String(strokeWidth * 1.5))
  svg.appendChild(baseline)

  // Tee line: through center of house
  const teeLine = document.createElementNS("http://www.w3.org/2000/svg", "line")
  teeLine.setAttribute("x1", 0)
  teeLine.setAttribute("y1", teeY)
  teeLine.setAttribute("x2", w)
  teeLine.setAttribute("y2", teeY)
  teeLine.setAttribute("stroke", "#475569")
  teeLine.setAttribute("stroke-width", String(strokeWidth * 1.5))
  svg.appendChild(teeLine)

  // Hog line: 21 ft in front of tee
  const hogLine = document.createElementNS("http://www.w3.org/2000/svg", "line")
  hogLine.setAttribute("x1", 0)
  hogLine.setAttribute("y1", hogLineY)
  hogLine.setAttribute("x2", w)
  hogLine.setAttribute("y2", hogLineY)
  hogLine.setAttribute("stroke", "#334155")
  hogLine.setAttribute("stroke-width", String(strokeWidth * 1.5))
  hogLine.setAttribute("stroke-dasharray", `${6 * strokeWidth} ${4 * strokeWidth}`)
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
  ring12.setAttribute("fill-opacity", "0.35")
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
  ring4.setAttribute("fill", "#dc2626")
  ring4.setAttribute("fill-opacity", "0.5")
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
