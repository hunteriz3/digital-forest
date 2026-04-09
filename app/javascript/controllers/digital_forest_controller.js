import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["canvas"]

  connect() {
    this.canvas = this.canvasTarget
    this.ctx = this.canvas.getContext("2d")

    this.resize = this.resize.bind(this)
    window.addEventListener("resize", this.resize)

    this.init()
    requestAnimationFrame(this.frame.bind(this))
  }

  disconnect() {
    window.removeEventListener("resize", this.resize)
  }

  init() {
    this.DPR = window.devicePixelRatio || 1
    this.W = window.innerWidth
    this.H = window.innerHeight

    this.canvas.width = this.W * this.DPR
    this.canvas.height = this.H * this.DPR
    this.ctx.setTransform(this.DPR,0,0,this.DPR,0,0)

    this.centerX = this.W / 2
    this.centerY = this.H
    this.baseRadius = Math.min(this.W, this.H) * 0.66

    /* ===== PARAMETRY ===== */
    this.RING_PARTICLES = 17000
    this.BG_PARTICLES   = 4000
    this.RING_THICKNESS = 260
    this.COLOR = "#0ffc00"
    this.JITTER = 1.4

    this.ringParticles = []
    this.bgParticles = []

    const rand = (a,b)=>Math.random()*(b-a)+a

    const gaussian = () => {
      let u = 1 - Math.random()
      let v = 1 - Math.random()
      return Math.sqrt(-2*Math.log(u)) * Math.cos(2*Math.PI*v)
    }

    /* === PRSTENEC === */
    for (let i = 0; i < this.RING_PARTICLES; i++) {
      const angle = rand(0, Math.PI * 2)
      const offset = gaussian() * this.RING_THICKNESS * 0.23

      this.ringParticles.push({
        angle,
        offset,
        fx: rand(0,1000),
        fy: rand(0,1000)
      })
    }

    /* === OKOLÍ === */
    for (let i = 0; i < this.BG_PARTICLES; i++) {
      this.bgParticles.push({
        x: rand(0, this.W),
        y: rand(0, this.H * 2),
        fx: rand(0,1000),
        fy: rand(0,1000)
      })
    }
  }

  resize() {
    this.init()
  }

  frame(t) {
    t *= 0.001

    this.ctx.fillStyle = "black"
    this.ctx.fillRect(0,0,this.W,this.H)

    const scrollY = window.scrollY
    this.ctx.fillStyle = this.COLOR

    /* okolní částice */
    for (const p of this.bgParticles) {
      const jx = Math.sin(p.fx + t) * 2.0
      const jy = Math.cos(p.fy + t) * 2.0

      const y = p.y - scrollY
      if (y < -5 || y > this.H+5) continue

      this.ctx.fillRect(p.x + jx, y + jy, 1, 1)
    }

    /* prstenec */
    for (const p of this.ringParticles) {
      const jx = Math.sin(p.fx + t*2) * this.JITTER
      const jy = Math.cos(p.fy + t*2) * this.JITTER

      const r = this.baseRadius + p.offset

      const x = this.centerX + Math.cos(p.angle) * r + jx
      const y = this.centerY + Math.sin(p.angle) * r + jy - scrollY

      this.ctx.fillRect(x, y, 1, 1)
    }

    requestAnimationFrame(this.frame.bind(this))
  }
}