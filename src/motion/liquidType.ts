/*
  Liquid type: the headline ripples like type seen through water where the pointer crosses it, then
  settles back to crisp text within a second. One SVG displacement filter, put on only while it moves.
  Touch screens and reduced motion: plain text.

  Adapted from the "liquid-type" moment of Taste Skill (https://github.com/Leonxlnx/taste-skill).
  Copyright (c) 2026 Leonxlnx. Released under the MIT License:
  Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
  associated documentation files (the "Software"), to deal in the Software without restriction,
  including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense,
  and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so,
  subject to the following conditions: The above copyright notice and this permission notice shall be
  included in all copies or substantial portions of the Software.
  THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT
  LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN
  NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
  WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
  SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
let uid = 0

export function liquidType(root: HTMLElement, strength = 1, radius = 0.3): () => void {
  const type = root.querySelector<HTMLElement>('.mo-lt__type')
  if (!type) return () => {}
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(pointer: coarse)').matches
  if (still || typeof SVGFEDisplacementMapElement === 'undefined') return () => {}
  const push = clamp(strength, 0.3, 1.6), reach = clamp(radius, 0.1, 0.6)
  const ns = 'http://www.w3.org/2000/svg'
  const id = `mo-lt-${++uid}`
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true')
  svg.style.cssText = 'position:absolute;pointer-events:none'
  svg.innerHTML = `<filter id="${id}" x="-5%" y="-20%" width="110%" height="140%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.013" numOctaves="1" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter>`
  document.body.append(svg)
  const turb = svg.querySelector('feTurbulence')!, disp = svg.querySelector('feDisplacementMap')!
  let energy = 0, raf = 0, on = false, lastX = 0, lastY = 0, hasLast = false, t0 = 0, px = 0.5

  const apply = () => {
    const sc = Math.min(44, energy) * push
    if (sc < 0.6) { if (on) { type.style.filter = ''; on = false } return false }
    disp.setAttribute('scale', sc.toFixed(1))
    // the map drifts a little with the pointer and the clock, so the ripple flows rather than sits
    const dx = 0.006 + (px - 0.5) * 0.002, dy = 0.013 + Math.sin(t0 / 700) * 0.003
    turb.setAttribute('baseFrequency', `${dx.toFixed(4)} ${dy.toFixed(4)}`)
    if (!on) { type.style.filter = `url(#${id})`; on = true }
    return true
  }
  const tick = (now: number) => {
    raf = 0; t0 = now; energy *= 0.93
    if (apply()) raf = requestAnimationFrame(tick)
    else energy = 0
  }
  const move = (e: PointerEvent) => {
    const r = type.getBoundingClientRect()
    const x = e.clientX - r.left, y = e.clientY - r.top
    if (!(x > -r.width * 0.04 && x < r.width * 1.04 && y > -r.height * 0.2 && y < r.height * 1.2)) { hasLast = false; return }
    px = clamp(x / r.width)
    if (hasLast) energy = Math.min(44, energy + Math.min(9, Math.hypot(e.clientX - lastX, e.clientY - lastY) * 0.3) * (0.5 + reach))
    lastX = e.clientX; lastY = e.clientY; hasLast = true
    if (!raf) raf = requestAnimationFrame(tick)
  }
  const leave = () => { hasLast = false }
  root.addEventListener('pointermove', move, { passive: true })
  root.addEventListener('pointerleave', leave)
  return () => {
    root.removeEventListener('pointermove', move)
    root.removeEventListener('pointerleave', leave)
    if (raf) cancelAnimationFrame(raf)
    type.style.filter = ''
    svg.remove()
  }
}
