// Probador de termos: dibuja el modelo y el grabado en SVG
(() => {
const svg = document.getElementById("dibujo");
const form = document.getElementById("form");
const $ = (id) => document.getElementById(id);
const valor = (n) => form.querySelector(`[name=${n}]:checked`).value;
let logo = null; // imagen elegida por el cliente

const FUENTES = { "Manuscrita": "Manuscrita", "Moderna": "Titulo", "Clásica": "Clasica", "Divertida": "Divertida" };
const ADORNOS = { // formas centradas en 0,0, de unas 20 unidades
  "Corazones": "M0 8C-14-2-9-13 0-5C9-13 14-2 0 8Z",
  "Estrellas": "M0-11L3-3.500 11-3.500 4.500 2 7 10 0 5-7 10-4.500 2-11-3.500-3-3.500Z",
  "Mariposas": "M-1-1C-3-9-13-12-12-5C-12-1-8 1-3 1C-10 2-10 10-5 9C-2 8-1 5-1 3ZM1-1C3-9 13-12 12-5C12-1 8 1 3 1C10 2 10 10 5 9C2 8 1 5 1 3ZM-.8-5H.8V7H-.8Z",
  "Huellitas": "M0 1C6 1 10 10 4 10Q0 8-4 10C-10 10-6 1 0 1ZM-9-1a3 4 0 1 0 .1 0ZM-3-9a3 4 0 1 0 .1 0ZM4-9a3 4 0 1 0 .1 0ZM10-1a3 4 0 1 0 .1 0Z"
};
// ---------- piezas de dibujo ----------
const mezcla = (a, b, t) => "#" + [1, 3, 5].map((i) =>
  Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t)
    .toString(16).padStart(2, "0")).join("");
const paradas = (lista) => lista.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("");
const degradado = (id, lista, extra = 'x2="1"') => `<linearGradient id="${id}" ${extra}>${paradas(lista)}</linearGradient>`;

function materiales(c, claro) {
  const k = claro ? 0.5 : 1; // los colores claros se sombrean menos
  const osc = (t) => mezcla(c, "#000000", t * k), luz = (t) => mezcla(c, "#ffffff", t);
  return degradado("pintura", [[0, osc(.55)], [.04, luz(.14)], [.11, osc(.22)], [.24, luz(.08)], [.31, luz(.27)], [.38, luz(.09)],
      [.6, c], [.8, osc(.32)], [.93, osc(.55)], [.975, luz(.12)], [1, osc(.4)]]) +
    degradado("cara", [[0, luz(.28)], [.5, luz(.08)], [1, osc(.3)]], 'x2="1" y2="1"') +
    degradado("acero", [[0, "#3f464f"], [.05, "#e9eef4"], [.13, "#7d8794"], [.27, "#f4f7fa"], [.33, "#ffffff"], [.45, "#b4bdc8"],
      [.6, "#8f99a6"], [.72, "#dde3ea"], [.85, "#6b7480"], [.95, "#c5ced8"], [1, "#4a515b"]]) +
    degradado("acerotapa", [[0, "#ffffff"], [.45, "#aab4bf"], [.7, "#eef2f6"], [1, "#7c8591"]], 'x2="1" y2="1"') +
    degradado("plata", claro ? [[0, "#2f333b"], [.5, "#666c76"], [1, "#33373f"]]
      : [[0, "#ffffff"], [.35, "#b7c0ca"], [.55, "#f6f8fa"], [.8, "#aab3be"], [1, "#eef1f5"]], 'x2="1" y2="1"') +
    degradado("envolver", [[0, "#000", .55], [.24, "#000", 0], [.76, "#000", 0], [1, "#000", .55]]) +
    degradado("carton", [[0, "#30343f"], [.45, "#1b1e26"], [1, "#0d0f14"]], 'x2="1" y2="1"') +
    `<radialGradient id="suelo">${paradas([[0, "#0a1020", .55], [.55, "#0a1020", .22], [1, "#0a1020", 0]])}</radialGradient>
     <filter id="grano" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
       <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/>
       <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.6 0 0 0 -.6"/>
       <feComposite in2="SourceAlpha" operator="in"/>
     </filter>`;
}

// tramo de un cilindro visto un poco desde arriba: bordes curvos
function tramo(cx, y1, w1, y2, w2 = w1) {
  const a = w1 / 2, b = w2 / 2;
  return `M${cx - a} ${y1}A${a} ${a * .13} 0 0 0 ${cx + a} ${y1}L${cx + b} ${y2}A${b} ${b * .13} 0 0 1 ${cx - b} ${y2}Z`;
}
const pinta = (d) => `<path d="${d}" fill="url(#pintura)"/><path d="${d}" filter="url(#grano)" opacity=".09"/>`;
const metal = (d) => `<path d="${d}" fill="url(#acero)"/>`;
const tapaPlana = (cx, y, w, relleno) => `<ellipse cx="${cx}" cy="${y}" rx="${w / 2}" ry="${w * .065}" fill="url(#${relleno})"/>` +
  `<ellipse cx="${cx}" cy="${y}" rx="${w / 2 - .7}" ry="${w * .065 - .7}" fill="none" stroke="#fff" stroke-opacity=".3"/>`;
const sombra = (cx, y, rx) => `<ellipse cx="${cx}" cy="${y}" rx="${rx}" ry="${rx * .15}" fill="url(#suelo)"/>` +
  `<ellipse cx="${cx}" cy="${y - 2}" rx="${rx * .6}" ry="${rx * .07}" fill="url(#suelo)"/>`;
const linea = (cx, y, w, op = .5) => `<path d="M${cx - w / 2} ${y}A${w / 2} ${w * .065} 0 0 0 ${cx + w / 2} ${y}" fill="none" stroke="#000" stroke-opacity="${op}" stroke-width="1.6"/>`;
// asa: volumen con sombra en el borde y brillo al centro
const asa = (d, c, w) => [[mezcla(c, "#000000", .55), w, 1], [c, w - 3, 1], [mezcla(c, "#ffffff", .3), w * .22, .8]]
  .map(([col, an, op]) => `<path d="${d}" fill="none" stroke="${col}" stroke-opacity="${op}" stroke-width="${an}" stroke-linejoin="round" stroke-linecap="round"/>`).join("");

// taza del set
const taza = (cx, y, c) => sombra(cx + 6, y + 73, 40) +
  asa(`M${cx + 28} ${y + 18}H${cx + 43}Q${cx + 52} ${y + 20} ${cx + 47} ${y + 29}L${cx + 31} ${y + 54}`, c, 9) +
  metal(tramo(cx, y, 60, y + 13)) + tapaPlana(cx, y, 60, "acerotapa") +
  `<ellipse cx="${cx}" cy="${y}" rx="25" ry="3" fill="#59616c"/>` +
  pinta(tramo(cx, y + 12, 64, y + 60)) + metal(tramo(cx, y + 60, 60, y + 71, 52)) +
  `<rect x="${cx - 9}" y="${y + 23}" width="7" height="28" rx="3.5" fill="#f4f7fb"/><rect x="${cx - 9}" y="${y + 23}" width="3" height="28" rx="1.5" fill="#aab4c0"/>`;

// vaso alto con cintura (los dos vasos comparten la base)
const vaso = (arriba, cintura) => tramo(150, arriba, 136, cintura, 132) +
  `M84 ${cintura}C84 ${cintura + 16} 99 ${cintura + 15} 100 ${cintura + 30}A50 6.5 0 0 0 200 ${cintura + 30}C201 ${cintura + 15} 216 ${cintura + 16} 216 ${cintura}A66 8.6 0 0 1 84 ${cintura}Z` +
  tramo(150, cintura + 30, 100, 414, 90);

// ---------- modelos, según el catálogo ----------
// atras: lo que va detrás · cuerpo: zona pintada que recibe el grabado · delante: tapas y aros
const MODELOS = {
  "Botella": {
    atras: () => sombra(150, 420, 92),
    cuerpo: tramo(150, 112, 108, 407),
    delante: () => metal(tramo(150, 407, 107, 414, 102)) +
      `<path d="${tramo(150, 101, 104, 112)}" fill="#111318"/>` +
      pinta(tramo(150, 40, 108, 102)) + tapaPlana(150, 40, 108, "cara") + linea(150, 112, 108, .6),
    zona: { x: 150, y: 268, largo: 240, ancho: 82 }
  },
  "Set de regalo": {
    vista: "0 0 420 450",
    atras: () => sombra(100, 418, 110) + sombra(302, 430, 132) +
      // bolsa: costado, frente, boca y cordón
      `<path d="M16 92L38 76V400L16 414Z" fill="#090a0e"/><path d="M38 76H184V414H16L38 400Z" fill="url(#carton)"/>` +
      `<path d="M38 76H184V414H16L38 400Z" filter="url(#grano)" opacity=".07"/>` +
      `<path d="M16 92L38 76H184L174 90H30Z" fill="#050609"/><path d="M38 76H184" stroke="#fff" stroke-opacity=".22"/>` +
      `<path d="M78 118C78 216 144 216 144 118" fill="none" stroke="#07080b" stroke-width="7"/>` +
      `<path d="M78 118C78 216 144 216 144 118" fill="none" stroke="#4a4f5c" stroke-width="3" stroke-dasharray="3 3"/>` +
      [78, 144].map((x) => `<circle cx="${x}" cy="116" r="5" fill="#000" stroke="#6b7480"/>`).join("") +
      `<g fill="#cfd6df" font-family="Barlow" font-weight="600" font-size="22" text-anchor="middle"><text x="111" y="252">VACUUM</text><text x="111" y="277">FLASK SET</text></g>` +
      [318, 338, 358].map((y, i) => `<circle cx="111" cy="${y}" r="4" fill="${i === 1 ? "#cfd6df" : "none"}" stroke="#cfd6df" stroke-width="1.5"/>`).join("") +
      // caja abierta: borde, paredes interiores y espuma
      `<rect x="194" y="54" width="216" height="374" rx="5" fill="url(#carton)" stroke="#565c69"/>` +
      `<rect x="204" y="64" width="196" height="354" fill="#08090c"/>` +
      `<path d="M204 64L213 73V409L204 418Z" fill="#20232b"/><path d="M400 64L391 73V409L400 418Z" fill="#14161c"/>` +
      `<path d="M204 418L213 409H391L400 418Z" fill="#2b2f39"/>` +
      `<rect x="213" y="73" width="178" height="336" fill="#1d2027"/><rect x="213" y="73" width="178" height="336" filter="url(#grano)" opacity=".16"/>` +
      // hueco donde descansan las piezas
      `<rect x="215" y="76" width="76" height="330" rx="14" fill="#000" opacity=".45"/>` +
      [194, 296].map((y) => `<rect x="310" y="${y}" width="66" height="80" rx="10" fill="#000" opacity=".45"/>`).join(""),
    cuerpo: tramo(250, 180, 70, 392),
    delante: (c) => metal(tramo(250, 392, 69, 401, 64)) +
      metal(tramo(250, 163, 68, 182)) + linea(250, 181, 70) +
      asa("M280 108H298Q309 111 303 121L285 150", c, 10) +
      pinta(tramo(250, 96, 72, 163)) + metal(tramo(250, 82, 64, 95, 68)) + tapaPlana(250, 82, 64, "acerotapa") +
      `<rect x="239" y="112" width="7" height="34" rx="3.5" fill="#f4f7fb"/><rect x="239" y="112" width="3" height="34" rx="1.5" fill="#aab4c0"/>` +
      taza(338, 196, c) + taza(338, 298, c),
    zona: { x: 250, y: 286, largo: 190, ancho: 54 }
  },
  "Vaso con asa": {
    atras: (c) => sombra(150, 423, 100) + asa("M92 152H55Q40 152 40 168V258Q40 275 57 275H92", c, 22),
    cuerpo: vaso(126, 300),
    delante: () => metal(tramo(150, 100, 140, 127, 136)) + linea(150, 127, 136) +
      `<path d="M168 20L179 19 160 96 150 94Z" fill="#dce8f5" fill-opacity=".75" stroke="#6f7f95" stroke-width=".8"/>` +
      `<path d="${tramo(150, 70, 140, 100, 144)}" fill="#b9d0e8" fill-opacity=".42" stroke="#6f7f95" stroke-opacity=".7"/>` +
      `<ellipse cx="150" cy="70" rx="70" ry="9" fill="#e4eefa" fill-opacity=".55" stroke="#6f7f95" stroke-opacity=".7"/>` +
      `<path d="M91 78V97M103 81V100M207 79V98" stroke="#fff" stroke-width="3" stroke-opacity=".8" fill="none"/>` +
      `<path d="M166 66L170 52Q171 48 176 48H203Q209 49 208 55L205 68Q188 72 166 66Z" fill="#22252d"/>` +
      `<path d="M173 52H202" stroke="#fff" stroke-opacity=".3" stroke-width="2"/>`,
    zona: { x: 150, y: 232, largo: 118, ancho: 96 }
  },
  "Vaso con manilla": {
    atras: (c) => sombra(150, 423, 96) + asa("M80 128V64L112 30H188L220 64V128", c, 17),
    cuerpo: vaso(164, 316),
    delante: (c) => `<rect x="76" y="84" width="8" height="46" rx="2" fill="url(#acero)"/><rect x="216" y="84" width="8" height="46" rx="2" fill="url(#acero)"/>` +
      metal(tramo(150, 146, 134, 165)) + linea(150, 165, 134) +
      pinta(tramo(150, 112, 136, 146)) + tapaPlana(150, 112, 136, "cara") +
      pinta(tramo(150, 97, 38, 114, 42)) + tapaPlana(150, 97, 38, "cara") +
      [80, 220].map((x) => `<circle cx="${x}" cy="132" r="10" fill="url(#acerotapa)" stroke="#59616c"/><circle cx="${x}" cy="132" r="3.5" fill="#6b7480"/>`).join(""),
    zona: { x: 150, y: 253, largo: 104, ancho: 100 }
  }
};
const dibujo = (m, c) => m.atras(c) + pinta(m.cuerpo) + m.delante(c);

// Convierte el logo a un solo tono, como queda grabado
function tintar(img, tono) {
  const k = Math.min(1, 500 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(img.width * k));
  c.height = Math.max(1, Math.round(img.height * k));
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0, c.width, c.height);
  const datos = g.getImageData(0, 0, c.width, c.height), p = datos.data;
  const transparente = p[3] < 250;
  const fondo = [p[0], p[1], p[2]];
  const rgb = [1, 3, 5].map((i) => parseInt(tono.slice(i, i + 2), 16));
  for (let i = 0; i < p.length; i += 4) {
    const dif = Math.hypot(p[i] - fondo[0], p[i + 1] - fondo[1], p[i + 2] - fondo[2]);
    if (!transparente) p[i + 3] = Math.min(255, Math.max(0, (dif - 30) * 4));
    [p[i], p[i + 1], p[i + 2]] = rgb;
  }
  g.putImageData(datos, 0, 0);
  return c.toDataURL();
}

const escapar = (t) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

function dibujar() {
  const m = MODELOS[valor("modelo")];
  const color = form.querySelector("[name=color]:checked");
  const hex = color.dataset.hex;
  $("colorNombre").textContent = color.value;
  const claro = ["Rosado", "Blanco"].includes(color.value);
  const tono = claro ? "#3d414a" : "#e6edf5";
  const nombre = $("nombre").value.trim() || (logo ? "" : "Tu nombre");
  const frase = $("frase").value.trim();
  const fuente = FUENTES[valor("letra")];

  svg.setAttribute("viewBox", m.vista || "0 0 300 450");
  svg.innerHTML = `
    <defs>${materiales(hex, claro)}</defs>
    ${m.atras(hex)}${pinta(m.cuerpo)}
    <g id="marca" fill="url(#plata)" text-anchor="middle" style="filter:drop-shadow(0 .8px .6px rgba(0,0,0,${claro ? .15 : .7}))">
      ${nombre ? `<text id="t1" font-family="${fuente}" font-size="42"${fuente === "Titulo" ? ' font-style="italic" font-weight="800"' : ""}>${escapar(nombre)}</text>` : ""}
      ${frase ? `<text id="t2" y="${nombre ? 30 : 0}" font-family="Barlow" font-weight="600" font-size="17">${escapar(frase)}</text>` : ""}
    </g>
    <path d="${m.cuerpo}" fill="url(#envolver)" opacity="${claro ? .25 : .7}" pointer-events="none"/>
    ${m.delante(hex)}`;

  form.querySelectorAll("[data-mini]").forEach((s) => {
    s.setAttribute("viewBox", MODELOS[s.dataset.mini].vista || "0 0 300 450");
    s.innerHTML = dibujo(MODELOS[s.dataset.mini], hex);
  });

  const marca = $("marca");
  const vertical = valor("posicion") === "Vertical";

  // adorno a ambos lados del texto
  const forma = ADORNOS[valor("adorno")];
  if (forma && marca.children.length) {
    const b = marca.getBBox(), y = b.y + b.height / 2;
    marca.insertAdjacentHTML("beforeend",
      `<path d="${forma}" transform="translate(${b.x - 18} ${y})"/>` +
      `<path d="${forma}" transform="translate(${b.x + b.width + 18} ${y})"/>`);
  }
  if (logo) {
    const lado = 64, prop = logo.width / logo.height;
    const w = prop >= 1 ? lado * 1.4 : lado * 1.4 * prop, h = w / prop;
    const b = marca.children.length ? marca.getBBox() : { y: h / 2 + 8 };
    marca.insertAdjacentHTML("afterbegin",
      `<image href="${tintar(logo, tono)}" x="${-w / 2}" y="${b.y - h - 8}" width="${w}" height="${h}"/>`);
  }

  // centra y ajusta al espacio grabable del modelo
  const b = marca.getBBox();
  if (!b.width) return;
  const { x, y, largo, ancho } = m.zona;
  const k = Math.min(1.25, vertical
    ? Math.min(largo / b.width, ancho / b.height)
    : Math.min((ancho + 8) / b.width, largo / b.height));
  marca.setAttribute("transform",
    `translate(${x} ${y}) rotate(${vertical ? -90 : 0}) scale(${k}) translate(${-(b.x + b.width / 2)} ${-(b.y + b.height / 2)})`);
}

form.addEventListener("input", (e) => { if (e.target.id !== "logo") dibujar(); });

$("logo").addEventListener("change", (e) => {
  const archivo = e.target.files[0];
  if (!archivo) return;
  const lector = new FileReader();
  lector.onload = () => {
    const img = new Image();
    img.onload = () => { logo = img; $("quitar").hidden = false; dibujar(); };
    img.onerror = () => avisar("No pudimos leer esa imagen. Prueba con un PNG o JPG.");
    img.src = lector.result;
  };
  lector.readAsDataURL(archivo);
});
$("quitar").addEventListener("click", () => {
  logo = null; $("logo").value = ""; $("quitar").hidden = true; dibujar();
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!WHATSAPP) return avisar("Falta configurar el número de WhatsApp en config.js");
  const msg = [
    "Hola Laser JYD, quiero cotizar un termo.",
    `Modelo: ${valor("modelo")}`, `Color: ${valor("color")}`,
    `Texto: ${$("nombre").value.trim() || "(sin texto)"}`,
    $("frase").value.trim() && `Segunda línea: ${$("frase").value.trim()}`,
    `Letra: ${valor("letra")}`, `Adorno: ${valor("adorno")}`, `Posición: ${valor("posicion")}`,
    logo && "Tengo un logo, se los envío por este chat.",
    `Cantidad: ${$("cantidad").value || 1}`
  ].filter(Boolean).join("\n");
  window.open(urlWa(msg), "_blank", "noopener");
});

dibujar();
document.fonts.ready.then(dibujar);
["Manuscrita", "Titulo", "Clasica", "Divertida"].forEach((f) =>
  document.fonts.load(`40px ${f}`).then(dibujar));
})();

// En celular, abre y cierra el resto de las opciones
(() => {
  const caja = document.getElementById("probador");
  const boton = document.getElementById("alternar");
  boton.addEventListener("click", () => {
    const abierto = caja.classList.toggle("abierto");
    boton.setAttribute("aria-expanded", abierto);
    boton.textContent = abierto ? "Ocultar opciones" : "Ver más opciones";
    if (!abierto) caja.scrollIntoView();
  });
})();
