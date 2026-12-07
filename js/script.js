// Selector de tamaño de pantalla para la demo de Netflix
const demo = document.getElementById("demo");
document.querySelectorAll(".dispositivos button").forEach(function (b) {
  b.addEventListener("click", function () {
    document.querySelectorAll(".dispositivos button").forEach(function (x) { x.classList.remove("on"); });
    b.classList.add("on");
    demo.style.width = b.dataset.w;
  });
});
// Revelar bloques al hacer scroll
const io = new IntersectionObserver(function (es) {
  es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("vis"); io.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll(".bloque").forEach(function (s) { s.classList.add("rev"); io.observe(s); });
