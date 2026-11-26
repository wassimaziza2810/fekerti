// One global pointer listener drives two effects for the whole app (no per-component state):
//  - spotlight: sets --mx/--my on the glass surface under the cursor (read by index.css)
//  - tilt: rotates the nearest [data-tilt] element toward the cursor (max 8deg)
// Disabled on touch screens and when the user prefers reduced motion.
const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
const SURFACE = 'main .rounded-2xl, main .rounded-3xl, main .card, [data-tilt]'
const MAX_TILT = 8

let tilted = null
let frame = 0

function reset(el) {
  el.style.removeProperty('--rx')
  el.style.removeProperty('--ry')
}

function onMove(e) {
  if (!fine.matches) return
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(() => {
    const surface = e.target.closest?.(SURFACE)
    if (surface) {
      const r = surface.getBoundingClientRect()
      surface.style.setProperty('--mx', `${e.clientX - r.left}px`)
      surface.style.setProperty('--my', `${e.clientY - r.top}px`)
    }
    const tilt = reduce.matches ? null : e.target.closest?.('[data-tilt]')
    if (tilted && tilted !== tilt) reset(tilted)
    tilted = tilt
    if (!tilt) return
    const r = tilt.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width - 0.5
    const py = (e.clientY - r.top) / r.height - 0.5
    tilt.style.setProperty('--rx', `${(-py * MAX_TILT).toFixed(2)}deg`)
    tilt.style.setProperty('--ry', `${(px * MAX_TILT).toFixed(2)}deg`)
  })
}

window.addEventListener('pointermove', onMove, { passive: true })
document.addEventListener('pointerleave', () => tilted && reset(tilted))
