// ====== EDITA SOLO ESTO ======
const WHATSAPP = "";  // tu número con código de país, sin + ni espacios. Ej: "569XXXXXXXX"
const REDES = {
  instagram: "",      // ej: "https://www.instagram.com/tu_usuario"
  facebook: "",
  tiktok: ""
};
// =============================

const aviso = document.getElementById("aviso");
let reloj;
function avisar(texto) {
  aviso.textContent = texto;
  clearTimeout(reloj);
  reloj = setTimeout(() => (aviso.textContent = ""), 4000);
}
const urlWa = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;

function enlazar(a, url, falta) {
  a.href = url || "#contacto";
  if (url) { a.target = "_blank"; a.rel = "noopener"; }
  else a.addEventListener("click", (e) => { e.preventDefault(); avisar(falta); });
}
document.querySelectorAll("[data-wa]").forEach((a) =>
  enlazar(a, WHATSAPP && urlWa(a.dataset.wa), "Falta configurar el número de WhatsApp en script.js"));
document.querySelectorAll("[data-red]").forEach((a) =>
  enlazar(a, REDES[a.dataset.red], "Falta agregar el enlace de esta red en script.js"));

// Probador de termos
const form = document.getElementById("form");
const nombre = document.getElementById("nombre");
const grabado = document.getElementById("grabado");

function pintar() {
  const color = form.querySelector("[name=color]:checked");
  const letra = form.querySelector("[name=letra]:checked").value;
  document.getElementById("cuerpo").setAttribute("fill", color.dataset.hex);
  document.getElementById("tapa").setAttribute("fill", color.dataset.hex);
  grabado.textContent = nombre.value.trim() || "Tu nombre";
  grabado.classList.toggle("moderna", letra === "Moderna");
  grabado.classList.toggle("oscuro", color.value === "Blanco" || color.value === "Rosado");
  // ajusta el tamaño para que el texto nunca se salga del termo
  grabado.style.fontSize = "44px";
  const largo = grabado.getComputedTextLength();
  if (largo > 260) grabado.style.fontSize = (44 * 260) / largo + "px";
}
form.addEventListener("input", pintar);
document.fonts.ready.then(pintar);

form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!WHATSAPP) return avisar("Falta configurar el número de WhatsApp en script.js");
  const color = form.querySelector("[name=color]:checked").value;
  const letra = form.querySelector("[name=letra]:checked").value;
  const texto = nombre.value.trim() || "(por definir)";
  window.open(urlWa(`Hola Laser JYD, quiero cotizar un termo.\nTexto: ${texto}\nColor: ${color}\nLetra: ${letra}`), "_blank", "noopener");
});

// Galería en grande
const visor = document.getElementById("visor");
document.querySelectorAll(".galeria button").forEach((b) =>
  b.addEventListener("click", () => {
    const foto = b.querySelector("img");
    const grande = visor.querySelector("img");
    grande.src = foto.src;
    grande.alt = foto.alt;
    visor.showModal();
  }));
visor.addEventListener("click", (e) => { if (e.target === visor) visor.close(); });

// En celular, oculta el botón flotante cuando taparía el probador o el contacto
const flotante = document.querySelector(".flotante");
const visibles = new Set();
const vigia = new IntersectionObserver((entradas) => {
  entradas.forEach((e) => (e.isIntersecting ? visibles.add(e.target) : visibles.delete(e.target)));
  flotante.classList.toggle("oculto", visibles.size > 0);
});
document.querySelectorAll(".inicio .botones, #probador, #contacto").forEach((el) => vigia.observe(el));
