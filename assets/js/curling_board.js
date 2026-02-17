/**
 * Curling board: ice sheet with house (concentric rings) and sliding stones.
 * ViewBox uses the container's actual pixel dimensions; all coordinates scale from feet (WCF).
 *
 * Ring diameters: 12 ft, 8 ft, 4 ft; button at center.
 * Lines: back line 6 ft behind tee, hog line 21 ft in front of tee.
 */

// Visible sheet segment: back line to hog line (feet)
const SHEET_FEET_VISIBLE = 27
// Sheet half-width (feet from center line)
const SHEET_HALF_WIDTH_FT = 7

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

// Stone: WCF diameter ~1.125 ft
const STONE_RADIUS_FT = 0.5625

// Physics: friction per 60fps frame, min speed to stop (ft/s)
const FRICTION = 0.987
const MIN_SPEED_FT_S = 0.08
const RELEASE_ZONE_Y_FEET_MIN = 24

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

/** Convert feet (x from center, y from back line) to SVG x,y. */
function feetToSvg(geometry, xFeet, yFeet) {
  const x = geometry.houseCx + xFeet * geometry.feetToUnits
  const y = geometry.backLineY - yFeet * geometry.feetToUnits
  return { x, y }
}

/** Convert SVG coords to feet. */
function svgToFeet(geometry, x, y) {
  const xFeet = (x - geometry.houseCx) / geometry.feetToUnits
  const yFeet = (geometry.backLineY - y) / geometry.feetToUnits
  return { xFeet, yFeet }
}

// Handle colors like real stones (red / yellow)
const STONE_HANDLE_COLORS = ["#dc2626", "#ca8a04"]

function drawStones(geometry, stones, stonesGroup) {
  stonesGroup.innerHTML = ""
  const r = STONE_RADIUS_FT * geometry.feetToUnits
  const bandWidth = Math.max(0.8, geometry.feetToUnits * 0.08)
  const handleRadiusRatio = 0.38
  const handleR = r * handleRadiusRatio

  for (const stone of stones) {
    const { x, y } = feetToSvg(geometry, stone.xFeet, stone.yFeet)
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g")
    g.setAttribute("class", "curling-stone")
    g.setAttribute("transform", `translate(${x},${y})`)

    // Running band (polished granite ring – slightly darker than body)
    const band = document.createElementNS("http://www.w3.org/2000/svg", "circle")
    band.setAttribute("r", r)
    band.setAttribute("fill", "none")
    band.setAttribute("stroke", "#8b9aab")
    band.setAttribute("stroke-width", String(bandWidth))
    g.appendChild(band)

    // Body (dome) – light granite with gradient
    const body = document.createElementNS("http://www.w3.org/2000/svg", "circle")
    body.setAttribute("r", r - bandWidth * 0.6)
    body.setAttribute("fill", "url(#curling-stone-body-gradient)")
    body.setAttribute("stroke", "#9ca8b8")
    body.setAttribute("stroke-width", String(Math.max(0.3, bandWidth * 0.4)))
    g.appendChild(body)

    // Handle (recessed center – red or yellow)
    const handleColor = STONE_HANDLE_COLORS[stone.id % STONE_HANDLE_COLORS.length]
    const handle = document.createElementNS("http://www.w3.org/2000/svg", "circle")
    handle.setAttribute("r", handleR)
    handle.setAttribute("fill", handleColor)
    handle.setAttribute("stroke", "#64748b")
    handle.setAttribute("stroke-width", String(Math.max(0.25, geometry.feetToUnits * 0.02)))
    g.appendChild(handle)

    stonesGroup.appendChild(g)
  }
}

function tickStones(stones, dt) {
  const friction = Math.pow(FRICTION, dt * 60)
  for (const s of stones) {
    s.xFeet += s.vxFeet * dt
    s.yFeet += s.vyFeet * dt
    s.vxFeet *= friction
    s.vyFeet *= friction
    const speed = Math.hypot(s.vxFeet, s.vyFeet)
    if (speed < MIN_SPEED_FT_S) {
      s.vxFeet = 0
      s.vyFeet = 0
    }
    // Clamp to sheet
    s.xFeet = Math.max(-SHEET_HALF_WIDTH_FT, Math.min(SHEET_HALF_WIDTH_FT, s.xFeet))
    s.yFeet = Math.max(0, Math.min(SHEET_FEET_VISIBLE, s.yFeet))
    if (s.yFeet <= 0 || s.yFeet >= SHEET_FEET_VISIBLE) s.vxFeet = s.vyFeet = 0
  }
}

/**
 * Mount a curling board inside the given container with sliding stones.
 * Click near the hog line (top) to throw a stone toward the house.
 */
export function mountCurlingBoard(container) {
  if (!container) return

  const state = { stones: [], nextId: 0 }
  let currentSvg = null
  let currentGeometry = null
  let currentStonesGroup = null
  let rafId = null
  let lastTime = 0

  function render(width, height) {
    if (!width || !height) return
    const { svg, geometry, stonesGroup } = createCurlingSVG(width, height)
    if (currentSvg && currentSvg.parentNode) currentSvg.parentNode.removeChild(currentSvg)
    container.appendChild(svg)
    currentSvg = svg
    currentGeometry = geometry
    currentStonesGroup = stonesGroup
    drawStones(geometry, state.stones, stonesGroup)
  }

  function onBoardClick(ev) {
    if (!currentSvg || !currentGeometry) return
    const rect = currentSvg.getBoundingClientRect()
    const pt = currentSvg.createSVGPoint()
    pt.x = ev.clientX
    pt.y = ev.clientY
    const svgPt = pt.matrixTransform(currentSvg.getScreenCTM().inverse())
    const { xFeet, yFeet } = svgToFeet(currentGeometry, svgPt.x, svgPt.y)
    if (yFeet < RELEASE_ZONE_Y_FEET_MIN || yFeet > SHEET_FEET_VISIBLE) return
    const id = state.nextId++
    const vyFeet = -12 - Math.random() * 4
    const vxFeet = (Math.random() - 0.5) * 1.5
    state.stones.push({
      id,
      xFeet,
      yFeet,
      vxFeet,
      vyFeet
    })
    if (rafId == null) {
      lastTime = performance.now()
      rafId = requestAnimationFrame(loop)
    }
  }

  function loop(now) {
    const dt = Math.min((now - lastTime) / 1000, 1 / 30)
    lastTime = now
    tickStones(state.stones, dt)
    if (currentGeometry && currentStonesGroup) {
      drawStones(currentGeometry, state.stones, currentStonesGroup)
    }
    const anyMoving = state.stones.some(s => s.vxFeet !== 0 || s.vyFeet !== 0)
    rafId = anyMoving ? requestAnimationFrame(loop) : null
  }

  const observer = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const { width, height } = entry.contentRect
      render(Math.round(width), Math.round(height))
    }
  })

  container.addEventListener("click", onBoardClick)
  observer.observe(container)
  const w = container.clientWidth
  const h = container.clientHeight
  render(Math.round(w), Math.round(h))

  return () => {
    container.removeEventListener("click", onBoardClick)
    observer.disconnect()
    if (rafId != null) cancelAnimationFrame(rafId)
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
