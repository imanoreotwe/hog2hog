/**
 * Curling board entry: mount board in a container and init from DOM.
 * Click near the hog line to throw a stone toward the house.
 */

import {
  SHEET_FEET_VISIBLE,
  TOP_GAP_RATIO,
  VELOCITY_MIN_FT_S,
  VELOCITY_MAX_FT_S,
  CURL_MAX_FT_S,
  OMEGA_MAX
} from "./curling_constants.js"
import { svgToFeet } from "./curling_geometry.js"
import { createCurlingSVG } from "./curling_svg.js"
import { drawStones, tickStones } from "./curling_stones.js"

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
    if (yFeet < SHEET_FEET_VISIBLE || yFeet > SHEET_FEET_VISIBLE * (1 + TOP_GAP_RATIO)) return
    const params = getNextThrowParams()
    const weight = typeof params.weight === "number" && params.weight >= 0 && params.weight <= 1 ? params.weight : 0.5
    const omega = (typeof params.curl === "number" && params.curl >= -1 && params.curl <= 1 ? params.curl : 0) * OMEGA_MAX
    const speedFtS = VELOCITY_MIN_FT_S + weight * (VELOCITY_MAX_FT_S - VELOCITY_MIN_FT_S)
    const vyFeet = -speedFtS
    const vxFeet = 0
    const id = state.nextId++
    state.stones.push({
      id,
      xFeet,
      yFeet,
      vxFeet,
      vyFeet,
      omega,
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
