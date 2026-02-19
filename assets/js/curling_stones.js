/**
 * Stone rendering and physics: draw stones, collision detection, and simulation tick.
 */

import { STONE_RADIUS_FT, STONE_HANDLE_COLORS, FRICTION, MIN_SPEED_FT_S, CURL_K, V_0, ANGULAR_FRICTION } from "./curling_constants.js"
import { feetToSvg } from "./curling_geometry.js"

export function drawStones(geometry, stones, stonesGroup) {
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

    if (stone.hitSide) {
      g.setAttribute("opacity", "0.4")
    }

    // Running band (polished granite ring)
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
    const handleColor = stone.hitSide
      ? "#6b7280"
      : STONE_HANDLE_COLORS[stone.id % STONE_HANDLE_COLORS.length]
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
 */
export function areStonesColliding(s1, s2) {
  if (s1.hitSide || s2.hitSide) return false
  const dx = s2.xFeet - s1.xFeet
  const dy = s2.yFeet - s1.yFeet
  const distance = Math.hypot(dx, dy)
  const minDistance = 2 * STONE_RADIUS_FT
  return distance < minDistance && distance > 0
}

/**
 * Resolve collision between two stones using elastic collision physics (equal mass).
 */
export function resolveCollision(s1, s2) {
  const dx = s2.xFeet - s1.xFeet
  const dy = s2.yFeet - s1.yFeet
  const distance = Math.hypot(dx, dy)

  if (distance === 0) return

  const nx = dx / distance
  const ny = dy / distance

  const overlap = 2 * STONE_RADIUS_FT - distance
  const separationX = nx * overlap * 0.5
  const separationY = ny * overlap * 0.5
  s1.xFeet -= separationX
  s1.yFeet -= separationY
  s2.xFeet += separationX
  s2.yFeet += separationY

  const dvx = s2.vxFeet - s1.vxFeet
  const dvy = s2.vyFeet - s1.vyFeet
  const relativeSpeed = dvx * nx + dvy * ny

  if (relativeSpeed > 0) return

  const impulse = relativeSpeed
  s1.vxFeet += impulse * nx
  s1.vyFeet += impulse * ny
  s2.vxFeet -= impulse * nx
  s2.vyFeet -= impulse * ny
}

export function tickStones(stones, dt, geometry) {
  const friction = Math.pow(FRICTION, dt * 60)

  const leftEdgeFeet = (0 - geometry.houseCx) / geometry.feetToUnits
  const rightEdgeFeet = (geometry.w - geometry.houseCx) / geometry.feetToUnits
  const leftBoundary = leftEdgeFeet + STONE_RADIUS_FT
  const rightBoundary = rightEdgeFeet - STONE_RADIUS_FT

  const bottomEdgeFeet = (geometry.backLineY - geometry.h) / geometry.feetToUnits
  const bottomBoundary = bottomEdgeFeet + STONE_RADIUS_FT

  for (const s of stones) {
    s.xFeet += s.vxFeet * dt
    s.yFeet += s.vyFeet * dt

    if (!s.hitSide) {
      if (s.xFeet < leftBoundary) {
        s.xFeet = leftBoundary
        s.vxFeet = -s.vxFeet * 0.8
        s.hitSide = true
      } else if (s.xFeet > rightBoundary) {
        s.xFeet = rightBoundary
        s.vxFeet = -s.vxFeet * 0.8
        s.hitSide = true
      }

      if (s.yFeet < bottomBoundary) {
        s.yFeet = bottomBoundary
        s.vyFeet = -s.vyFeet * 0.8
        s.hitSide = true
      }
    } 

    s.vxFeet *= friction
    s.vyFeet *= friction
    const speed = Math.hypot(s.vxFeet, s.vyFeet)
    if (speed < MIN_SPEED_FT_S) {
      s.vxFeet = 0
      s.vyFeet = 0
    } else {
      let x_p = -s.vyFeet / speed
      let y_p = s.vxFeet / speed

      let a_lat = CURL_K * s.omega * V_0/(speed + V_0)

      s.vxFeet += a_lat * x_p * dt
      s.vyFeet += a_lat * y_p * dt
    }

    s.omega *= Math.pow(ANGULAR_FRICTION, dt * 60)
  }

  for (let i = 0; i < stones.length; i++) {
    for (let j = i + 1; j < stones.length; j++) {
      const s1 = stones[i]
      const s2 = stones[j]
      if (areStonesColliding(s1, s2)) {
        resolveCollision(s1, s2)
      }
    }
  }

  for (let i = stones.length - 1; i >= 0; i--) {
    const s = stones[i]
    if (s.hitSide && s.vxFeet === 0 && s.vyFeet === 0) {
      stones.splice(i, 1)
    }
  }
}
