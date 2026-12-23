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
  enlazar(a, WHATSAPP && urlWa(a.dataset.wa), "Falta configurar el número de WhatsApp en config.js"));
document.querySelectorAll("[data-red]").forEach((a) =>
  enlazar(a, REDES[a.dataset.red], "Falta agregar el enlace de esta red en config.js"));

// Galería en grande
const visor = document.getElementById("visor");
document.querySelectorAll(".galeria button").forEach((b) =>
  b.addEventListener("click", () => {
    const foto = b.querySelector("img");
    const grande = visor.querySelector("img");
    grande.src = foto.srcset.split(",").pop().trim().split(" ")[0]; // la versión grande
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
