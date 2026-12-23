// Portada: un láser recorre el logo y lo va "grabando"
(() => {
  const caja = document.getElementById("firma");
  const logo = caja.querySelector("img");
  const lienzo = caja.querySelector("canvas");
  const g = lienzo.getContext("2d");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; // se muestra quieto

  const DURACION = 2600;
  let chispas = [], inicio = null, cuadro = 0;

  function medir() {
    const r = lienzo.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    lienzo.width = r.width * d;
    lienzo.height = r.height * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    return r;
  }

  function animar(t) {
    inicio ??= t;
    const p = Math.min(1, (t - inicio) / DURACION);
    const marco = lienzo.getBoundingClientRect(), r = logo.getBoundingClientRect();
    const x = r.left - marco.left + r.width * p;
    const arriba = r.top - marco.top;
    // el punto de quemado sube y baja rápido, como un grabado real
    const y = arriba + r.height * (.5 + .34 * Math.sin((t - inicio) / 38));
    logo.style.clipPath = `inset(0 ${100 - p * 100}% 0 0)`;

    g.clearRect(0, 0, marco.width, marco.height);
    g.globalCompositeOperation = "lighter";
    if (p < 1) {
      // rayo desde el cabezal
      for (const [ancho, color] of [[9, "rgba(10,92,255,.28)"], [3, "rgba(44,200,255,.75)"], [1, "#fff"]]) {
        g.strokeStyle = color; g.lineWidth = ancho;
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x, y); g.stroke();
      }
      const brillo = g.createRadialGradient(x, y, 0, x, y, 30);
      brillo.addColorStop(0, "#fff"); brillo.addColorStop(.2, "rgba(44,200,255,.9)"); brillo.addColorStop(1, "rgba(10,92,255,0)");
      g.fillStyle = brillo;
      g.fillRect(x - 30, y - 30, 60, 60);
      for (let i = 0; i < 4; i++)
        chispas.push({ x, y, vx: (Math.random() - .7) * 5, vy: -Math.random() * 3.5 + 1, vida: 1 });
    }
    chispas = chispas.filter((c) => c.vida > 0);
    for (const c of chispas) {
      g.strokeStyle = `rgba(${c.vida > .6 ? "255,255,255" : "44,200,255"},${c.vida})`;
      g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(c.x - c.vx * 2, c.y - c.vy * 2); g.stroke();
      c.x += c.vx; c.y += c.vy; c.vy += .18; c.vida -= .035;
    }
    cuadro = p < 1 || chispas.length ? requestAnimationFrame(animar) : 0;
  }

  function grabar() {
    cancelAnimationFrame(cuadro);
    chispas = []; inicio = null;
    medir();
    cuadro = requestAnimationFrame(animar);
  }

  logo.style.clipPath = "inset(0 100% 0 0)";
  logo.decode().catch(() => {}).then(grabar);
  caja.addEventListener("click", grabar); // tocar el logo repite la animación
  addEventListener("resize", () => { if (cuadro) medir(); });
})();
