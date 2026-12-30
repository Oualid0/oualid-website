import { Component, DestroyRef, ElementRef, afterNextRender, inject, input, signal, viewChild } from '@angular/core';
import { FRAGMENT_SHADER, VERTEX_SHADER } from './light-stage.shader';

/** The shader takes at most this many glass elements per stage. */
const MAX_GLASS = 4;
const FRAME_MS = 30;
const FADE_IN_MS = 1600;
/** Time offset so the light starts in a good looking position; also the still frame for reduced motion. */
const START_SECONDS = 6;

export const LIGHT_VARIANTS = { hero: 0, projects: 1, contact: 2 } as const;

/**
 * Moving light behind a section. Put it into a positioned parent: it finds the
 * elements marked `data-glass` there and refracts the light at their edges.
 * Decorative only: without WebGL a plain gradient is shown.
 */
@Component({
  selector: 'app-light-stage',
  template: `<canvas #canvas class="block h-full w-full" [class.hidden]="fallback()"></canvas>`,
  host: {
    class: 'pointer-events-none absolute left-0 -z-10 w-full',
    'aria-hidden': 'true',
    '[style.background]': 'fallback() ? "radial-gradient(60% 50% at 78% 40%, rgb(130 165 230 / 0.28), transparent 70%)" : null',
  },
})
export class LightStageComponent {
  readonly variant = input.required<keyof typeof LIGHT_VARIANTS>();
  readonly fallback = signal(false);

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  private gl: WebGLRenderingContext | null = null;
  private uniforms: Record<string, WebGLUniformLocation | null> = {};
  private scale = 1;
  private visible = false;
  private frame = 0;
  private lastDraw = 0;
  private startedAt = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => this.start(destroyRef));
  }

  private start(destroyRef: DestroyRef): void {
    const canvas = this.canvas().nativeElement;
    this.startedAt = performance.now();
    if (!this.setUp(canvas)) {
      this.fallback.set(true);
      return;
    }

    const resize = new ResizeObserver(() => this.resize(canvas));
    resize.observe(this.host);
    this.glassElements().forEach((element) => resize.observe(element));

    const visibility = new IntersectionObserver((entries) => {
      this.visible = entries[entries.length - 1].isIntersecting;
      this.schedule();
    });
    visibility.observe(this.host);

    const onLost = (event: Event) => {
      // Without preventDefault the browser never restores the context.
      event.preventDefault();
      this.gl = null;
      this.fallback.set(true);
    };
    const onRestored = () => {
      if (this.setUp(canvas)) {
        this.fallback.set(false);
        this.resize(canvas);
        this.schedule();
      }
    };
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);

    destroyRef.onDestroy(() => {
      cancelAnimationFrame(this.frame);
      resize.disconnect();
      visibility.disconnect();
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      this.gl?.getExtension('WEBGL_lose_context')?.loseContext();
      this.gl = null;
    });
  }

  /** Compiles the shader; false when WebGL is not usable. */
  private setUp(canvas: HTMLCanvasElement): boolean {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    const program = gl?.createProgram();
    if (!gl || !program) {
      return false;
    }
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX_SHADER], [gl.FRAGMENT_SHADER, FRAGMENT_SHADER]] as const) {
      const shader = gl.createShader(type);
      if (!shader) {
        return false;
      }
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, 'a');
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      return false;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    for (const name of ['R', 'T', 'S', 'K', 'I', 'G', 'Q']) {
      this.uniforms[name] = gl.getUniformLocation(program, name);
    }
    this.gl = gl;
    return true;
  }

  private glassElements(): HTMLElement[] {
    const parent = this.host.parentElement;
    return parent ? Array.from(parent.querySelectorAll<HTMLElement>('[data-glass]')).slice(0, MAX_GLASS) : [];
  }

  private resize(canvas: HTMLCanvasElement): void {
    this.scale = Math.min(devicePixelRatio || 1, 1.5);
    const { width, height } = this.host.getBoundingClientRect();
    const pixelWidth = Math.round(width * this.scale);
    const pixelHeight = Math.round(height * this.scale);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    this.draw(performance.now());
  }

  private schedule(): void {
    cancelAnimationFrame(this.frame);
    if (this.visible && !this.still && this.gl) {
      this.frame = requestAnimationFrame((now) => {
        if (now - this.lastDraw >= FRAME_MS) {
          this.draw(now);
        }
        this.schedule();
      });
    }
  }

  private draw(now: number): void {
    const gl = this.gl;
    if (!gl) {
      return;
    }
    this.lastDraw = now;
    const stage = this.host.getBoundingClientRect();
    const boxes = new Float32Array(MAX_GLASS * 4);
    const radii = new Float32Array(MAX_GLASS);
    this.glassElements().forEach((element, index) => {
      const box = element.getBoundingClientRect();
      boxes.set([box.left - stage.left, box.top - stage.top, box.width, box.height], index * 4);
      const radius = getComputedStyle(element).borderTopLeftRadius;
      const pixels = radius.endsWith('%') ? (box.width * parseFloat(radius)) / 100 : parseFloat(radius);
      radii[index] = Math.min(pixels || 0, box.width / 2, box.height / 2);
    });

    const elapsed = now - this.startedAt;
    const fade = this.still ? 1 : Math.min(1, Math.max(0, elapsed / FADE_IN_MS));
    const { R, T, S, K, I, G, Q } = this.uniforms;
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    gl.uniform2f(R, stage.width, stage.height);
    gl.uniform1f(T, START_SECONDS + (this.still ? 0 : elapsed / 1000));
    gl.uniform1f(S, this.scale);
    gl.uniform1f(K, LIGHT_VARIANTS[this.variant()]);
    gl.uniform1f(I, fade * fade * (3 - 2 * fade));
    gl.uniform4fv(G, boxes);
    gl.uniform1fv(Q, radii);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
