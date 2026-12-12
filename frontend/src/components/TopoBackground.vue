<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';

const W = 1600;
const H = 1000;
const COLS = 128;
const ROWS = 80;

const root = ref<HTMLElement | null>(null);
const lines = ref<string[]>([]);

const summits = [
  { x: 430, y: 320, label: '1 240' },
  { x: 1180, y: 660, label: '980' },
  { x: 240, y: 820, label: '610' },
];

function field(x: number, y: number): number {
  const bump = (cx: number, cy: number, s: number, a: number) =>
    a * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * s * s));
  return (
    bump(430, 320, 250, 1.0) +
    bump(1180, 660, 300, 0.95) +
    bump(950, 180, 190, 0.6) +
    bump(240, 820, 230, 0.7) +
    bump(1450, 240, 180, 0.5) +
    0.22 * Math.sin(x / 240 + y / 180) +
    0.16 * Math.sin(y / 150 - x / 320)
  );
}

function lerp(a: number, b: number, level: number): number {
  if (b === a) return 0.5;
  return (level - a) / (b - a);
}

function contourPaths(step: number): string[] {
  const gw = COLS + 1;
  const gh = ROWS + 1;
  const cw = W / COLS;
  const ch = H / ROWS;
  const vals = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++) {
    for (let i = 0; i < gw; i++) vals[j * gw + i] = field(i * cw, j * ch);
  }

  const paths: string[] = [];
  for (let level = 0.2; level <= 1.25; level += step) {
    let d = '';
    const seg = (p: number[], q: number[]) => {
      d += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
    };
    for (let j = 0; j < ROWS; j++) {
      for (let i = 0; i < COLS; i++) {
        const tl = vals[j * gw + i];
        const tr = vals[j * gw + i + 1];
        const br = vals[(j + 1) * gw + i + 1];
        const bl = vals[(j + 1) * gw + i];
        let idx = 0;
        if (tl > level) idx |= 8;
        if (tr > level) idx |= 4;
        if (br > level) idx |= 2;
        if (bl > level) idx |= 1;
        if (idx === 0 || idx === 15) continue;

        const x = i * cw;
        const y = j * ch;
        const top = [x + cw * lerp(tl, tr, level), y];
        const right = [x + cw, y + ch * lerp(tr, br, level)];
        const bottom = [x + cw * lerp(bl, br, level), y + ch];
        const left = [x, y + ch * lerp(tl, bl, level)];

        switch (idx) {
          case 1:
          case 14:
            seg(left, bottom);
            break;
          case 2:
          case 13:
            seg(bottom, right);
            break;
          case 3:
          case 12:
            seg(left, right);
            break;
          case 4:
          case 11:
            seg(top, right);
            break;
          case 6:
          case 9:
            seg(top, bottom);
            break;
          case 7:
          case 8:
            seg(left, top);
            break;
          case 5:
            seg(left, top);
            seg(bottom, right);
            break;
          case 10:
            seg(top, right);
            seg(left, bottom);
            break;
        }
      }
    }
    if (d) paths.push(d);
  }
  return paths;
}

let frame = 0;
function onScroll() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    if (root.value) {
      const shift = Math.min(140, window.scrollY * 0.05);
      root.value.style.transform = `translate3d(0, ${shift}px, 0)`;
    }
  });
}

onMounted(() => {
  lines.value = contourPaths(0.16);
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.addEventListener('scroll', onScroll, { passive: true });
  }
});

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll);
  if (frame) cancelAnimationFrame(frame);
});
</script>

<template>
  <div ref="root" class="topo">
    <div class="topo__drift">
      <svg class="topo__svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
        <defs>
          <filter id="topo-soft" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>
        <g filter="url(#topo-soft)">
          <path v-for="(d, i) in lines" :key="`glow-${i}`" :d="d" class="topo__line topo__line--glow" />
        </g>
        <g>
          <path
            v-for="(d, i) in lines"
            :key="`line-${i}`"
            :d="d"
            class="topo__line"
            :class="{ 'topo__line--accent': i === 2 }"
          />
        </g>
        <g>
          <g v-for="s in summits" :key="s.label" :transform="`translate(${s.x} ${s.y})`">
            <path d="M0 -7 L6 4 L-6 4 Z" class="topo__summit-mark" />
            <text x="11" y="4" class="topo__summit-label">{{ s.label }}</text>
          </g>
        </g>
      </svg>
    </div>
  </div>
</template>

<style scoped>
.topo {
  position: absolute;
  inset: -18%;
  overflow: hidden;
  will-change: transform;
}
.topo__drift {
  position: absolute;
  inset: 0;
  animation: topo-drift 140s linear infinite alternate;
}
.topo__svg {
  width: 100%;
  height: 100%;
  display: block;
}
.topo__line {
  fill: none;
  stroke: var(--fern-500);
  stroke-opacity: 0.22;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.topo__line--glow {
  stroke: var(--fern-400);
  stroke-opacity: 0.1;
  stroke-width: 7;
}
.topo__line--accent {
  stroke: var(--amber-500);
  stroke-opacity: 0.18;
}
.topo__summit-mark {
  fill: none;
  stroke: var(--amber-500);
  stroke-opacity: 0.5;
  stroke-width: 1.6;
  stroke-linejoin: round;
}
.topo__summit-label {
  fill: var(--fern-400);
  fill-opacity: 0.55;
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
}
@keyframes topo-drift {
  from {
    transform: translate3d(-1.4%, -1%, 0);
  }
  to {
    transform: translate3d(1.4%, 1.2%, 0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .topo__drift {
    animation: none;
  }
}
</style>