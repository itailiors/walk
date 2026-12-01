// Canvas + SVG motion layer, ported from design/preview.js (WalkVFXEngine). No game rules.
export const ASSETS = `${import.meta.env.BASE_URL}assets`;

export class WalkVFX {
  private ctx: CanvasRenderingContext2D | null;
  private particles: { x: number; y: number; vx: number; vy: number; r: number; life: number; color: string }[] = [];
  private rafId = 0;
  private walkTimer = 0;
  private width = 0;
  private height = 0;
  rows = 16;

  constructor(
    private shell: HTMLElement,
    private canvas: HTMLCanvasElement,
    private svg: SVGSVGElement,
    private playhead: Element,
    private rollWrap: HTMLElement,
    private footer: HTMLElement,
  ) {
    this.ctx = canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  isReducedMotion(): boolean {
    return this.shell.dataset.reducedMotion === 'true' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height || !this.ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(rect.width * dpr);
    this.canvas.height = Math.round(rect.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.width = rect.width;
    this.height = rect.height;
  }

  /** Pitch-axis column width: 38px in the desktop studio, 34px at ≤ 959px (design/preview.css). */
  private axisWidth(): number {
    return window.innerWidth < 960 ? 34 : 38;
  }

  private cellCenter(beat: number, row: number): { x: number; y: number } {
    const axis = this.axisWidth();
    const plotW = Math.max(1, (this.width || 340) - axis);
    return { x: axis + ((beat + 0.5) / 16) * plotW, y: ((row + 0.5) / this.rows) * Math.max(1, this.height || 400) };
  }

  private spawn(x: number, y: number, color: string, count: number): void {
    if (this.isReducedMotion()) return;
    this.resize();
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const speed = 0.8 + Math.random() * 2.2;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.5,
        r: 1.5 + Math.random() * 2.2,
        life: 1,
        color,
      });
    }
    this.loop();
  }

  private loop(): void {
    if (this.rafId || !this.ctx) return;
    const ctx = this.ctx;
    const tick = (): void => {
      ctx.clearRect(0, 0, this.width || 400, this.height || 500);
      this.particles = this.particles.filter((p) => p.life > 0.04);
      for (const p of this.particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.06;
        p.life *= 0.9;
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      this.rafId = this.particles.length > 0 ? requestAnimationFrame(tick) : 0;
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private restart(el: Element | null, cls: string): void {
    if (!el || this.isReducedMotion()) return;
    el.classList.remove(cls);
    void (el as HTMLElement).offsetWidth;
    el.classList.add(cls);
  }

  pulseNotePlacement(beat: number, row: number, color = '#FAF8F4'): void {
    const { x, y } = this.cellCenter(beat, row);
    this.spawn(x, y, color, 10);
    this.restart(document.querySelector(`.walk-note[data-beat="${beat}"]`), 'is-popping');
  }

  walkPlayhead(bpm: number, onStep: (beat: number) => void, onDone?: () => void): void {
    this.stopWalk();
    this.resize();
    const stepMs = Math.round(60000 / bpm);
    const foot = document.getElementById('playhead-foot-use');
    let beat = 0;
    const step = (): void => {
      if (beat >= 16) {
        this.stopWalk();
        onDone?.();
        return;
      }
      // The playhead docks in #walk-roll-footer, so measure the footer (same columns as the roll).
      const footerW = this.footer.getBoundingClientRect().width || this.width || 340;
      const axis = this.axisWidth();
      const plotW = Math.max(1, footerW - axis);
      (this.playhead as unknown as HTMLElement).style.left = `${axis + ((beat + 0.5) / 16) * plotW}px`;
      this.playhead.classList.add('is-visible');
      foot?.setAttribute('href', `${ASSETS}/svg/tags.svg#${beat % 2 === 0 ? 'footprint-l' : 'footprint-r'}`);
      this.restart(this.playhead, 'is-stepping');
      document.querySelectorAll('.walk-implied-chip.is-reharm-pulse').forEach((c) => c.classList.remove('is-reharm-pulse'));
      if (beat % 4 === 3) document.querySelector(`.walk-implied-chip[data-implied-bar="${beat >> 2}"]`)?.classList.add('is-reharm-pulse');
      onStep(beat);
      beat++;
      this.walkTimer = window.setTimeout(step, stepMs);
    };
    step();
  }

  stopWalk(): void {
    clearTimeout(this.walkTimer);
    this.walkTimer = 0;
    this.playhead.classList.remove('is-visible', 'is-stepping');
    document.querySelectorAll('.walk-roll-cell.is-playhead-col').forEach((c) => c.classList.remove('is-playhead-col'));
    document.querySelectorAll('.walk-implied-chip.is-reharm-pulse').forEach((c) => c.classList.remove('is-reharm-pulse'));
  }

  get walking(): boolean {
    return this.walkTimer !== 0;
  }

  leanApproach(chips: { beat: number; dir: 'sub' | 'lead' }[]): void {
    for (const { beat, dir } of chips) {
      const chip = document.querySelector(`.walk-note[data-beat="${beat}"]`);
      if (!chip) continue;
      const cls = dir === 'sub' ? 'is-leaning-sub' : 'is-leaning-lead';
      chip.classList.add(cls);
      setTimeout(() => chip.classList.remove(cls), 520);
    }
  }

  tickTag(barline: number): void {
    this.restart(document.querySelector(`.walk-bar-tag[data-barline="${barline}"]`), 'is-ticking');
  }

  stumbleRuleBreak(beat: number, row: number): void {
    this.restart(this.rollWrap, 'is-stumbling');
    const { x, y } = this.cellCenter(beat, row);
    this.spawn(x, y, this.shell.dataset.contrast === 'high' ? '#FF8C2B' : '#FF5C6C', 14);
  }

  animateSolveStroke(): void {
    const path = this.svg.querySelector<SVGPolylineElement>('.walk-solve-path');
    if (!path) return;
    if (this.isReducedMotion()) {
      path.style.strokeDasharray = 'none';
      path.style.strokeDashoffset = '0';
      return;
    }
    const len = path.getTotalLength ? path.getTotalLength() : 2400;
    path.style.strokeDasharray = `${len}`;
    path.style.strokeDashoffset = `${len}`;
    this.restart(path, 'is-drawing');
  }

  popStamp(): void {
    document.querySelectorAll('.walk-stamp-pill').forEach((s) => this.restart(s, 'is-popping'));
  }
}
