// Procedural gold flower: three rings of petals built in code, and a heart of stamens.
// The outer ring has five petals, one per project: the active project's petal lights up and turns to face the visitor.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, BufferGeometry, Float32BufferAttribute,
  MeshStandardMaterial, DoubleSide, PMREMGenerator, DirectionalLight, SphereGeometry, CylinderGeometry,
  InstancedMesh, Object3D, Color, ACESFilmicToneMapping, SRGBColorSpace, MathUtils, type Material,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const GOLD = new Color('#C9A45C')
const GOLD_LIGHT = new Color('#F0D79C')

function petalGeometry(L: number, W: number, cup: number, curl: number, seed: number) {
  const su = 28, sv = 14, pos: number[] = [], idx: number[] = []
  for (let i = 0; i <= su; i++) {
    const u = i / su
    const w = W * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72)), 0.85) * (1 - 0.2 * u)
    for (let j = 0; j <= sv; j++) {
      const v = (j / sv) * 2 - 1
      // cupped towards the centre, tip curling outwards, a slightly wavy edge
      let z = -cup * v * v * w + curl * u * u * u * L
      z += 0.018 * L * Math.sin(v * 7 + u * 6 + seed) * Math.abs(v) ** 3
      pos.push(v * w, u * L, z)
    }
  }
  for (let i = 0; i < su; i++) for (let j = 0; j < sv; j++) {
    const a = i * (sv + 1) + j, b = a + sv + 1
    idx.push(a, b, a + 1, b, b + 1, a + 1)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

interface Ring { n: number; L: number; W: number; cup: number; curl: number; r: number; from: number; to: number; off: number; projects?: boolean }
const RINGS: Ring[] = [
  { n: 5, L: 0.78, W: 0.3, cup: 0.55, curl: 0.05, r: 0.05, from: 0.12, to: 0.55, off: 0.2 },
  { n: 5, L: 1.08, W: 0.42, cup: 0.45, curl: 0.12, r: 0.09, from: 0.22, to: 0.98, off: Math.PI / 5 + 0.2 },
  { n: 5, L: 1.38, W: 0.54, cup: 0.38, curl: 0.22, r: 0.13, from: 0.32, to: 1.36, off: 0, projects: true },
]

export interface FlowerState {
  open: number       // 0 closed bud, 1 open
  active: number     // petal of the current project, -1 none
  spinSpeed: number  // rad/s while spinning freely
  focus: number      // 0 free spin, 1 presents the active petal
  size: number
  pointerX: number   // -1..1, the flower leans a little towards the pointer
  pointerY: number
}

export interface Flower {
  state: FlowerState
  place(rect: { left: number; top: number; width: number; height: number }): void
  frame(now: number, still: boolean): void
  resize(size: number): void
  dispose(): void
}

export function createFlower(canvas: HTMLCanvasElement): Flower | null {
  let renderer: WebGLRenderer
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  } catch {
    return null
  }
  let S = 400, angle = 0, lastT = 0
  // pixel budget: sharp on a laptop, without crushing a graphics card on a 4K or ultra-wide screen
  const ratio = () => Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2.5e6 / (S * S)))
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05

  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const env = pmrem.fromScene(room, 0.04).texture
  scene.environment = env
  room.dispose()
  pmrem.dispose()

  const camera = new PerspectiveCamera(30, 1, 0.1, 100)
  camera.position.set(0, 0, 12)

  const key = new DirectionalLight('#FFE2B0', 2.2); key.position.set(3, 5, 6); scene.add(key)
  const rim = new DirectionalLight('#FFF4DC', 1.4); rim.position.set(-5, 2, -4); scene.add(rim)

  const root = new Group(); scene.add(root)       // size on screen
  const tilt = new Group(); root.add(tilt)        // the flower faces the visitor
  tilt.rotation.x = 0.62
  const spin = new Group(); tilt.add(spin)        // turns on itself
  spin.position.y = -0.25

  const geometries: BufferGeometry[] = []
  const materials: Material[] = []
  const base = new MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.3, side: DoubleSide })
  materials.push(base)
  const petals: { mesh: Mesh; ring: Ring; i: number; mat: MeshStandardMaterial; glow: number }[] = []
  RINGS.forEach((ring, k) => {
    for (let i = 0; i < ring.n; i++) {
      const pivot = new Group()
      pivot.rotation.y = ring.off + (i / ring.n) * Math.PI * 2
      const mat = ring.projects ? base.clone() : base
      if (ring.projects) materials.push(mat)
      const geo = petalGeometry(ring.L, ring.W, ring.cup, ring.curl, i * 1.7 + k)
      geometries.push(geo)
      const mesh = new Mesh(geo, mat)
      mesh.position.z = ring.r
      pivot.add(mesh); spin.add(pivot)
      petals.push({ mesh, ring, i, mat, glow: 0 })
    }
  })

  // heart: a dome and stamens
  const heartMat = new MeshStandardMaterial({ color: '#8A6A2E', metalness: 1, roughness: 0.55 })
  const tipMat = new MeshStandardMaterial({ color: GOLD_LIGHT, metalness: 1, roughness: 0.2 })
  const heartGeo = new SphereGeometry(0.17, 32, 16)
  const stalkGeo = new CylinderGeometry(0.008, 0.012, 1, 6)
  const tipGeo = new SphereGeometry(0.032, 10, 8)
  materials.push(heartMat, tipMat)
  geometries.push(heartGeo, stalkGeo, tipGeo)
  const heart = new Mesh(heartGeo, heartMat)
  heart.scale.set(1, 0.6, 1); heart.position.y = 0.05; spin.add(heart)
  const N = 46
  const stalk = new InstancedMesh(stalkGeo, base, N)
  const tips = new InstancedMesh(tipGeo, tipMat, N)
  const o = new Object3D()
  for (let s = 0; s < N; s++) {
    const t = (s + 0.5) / N, phi = Math.acos(1 - t * 0.55), th = s * 2.39996
    const dx = Math.sin(phi) * Math.cos(th), dy = Math.cos(phi), dz = Math.sin(phi) * Math.sin(th)
    const len = 0.32 + 0.1 * Math.sin(s * 3.1)
    o.position.set(dx * len / 2, 0.05 + dy * len / 2, dz * len / 2)
    o.lookAt(dx * 10, 0.05 + dy * 10, dz * 10); o.rotateX(Math.PI / 2)
    o.scale.set(1, len, 1); o.updateMatrix(); stalk.setMatrixAt(s, o.matrix)
    o.position.set(dx * len, 0.05 + dy * len, dz * len); o.scale.set(1, 1, 1); o.updateMatrix(); tips.setMatrixAt(s, o.matrix)
  }
  spin.add(stalk, tips)

  const state: FlowerState = { open: 0, active: -1, spinSpeed: 0.18, focus: 0, size: 3, pointerX: 0, pointerY: 0 }
  let swayX = 0, swayY = 0
  const MARGIN = 1.3 // the canvas overflows the flower's slot so the petals are never cut

  // the canvas is only the size of the flower (not the whole screen): far fewer pixels to draw
  function resize(size: number) {
    S = Math.max(160, Math.round(size * MARGIN))
    canvas.style.width = canvas.style.height = S + 'px'
    renderer.setPixelRatio(ratio())
    renderer.setSize(S, S, false)
    camera.aspect = 1; camera.updateProjectionMatrix()
    state.size = 2 * Math.tan(MathUtils.degToRad(camera.fov / 2)) * camera.position.z / MARGIN
  }

  // lays the canvas over a rectangle of the page (screen pixels) with a single CSS transform
  function place(rect: { left: number; top: number; width: number; height: number }) {
    const side = Math.min(rect.width, rect.height)
    // when the flower clearly shrinks or grows, resize the canvas so only visible pixels are drawn
    if (Math.abs(side * MARGIN / S - 1) > 0.12 && side > 40) resize(side)
    const k = side * MARGIN / S
    const x = rect.left + rect.width / 2 - (S * k) / 2, y = rect.top + rect.height / 2 - (S * k) / 2
    canvas.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${k.toFixed(4)})`
  }

  function frame(now: number, still: boolean) {
    const dt = Math.min(0.05, (now - (lastT || now)) / 1000); lastT = now
    // free spin on the hero, then it presents the current project's petal (at the bottom, facing the visitor)
    if (!still) angle += dt * state.spinSpeed * (1 - state.focus)
    if (state.active >= 0) {
      // five petals on the outer ring, one per project (RINGS[2].n)
      const target = -(state.active / 5) * Math.PI * 2
      const d = Math.atan2(Math.sin(target - angle), Math.cos(target - angle))
      angle += d * Math.min(1, dt * 4) * state.focus
      if (still) angle = MathUtils.lerp(angle, angle + d, state.focus)
    }
    spin.rotation.y = angle
    // a light sway towards the pointer (the pointer stays at 0 under reduced motion)
    swayX += (state.pointerX - swayX) * Math.min(1, dt * 3)
    swayY += (state.pointerY - swayY) * Math.min(1, dt * 3)
    root.rotation.y = swayX * 0.22
    tilt.rotation.x = 0.62 + swayY * 0.12
    const breathe = still ? 0 : Math.sin(now / 1400) * 0.025
    for (const p of petals) {
      const want = p.ring.projects && p.i === state.active && state.focus > 0.5 ? 1 : 0
      p.glow += (want - p.glow) * Math.min(1, dt * 5 || 1)
      const open = MathUtils.lerp(p.ring.from, p.ring.to, state.open)
      p.mesh.rotation.x = open + breathe * (1 + p.ring.r * 4) + p.glow * 0.16
      if (p.ring.projects) {
        p.mat.color.copy(GOLD).lerp(GOLD_LIGHT, p.glow * 0.8)
        p.mat.emissive.copy(GOLD).multiplyScalar(p.glow * 0.18)
        p.mat.roughness = 0.3 - p.glow * 0.12
      }
    }
    root.scale.setScalar(state.size / 2.8)
    renderer.render(scene, camera)
  }

  function dispose() {
    geometries.forEach(g => g.dispose())
    materials.forEach(m => m.dispose())
    stalk.dispose(); tips.dispose()
    env.dispose()
    renderer.dispose()
  }

  return { state, place, frame, resize, dispose }
}
