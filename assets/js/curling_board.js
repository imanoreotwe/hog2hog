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
const TOP_GAP_RATIO = 0.1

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
    
    // Apply grey filter if stone has hit the side
    if (stone.hitSide) {
      g.setAttribute("opacity", "0.4")
    }

    // Running band (polished granite ring – slightly darker than body)
    const band = document.createElementNS("http://www.w3.org/2000/svg", "circle")
    band.setAttribute("r", r)
    band.setAttribute("fill", "none")
    band.setAttribute("stroke", stone.hitSide ? "#6b7280" : "#8b9aab")
    band.setAttribute("stroke-width", String(bandWidth))
    g.appendChild(band)

    // Body (dome) – light granite with gradient or grey if hit side
    const body = document.createElementNS("http://www.w3.org/2000/svg", "circle")
    body.setAttribute("r", r - bandWidth * 0.6)
    if (stone.hitSide) {
      body.setAttribute("fill", "#9ca3af")
    } else {
      body.setAttribute("fill", "url(#curling-stone-body-gradient)")
    }
    body.setAttribute("stroke", stone.hitSide ? "#6b7280" : "#9ca8b8")
    body.setAttribute("stroke-width", String(Math.max(0.3, bandWidth * 0.4)))
    g.appendChild(body)

    // Handle (recessed center – red or yellow, or grey if hit side)
    let handleColor
    if (stone.hitSide) {
      handleColor = "#6b7280"
    } else {
      handleColor = STONE_HANDLE_COLORS[stone.id % STONE_HANDLE_COLORS.length]
    }
    const handle = document.createElementNS("http://www.w3.org/2000/svg", "circle")
    handle.setAttribute("r", handleR)
    handle.setAttribute("fill", handleColor)
    handle.setAttribute("stroke", "#64748b")
    handle.setAttribute("stroke-width", String(Math.max(0.25, geometry.feetToUnits * 0.02)))
    g.appendChild(handle)

    stonesGroup.appendChild(g)
  }
}

/**
 * Check if two stones are colliding (overlapping circles).
 * @param {Object} s1 - First stone
 * @param {Object} s2 - Second stone
 * @returns {boolean} True if stones are colliding
 */
function areStonesColliding(s1, s2) {
  // Skip collision if either stone has hit the side
  if (s1.hitSide || s2.hitSide) return false
  const dx = s2.xFeet - s1.xFeet
  const dy = s2.yFeet - s1.yFeet
  const distance = Math.hypot(dx, dy)
  const minDistance = 2 * STONE_RADIUS_FT
  return distance < minDistance && distance > 0
}

/**
 * Resolve collision between two stones using elastic collision physics.
 * Assumes stones have equal mass (curling stones are standardized).
 * @param {Object} s1 - First stone
 * @param {Object} s2 - Second stone
 */
function resolveCollision(s1, s2) {
  const dx = s2.xFeet - s1.xFeet
  const dy = s2.yFeet - s1.yFeet
  const distance = Math.hypot(dx, dy)
  
  if (distance === 0) return // Avoid division by zero
  
  // Normalize collision vector
  const nx = dx / distance
  const ny = dy / distance
  
  // Separate stones to prevent overlap (move them apart)
  const overlap = 2 * STONE_RADIUS_FT - distance
  const separationX = nx * overlap * 0.5
  const separationY = ny * overlap * 0.5
  s1.xFeet -= separationX
  s1.yFeet -= separationY
  s2.xFeet += separationX
  s2.yFeet += separationY
  
  // Calculate relative velocity
  const dvx = s2.vxFeet - s1.vxFeet
  const dvy = s2.vyFeet - s1.vyFeet
  
  // Calculate relative velocity along collision normal
  const relativeSpeed = dvx * nx + dvy * ny
  
  // Only resolve if stones are moving toward each other
  if (relativeSpeed > 0) return
  
  // Elastic collision response for equal mass objects
  // Exchange velocity component along collision normal
  const impulse = relativeSpeed
  s1.vxFeet += impulse * nx
  s1.vyFeet += impulse * ny
  s2.vxFeet -= impulse * nx
  s2.vyFeet -= impulse * ny
}

function tickStones(stones, dt, geometry) {
  const friction = Math.pow(FRICTION, dt * 60)
  
  // Calculate actual board boundaries in feet
  // SVG goes from x=0 to x=geometry.w, with houseCx at center (geometry.w/2)
  // Convert SVG boundaries to feet coordinates
  const leftEdgeFeet = (0 - geometry.houseCx) / geometry.feetToUnits
  const rightEdgeFeet = (geometry.w - geometry.houseCx) / geometry.feetToUnits
  const leftBoundary = leftEdgeFeet + STONE_RADIUS_FT
  const rightBoundary = rightEdgeFeet - STONE_RADIUS_FT
  
  // Bottom boundary: Convert bottom edge of SVG (y = geometry.h) to feet coordinates
  // yFeet = (geometry.backLineY - y) / geometry.feetToUnits
  // Bottom edge is at y = geometry.h, so:
  const bottomEdgeFeet = (geometry.backLineY - geometry.h) / geometry.feetToUnits
  const bottomBoundary = bottomEdgeFeet + STONE_RADIUS_FT
  
  // Update positions and check for boundary collisions
  for (const s of stones) {
    if (!s.hitSide) {
      s.xFeet += s.vxFeet * dt
      s.yFeet += s.vyFeet * dt
      
      // Check for side collisions (left and right boundaries of actual board)
      if (s.xFeet < leftBoundary) {
        s.xFeet = leftBoundary
        s.vxFeet = -s.vxFeet * 0.8 // Bounce with some energy loss
        s.hitSide = true
      } else if (s.xFeet > rightBoundary) {
        s.xFeet = rightBoundary
        s.vxFeet = -s.vxFeet * 0.8 // Bounce with some energy loss
        s.hitSide = true
      }
      
      // Check for bottom collision (actual bottom edge of board)
      if (s.yFeet < bottomBoundary) {
        s.yFeet = bottomBoundary
        s.vyFeet = -s.vyFeet * 0.8 // Bounce with some energy loss
        s.hitSide = true
      }
    } else {
      // Stone has hit boundary - continue moving but don't interact
      s.xFeet += s.vxFeet * dt
      s.yFeet += s.vyFeet * dt
    }
    
    s.vxFeet *= friction
    s.vyFeet *= friction
    const speed = Math.hypot(s.vxFeet, s.vyFeet)
    if (speed < MIN_SPEED_FT_S) {
      s.vxFeet = 0
      s.vyFeet = 0
    }
  }
  
  // Check for collisions between all pairs of stones (only active stones)
  for (let i = 0; i < stones.length; i++) {
    for (let j = i + 1; j < stones.length; j++) {
      const s1 = stones[i]
      const s2 = stones[j]
      if (areStonesColliding(s1, s2)) {
        resolveCollision(s1, s2)
      }
    }
  }
  
  // Remove stones that have hit the side and stopped moving
  for (let i = stones.length - 1; i >= 0; i--) {
    const s = stones[i]
    if (s.hitSide && s.vxFeet === 0 && s.vyFeet === 0) {
      stones.splice(i, 1)
    }
  }
}

// Default velocity range: weight 0 = draw (~6 ft/s), weight 1 = heavy (~18 ft/s)
const VELOCITY_MIN_FT_S = 6
const VELOCITY_MAX_FT_S = 25
// Curl: max lateral speed in ft/s (positive = right when throwing from hog)
const CURL_MAX_FT_S = 2

/**
 * Mount a curling board inside the given container with sliding stones.
 * Click near the hog line (top) to throw a stone toward the house.
 * @param {HTMLElement} container - Board container
 * @param {{ getNextThrowParams?: () => { weight: number, curl: number } }} [options] - Optional. getNextThrowParams() may return weight in [0,1] (0=draw, 1=heavy) and curl in [-1,1] (negative=left, positive=right). Omitted or invalid values use defaults.
 */
export function mountCurlingBoard(container, options = {}) {
  if (!container) return

  const state = { stones: [], nextId: 0 }
  let currentSvg = null
  let currentGeometry = null
  let currentStonesGroup = null
  let rafId = null
  let lastTime = 0
  const getNextThrowParams = options.getNextThrowParams || (() => ({ weight: 0.5, curl: 0 }))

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
    const pt = currentSvg.createSVGPoint()
    pt.x = ev.clientX
    pt.y = ev.clientY
    const svgPt = pt.matrixTransform(currentSvg.getScreenCTM().inverse())
    const { xFeet, yFeet } = svgToFeet(currentGeometry, svgPt.x, svgPt.y)
    if (yFeet < SHEET_FEET_VISIBLE || yFeet > SHEET_FEET_VISIBLE*(1+TOP_GAP_RATIO)) return
    const params = getNextThrowParams()
    const weight = typeof params.weight === "number" && params.weight >= 0 && params.weight <= 1 ? params.weight : 0.5
    const curl = typeof params.curl === "number" && params.curl >= -1 && params.curl <= 1 ? params.curl : 0
    const speedFtS = VELOCITY_MIN_FT_S + weight * (VELOCITY_MAX_FT_S - VELOCITY_MIN_FT_S)
    const vyFeet = -speedFtS
    const vxFeet = curl * CURL_MAX_FT_S
    const id = state.nextId++
    state.stones.push({
      id,
      xFeet,
      yFeet,
      vxFeet,
      vyFeet,
      hitSide: false
    })
    if (rafId == null) {
      lastTime = performance.now()
      rafId = requestAnimationFrame(loop)
    }
  }

  function loop(now) {
    const dt = Math.min((now - lastTime) / 1000, 1 / 30)
    lastTime = now
    if (currentGeometry) {
      tickStones(state.stones, dt, currentGeometry)
    }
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
 * Reads weight from #stone-weight (0–100 → 0–1) and curl from #stone-curl (-100–100 → -1–1) if present.
 * Call once on DOMContentLoaded.
 */
export function initCurlingBoards() {
  const el = document.getElementById("curling-board") || document.querySelector("[data-curling-board]")
  if (!el) return

  const weightInput = document.getElementById("stone-weight")
  const curlInput = document.getElementById("stone-curl")
  const weightOutput = document.getElementById("stone-weight-value")
  const curlOutput = document.getElementById("stone-curl-value")

  function getNextThrowParams() {
    const weight = weightInput ? Math.max(0, Math.min(1, Number(weightInput.value) / 100)) : 0.5
    const curl = curlInput ? Math.max(-1, Math.min(1, Number(curlInput.value) / 100)) : 0
    return { weight, curl }
  }

  if (weightInput && weightOutput) {
    weightInput.addEventListener("input", () => { weightOutput.textContent = `${weightInput.value}%` })
    weightOutput.textContent = `${weightInput.value}%`
  }
  if (curlInput && curlOutput) {
    curlInput.addEventListener("input", () => { curlOutput.textContent = curlInput.value })
    curlOutput.textContent = curlInput.value
  }

  mountCurlingBoard(el, { getNextThrowParams })
}
