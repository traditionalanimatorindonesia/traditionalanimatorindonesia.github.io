document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const noiseCanvas = document.createElement("canvas");
  const noiseCtx = noiseCanvas.getContext("2d");

  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    zIndex: "-1",
    pointerEvents: "none"
  });
  document.body.prepend(canvas);

  const noiseWidth = 180;
  const noiseHeight = 100;
  noiseCanvas.width = noiseWidth;
  noiseCanvas.height = noiseHeight;

  let width, height, dpr;
  const imageData = noiseCtx.createImageData(noiseWidth, noiseHeight);

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    width = innerWidth;
    height = innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function noise(x, y) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const fx = x - x0, fy = y - y0;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const a = hash(x0, y0), b = hash(x0 + 1, y0);
    const c = hash(x0, y0 + 1), d = hash(x0 + 1, y0 + 1);
    return (a + (b - a) * sx) * (1 - sy) +
           (c + (d - c) * sx) * sy;
  }

  function smoothstep(a, b, value) {
    const n = Math.max(0, Math.min(1, (value - a) / (b - a)));
    return n * n * (3 - 2 * n);
  }

  function animate(time = 0) {
    const t = time * 0.00022;
    const pixels = imageData.data;

    for (let y = 0; y < noiseHeight; y++) {
      for (let x = 0; x < noiseWidth; x++) {
        const nx = x / noiseWidth;
        const ny = y / noiseHeight;

        const n =
          noise(nx * 4.5 - t, ny * 3.5 + t * 0.18) * 0.58 +
          noise(nx * 9 + t * 0.7, ny * 7 - t * 0.25) * 0.29 +
          noise(nx * 18 - t * 0.4, ny * 14 + t * 0.3) * 0.13;

        const alpha = smoothstep(0.44, 0.7, n) * 210;
        const i = (y * noiseWidth + x) * 4;
        pixels[i] = pixels[i + 1] = pixels[i + 2] = 255;
        pixels[i + 3] = alpha;
      }
    }

    noiseCtx.putImageData(imageData, 0, 0);

    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#397fc1");
    sky.addColorStop(1, "#d7efff");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(noiseCanvas, 0, 0, width, height);

    requestAnimationFrame(animate);
  }

  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(animate);
});
