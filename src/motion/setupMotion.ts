import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import type { Flower } from '../three/flower'
import { liquidType } from './liquidType'

gsap.registerPlugin(ScrollTrigger)

// keep in step with the inline script in index.html, which pins the gallery before the first paint
const PINNED = '(min-width: 900px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)'
const MOTION = '(prefers-reduced-motion: no-preference)'
const HOLD = 0.4

/**
 * Wires the whole page: smooth wheel scrolling, the pinned project gallery, the reveals of the
 * method and contact sections, the liquid headline and the 3D flower. Returns one cleanup.
 */
export function setupMotion(): () => void {
  const stage = document.querySelector<HTMLElement>('.stage')
  const heroSlot = document.querySelector<HTMLElement>('[data-bloom="hero"]')
  const stageSlot = document.querySelector<HTMLElement>('[data-bloom="slot"]')
  const hero = document.querySelector<HTMLElement>('.hero')
  const more = document.querySelector<HTMLDetailsElement>('.more')
  // the page renders without motion rather than breaking if the markup changes
  if (!stage || !heroSlot || !stageSlot || !hero || !more) return () => {}

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const html = document.documentElement
  const cleanups: (() => void)[] = []
  const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement | Window, type: K, fn: (e: HTMLElementEventMap[K]) => void) => {
    el.addEventListener(type, fn as EventListener)
    cleanups.push(() => el.removeEventListener(type, fn as EventListener))
  }

  // smooth scrolling, synced with ScrollTrigger on GSAP's ticker
  let lenis: Lenis | null = null
  if (!reduced) {
    // anchor links stop just under the fixed header, whatever its size on this screen
    const headerH = document.querySelector<HTMLElement>('.top')?.offsetHeight ?? 72
    lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1, smoothWheel: true, anchors: { offset: -headerH } })
    lenis.on('scroll', ScrollTrigger.update)
    const raf = (t: number) => lenis!.raf(t * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    const l = lenis
    cleanups.push(() => { gsap.ticker.remove(raf); l.destroy() })
  }

  const articles = [...stage.querySelectorAll<HTMLElement>('.pj')]
  const buttons = [...stage.querySelectorAll<HTMLButtonElement>('.stage__names button')]
  const texts = articles.map(a => a.querySelector<HTMLElement>('.pj__txt')!)
  const figs = articles.map(a => a.querySelector<HTMLElement>('.pj__img')!)
  const n = articles.length

  let active = -1
  let pinST: ScrollTrigger | null = null
  let flower: Flower | null = null
  const setActive = (i: number) => {
    if (i === active) return
    active = i
    buttons.forEach((b, k) => b.setAttribute('aria-current', String(k === i)))
    texts.forEach((t, k) => {
      t.classList.toggle('is-on', k === i)
      t.inert = html.classList.contains('is-pinned') && k !== i
    })
    if (flower) flower.state.active = i
  }

  const mm = gsap.matchMedia()
  cleanups.push(() => mm.revert())

  // the pinned gallery: large screens only, and only when motion is welcome
  mm.add(PINNED, () => {
    html.classList.add('is-pinned')
    const tl = gsap.timeline({ defaults: { ease: 'none' } })
    for (let i = 1; i < n; i++) {
      const t = i - 1, inc = figs[i], out = figs[i - 1]
      const front = inc.querySelectorAll('.phone, .detail'), back = inc.querySelectorAll('.win')
      // the old project steps back into the dark; the new one rises out of the shadow, soft edge, no line
      tl.to(out, { scale: 0.95, yPercent: -5, opacity: 0, duration: 0.38, ease: 'power2.in' }, t)
        .fromTo(inc, { '--r': 0, opacity: 0, scale: 1.05 }, { '--r': 1, opacity: 1, scale: 1, duration: 0.6, ease: 'power2.out' }, t + 0.3)
      if (back.length) tl.fromTo(back, { yPercent: 14, scale: 1.04 }, { yPercent: 0, scale: 1, duration: 0.6, ease: 'power2.out' }, t + 0.3)
      if (front.length) tl.fromTo(front, { yPercent: 55, rotate: 7 }, { yPercent: 0, rotate: 0, duration: 0.6, ease: 'power3.out' }, t + 0.4)
      if (inc.classList.contains('scene--phones')) {
        tl.fromTo(inc.querySelectorAll('.phone'), { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: 'power2.out' }, t + 0.35)
      }
    }
    // a short hold on the last project before the pin releases; HOLD below must match it
    tl.to({}, { duration: HOLD })
    pinST = ScrollTrigger.create({
      trigger: stage, start: 'top top', end: () => '+=' + (n - 1) * innerHeight * 0.95,
      pin: true, scrub: true, anticipatePin: 1, animation: tl, invalidateOnRefresh: true,
      // a project becomes active once its picture is about a third of the way in
      onUpdate: self => setActive(Math.min(n - 1, Math.floor(self.progress * (n - 1 + HOLD) + 0.7))),
    })
    active = -2; setActive(0)
    return () => {
      html.classList.remove('is-pinned')
      pinST = null
      texts.forEach(t => { t.inert = false })
      active = -2; setActive(0)
    }
  })
  setActive(0)

  buttons.forEach((b, i) => on(b, 'click', () => {
    if (!pinST) return articles[i].scrollIntoView()
    // lands a little before the project's step, so its picture is fully in
    const y = pinST.start + (pinST.end - pinST.start) * Math.max(0, i - 0.2) / (n - 1 + HOLD)
    if (lenis) lenis.scrollTo(y, { duration: 1.4 })
    else scrollTo(0, y)
  }))

  // the stacked gallery (phones, small screens): nothing is pinned, so the page scrolls freely under the
  // finger; each project rises out of the shadow as it comes up, tied to the scroll
  mm.add(`not all and ${PINNED.replace(' and (prefers-reduced-motion: no-preference)', '')}`, () => {
    if (reduced) return
    articles.forEach(a => {
      const fig = a.querySelector<HTMLElement>('.pj__img')
      if (!fig) return
      const back = fig.querySelectorAll('.win')
      const front = fig.querySelectorAll('.obj .phone, .detail')
      const phones = fig.classList.contains('scene--phones') ? fig.querySelectorAll('.phone') : []
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: a, start: 'top 92%', end: 'top 35%', scrub: 0.6 } })
      tl.fromTo(fig, { clipPath: 'inset(14% 8% 0% 8% round 18px)', opacity: 0.2 }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', opacity: 1, duration: 1 }, 0)
      if (back.length) tl.fromTo(back, { yPercent: 18, scale: 1.06 }, { yPercent: 0, scale: 1, duration: 1 }, 0)
      if (front.length) tl.fromTo(front, { yPercent: 45, xPercent: 12, rotate: 6 }, { yPercent: 0, xPercent: 0, rotate: 0, duration: 0.9 }, 0.15)
      if (phones.length) tl.fromTo(phones, { yPercent: 35, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.12 }, 0.05)
      // the text arrives once, line by line, a little after the picture
      gsap.from(a.querySelectorAll('.pj__txt > *'), {
        y: 22, opacity: 0, duration: 0.9, stagger: 0.07, ease: 'expo.out',
        scrollTrigger: { trigger: a.querySelector('.pj__txt'), start: 'top 88%', toggleActions: 'play none none reverse' },
      })
    })
  })

  // reveals on scroll: the method and the contact (another writing than the gallery)
  mm.add(MOTION, () => {
    const E = 'expo.out'
    // headline: the words rise one by one, then the lead
    gsap.timeline({ scrollTrigger: { trigger: '#parcours-titre', start: 'top 82%', toggleActions: 'play none none reverse' } })
      .from('#parcours-titre .w > span', { yPercent: 110, rotate: 4, duration: 1.2, stagger: 0.09, ease: E })
      .from('.path__lead', { y: 24, opacity: 0, duration: 1, ease: E }, '-=0.8')
    // three steps: the gold rule draws itself, then the title and the text
    gsap.utils.toArray<HTMLElement>('.steps li').forEach((li, k) => {
      gsap.timeline({ scrollTrigger: { trigger: '.steps', start: 'top 80%', toggleActions: 'play none none reverse' }, delay: k * 0.18 })
        .fromTo(li, { '--l': 0 }, { '--l': 1, duration: 1.1, ease: 'power3.inOut' })
        .from(li.querySelector('h3'), { y: 40, opacity: 0, duration: 1, ease: E }, '-=0.55')
        .from(li.querySelector('p'), { y: 18, opacity: 0, duration: 1, ease: E }, '-=0.75')
    })
    gsap.from('.more', { scrollTrigger: { trigger: '.more', start: 'top 92%', toggleActions: 'play none none reverse' }, y: 20, opacity: 0, duration: 0.9, ease: E })
    const onToggle = () => {
      if (more.open) gsap.from('.facts dt, .facts dd', { x: -16, opacity: 0, duration: 0.7, stagger: 0.06, ease: E, onComplete: () => ScrollTrigger.refresh() })
      else ScrollTrigger.refresh()
    }
    more.addEventListener('toggle', onToggle)
    // contact: the gold panel opens from the bottom like a rounded curtain, tied to the scroll
    gsap.fromTo('.contact', { clipPath: 'inset(18% 6% 0% 6% round 28px)' }, {
      clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
      scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'top 25%', scrub: true },
    })
    gsap.timeline({ scrollTrigger: { trigger: '.contact', start: 'top 55%', toggleActions: 'play none none reverse' } })
      .from('#contact-titre .w > span', { yPercent: 110, duration: 1.1, stagger: 0.08, ease: E })
      .from('.contact__lead', { y: 20, opacity: 0, duration: 1, ease: E }, '-=0.8')
      .fromTo('.ways li', { '--l': 0 }, { '--l': 1, duration: 1, stagger: 0.12, ease: 'power3.inOut' }, '-=0.9')
      .from('.ways a > *, .ways .copy', { y: 26, opacity: 0, duration: 0.9, stagger: 0.04, ease: E }, '-=0.9')
    return () => more.removeEventListener('toggle', onToggle)
  })

  // the method headline ripples under the pointer
  const liquid = document.querySelector<HTMLElement>('[data-liquid]')
  if (liquid) cleanups.push(liquidType(liquid, 0.9))

  // the flower: loaded on its own chunk so the text shows at once
  let disposed = false
  const canvas = document.createElement('canvas')
  canvas.className = 'bloom-canvas'
  canvas.setAttribute('aria-hidden', 'true')
  document.body.prepend(canvas)
  cleanups.push(() => canvas.remove())
  // without WebGL (or if the chunk fails), a still picture of the flower takes its place
  const noFlower = () => { canvas.remove(); html.classList.add('no-webgl') }
  cleanups.push(() => html.classList.remove('no-webgl'))
  if (!reduced && matchMedia('(pointer: fine)').matches) {
    on(window, 'pointermove', (e: PointerEvent) => {
      if (!flower) return
      flower.state.pointerX = (e.clientX / innerWidth) * 2 - 1
      flower.state.pointerY = (e.clientY / innerHeight) * 2 - 1
    })
  }

  import('../three/flower').then(({ createFlower }) => {
    if (disposed) return
    const f = createFlower(canvas)
    if (!f) { noFlower(); return }
    flower = f
    f.state.active = active
    const st = f.state
    const intro = { v: reduced ? 1 : 0 }
    const introTween = reduced ? null : gsap.to(intro, { v: 1, duration: 2.4, ease: 'power3.out', delay: 0.15 })

    type Rect = { left: number; top: number; width: number; height: number }
    const lerpRect = (a: Rect, b: Rect, t: number): Rect => ({
      left: a.left + (b.left - a.left) * t, top: a.top + (b.top - a.top) * t,
      width: a.width + (b.width - a.width) * t, height: a.height + (b.height - a.height) * t,
    })
    const smooth = (t: number) => t * t * (3 - 2 * t)

    let lastKey = ''
    const tick = () => {
      const now = performance.now()
      const heroR = heroSlot.getBoundingClientRect()
      const y = scrollY
      // opening: a bud on load, it opens while the hero scrolls away
      const scrollOpen = Math.min(1, y / (hero.offsetHeight * 0.7))
      st.open = reduced ? 0.85 : Math.min(1, 0.32 * intro.v + 0.68 * scrollOpen)
      let rect: Rect = heroR, t = 0
      if (pinST && stageSlot.offsetParent) {
        const sr = stageSlot.getBoundingClientRect()
        // from the hero to its place beside the list, while the gallery arrives
        t = smooth(Math.max(0, Math.min(1, (y - (pinST.start - innerHeight)) / innerHeight)))
        rect = t > 0.999 ? sr : lerpRect(heroR, sr, t)
      }
      st.focus = t
      st.spinSpeed = 0.18 + Math.min(0.5, Math.abs(lenis ? lenis.velocity : 0) * 0.02)
      const visible = rect.top + rect.height > -40 && rect.top < innerHeight + 40
      canvas.style.visibility = visible ? 'visible' : 'hidden'
      if (!visible) return
      // under reduced motion the flower is still: draw it again only when something changed
      if (reduced) {
        const key = `${Math.round(rect.left)} ${Math.round(rect.top)} ${Math.round(rect.width)} ${st.active} ${t.toFixed(3)}`
        if (key === lastKey) return
        lastKey = key
      }
      f.place(rect)
      f.frame(now, reduced)
    }
    // runs before Lenis and ScrollTrigger: the page is read before they write it (no forced layout)
    gsap.ticker.add(tick, false, true)
    const sizeCanvas = () => {
      const r = heroSlot.getBoundingClientRect()
      f.resize(Math.min(r.width, r.height))
    }
    sizeCanvas()
    on(window, 'resize', sizeCanvas)
    cleanups.push(() => { gsap.ticker.remove(tick); introTween?.kill(); f.dispose(); flower = null })
  }).catch(noFlower)

  return () => {
    disposed = true
    cleanups.reverse().forEach(fn => fn())
  }
}
