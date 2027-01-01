// Bundle with esbuild knot.ts --bundle --minify --outfile=art.js (three 0.170.0)
import { BufferAttribute, TorusKnotGeometry, Matrix4, Euler } from "three";
const canvas = document.querySelector<HTMLCanvasElement>("#knot")!,
  ctx = canvas.getContext("2d")!;
const knot = new TorusKnotGeometry(1, 0.39, 240, 32);
const original = knot.attributes.position;
if (!(original instanceof BufferAttribute)) throw new Error("Unexpected knot vertex layout");
const vertices: BufferAttribute = original;
const points = vertices.clone();
let yaw = 0.3,
  pitch = 0.6,
  drag: PointerEvent | null = null;
function draw() {
  const w = canvas.width,
    h = canvas.height,
    s = h * 0.245;
  ctx.clearRect(0, 0, w, h);
  points
    .copy(vertices)
    .applyMatrix4(
      new Matrix4().makeRotationFromEuler(new Euler(pitch, yaw, 0.32)),
    );
  const rings = Array.from({ length: 240 }, (_, i) => i * 33);
  const depth = (i: number) => points.getZ(i) + points.getZ(i + 16);
  rings.sort((a, b) => depth(a) - depth(b));
  for (const i of rings) {
    ctx.beginPath();
    for (let j = i; j < i + 33; j++)
      ctx.lineTo(w / 2 + s * points.getX(j), h / 2 + s * points.getY(j));
    ctx.strokeStyle =
      "hsla(" + (161 - depth(i) * 4) + ",95%," + (62 + depth(i) * 7) + "%,.68)";
    ctx.lineWidth = w / 590;
    ctx.stroke();
  }
}
new ResizeObserver(() => {
  const ratio = Math.min(devicePixelRatio, 2);
  canvas.width = canvas.clientWidth * ratio;
  canvas.height = canvas.clientHeight * ratio;
  draw();
}).observe(canvas);
canvas.onpointerdown = (e) => {
  drag = e;
  canvas.setPointerCapture(e.pointerId);
};
canvas.onlostpointercapture = () => (drag = null);
canvas.onpointermove = (e) => {
  if (!drag) return;
  yaw += (e.clientX - drag.clientX) * 0.01;
  pitch += (e.clientY - drag.clientY) * 0.01;
  drag = e;
  draw();
};
canvas.onkeydown = (e) => {
  const step = {
    ArrowLeft: [-0.15, 0],
    ArrowRight: [0.15, 0],
    ArrowUp: [0, -0.15],
    ArrowDown: [0, 0.15],
  }[e.key];
  if (step) {
    e.preventDefault();
    yaw += step[0];
    pitch += step[1];
    draw();
  }
};
