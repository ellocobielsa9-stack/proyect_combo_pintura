// =========================
// TEMA CLARO / OSCURO
// =========================
const themeToggleBtn = document.getElementById("theme-toggle");
const themeToggleIcon = document.getElementById("theme-toggle-icon");
const htmlEl = document.documentElement;

function aplicarIconoTema(tema) {
    if (!themeToggleIcon) return;
    themeToggleIcon.textContent = tema === "dark" ? "light_mode" : "dark_mode";
    themeToggleBtn.setAttribute("aria-pressed", tema === "dark");
}

// El tema ya fue aplicado por el script inline en el <head>, solo sincronizamos el ícono
aplicarIconoTema(htmlEl.getAttribute("data-theme") || "light");

if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
        const temaActual = htmlEl.getAttribute("data-theme") === "dark" ? "dark" : "light";
        const nuevoTema = temaActual === "dark" ? "light" : "dark";
        htmlEl.setAttribute("data-theme", nuevoTema);
        localStorage.setItem("tema", nuevoTema);
        aplicarIconoTema(nuevoTema);
    });
}

// =========================
// MENÚ HAMBURGUESA (MOBILE)
// =========================
const menuToggle = document.getElementById("menu-mobile-toggle");
const mobileMenu = document.getElementById("mobile-menu");

function cerrarMenuMobile() {
    if (!mobileMenu) return;
    mobileMenu.classList.remove("mobile-menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
    const icon = menuToggle.querySelector(".material-symbols-outlined");
    if (icon) icon.textContent = "menu";
}

if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
        const isOpen = mobileMenu.classList.toggle("mobile-menu-open");
        menuToggle.setAttribute("aria-expanded", isOpen);
        const icon = menuToggle.querySelector(".material-symbols-outlined");
        icon.textContent = isOpen ? "close" : "menu";
    });

    document.getElementById("mobile-nav-pinturas").addEventListener("click", (e) => {
        e.preventDefault();
        cerrarMenuMobile();
        document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
        filtrarProductos("pintura");
    });
    document.getElementById("mobile-nav-accesorios").addEventListener("click", (e) => {
        e.preventDefault();
        cerrarMenuMobile();
        document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
        filtrarProductos("accesorio");
    });
    document.getElementById("mobile-nav-mas").addEventListener("click", (e) => {
        e.preventDefault();
        cerrarMenuMobile();
        document.getElementById("swatch").scrollIntoView({ behavior: "smooth" });
    });
}

// Sincronizar buscador móvil con el principal
const mobileBuscador = document.getElementById("mobile-search-input");
if (mobileBuscador) {
    mobileBuscador.addEventListener("input", () => {
        const texto = mobileBuscador.value.toLowerCase().trim();
        document.querySelectorAll(".producto-card").forEach(prod => {
            const nombre = prod.querySelector(".producto-nombre").innerText.toLowerCase();
            prod.style.display = nombre.includes(texto) ? "" : "none";
        });
        // Sincronizar con el input del desktop
        const desktopInput = document.querySelector(".nav-search input");
        if (desktopInput) desktopInput.value = mobileBuscador.value;
    });
}

// =========================
// CARRITO
// =========================
let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

// =========================
// PANEL CARRITO (HTML)
// =========================
const carritoPanel = document.createElement("div");
carritoPanel.id = "carrito-panel";
carritoPanel.innerHTML = `
  <div class="carrito-header">
    <h2>🛒 Carrito</h2>
    <button id="carrito-cerrar" aria-label="Cerrar carrito">✕</button>
  </div>
  <div id="carrito-items"></div>
  <div id="carrito-footer" class="carrito-footer"></div>
`;
document.body.appendChild(carritoPanel);

// Overlay
const overlay = document.createElement("div");
overlay.id = "carrito-overlay";
document.body.appendChild(overlay);

// =========================
// BOTÓN CARRITO NAV
// =========================
const btnCarrito = document.querySelector('[data-icon="shopping_cart"]').parentElement;
btnCarrito.style.position = "relative";

const contador = document.createElement("span");
contador.id = "carrito-contador";
btnCarrito.appendChild(contador);

// Abrir/cerrar panel
btnCarrito.addEventListener("click", () => toggleCarrito());
overlay.addEventListener("click", () => cerrarCarrito());
document.getElementById("carrito-cerrar").addEventListener("click", () => cerrarCarrito());

function toggleCarrito() {
    const abierto = carritoPanel.classList.toggle("carrito-abierto");
    overlay.classList.toggle("carrito-overlay-visible", abierto);
}
function cerrarCarrito() {
    carritoPanel.classList.remove("carrito-abierto");
    overlay.classList.remove("carrito-overlay-visible");
}

// =========================
// ACTUALIZAR CONTADOR
// =========================
function actualizarContador() {
    const total = carrito.reduce((acc, item) => acc + item.cantidad, 0);
    contador.textContent = total;
    contador.style.display = total === 0 ? "none" : "flex";
}

// =========================
// PARSEAR PRECIO
// =========================
function parsearPrecio(str) {
    return parseInt(str.replace(/\./g, "").replace("$", "").trim(), 10) || 0;
}

function formatearPrecio(num) {
    return "$" + num.toLocaleString("es-AR");
}

// =========================
// RENDER CARRITO
// =========================
function renderCarrito() {
    const itemsEl = document.getElementById("carrito-items");
    const footerEl = document.getElementById("carrito-footer");

    if (carrito.length === 0) {
        itemsEl.innerHTML = `<p class="carrito-vacio">Tu carrito está vacío.</p>`;
        footerEl.innerHTML = "";
        return;
    }

    itemsEl.innerHTML = carrito.map((item, i) => `
      <div class="carrito-item">
        <div class="carrito-item-info">
          <p class="carrito-item-nombre">${item.nombre}</p>
          <p class="carrito-item-precio">${formatearPrecio(item.precioNum)} c/u</p>
        </div>
        <div class="carrito-item-controles">
          <button onclick="cambiarCantidad(${i}, -1)" class="carrito-qty-btn">−</button>
          <span class="carrito-qty">${item.cantidad}</span>
          <button onclick="cambiarCantidad(${i}, 1)" class="carrito-qty-btn">+</button>
          <button onclick="eliminarProducto(${i})" class="carrito-eliminar" aria-label="Eliminar">✕</button>
        </div>
      </div>
    `).join("");

    const total = carrito.reduce((acc, item) => acc + item.precioNum * item.cantidad, 0);

    footerEl.innerHTML = `
      <div class="carrito-total">
        <span>Total</span>
        <strong>${formatearPrecio(total)}</strong>
      </div>
      <button class="carrito-btn-comprar">Finalizar compra</button>
      <button onclick="vaciarCarrito()" class="carrito-btn-vaciar">Vaciar carrito</button>
    `;
}

// =========================
// AGREGAR PRODUCTO
// =========================
document.querySelectorAll(".btn-carrito").forEach(btn => {
    btn.addEventListener("click", () => {
        const card = btn.closest(".producto-card");
        const nombre = card.querySelector(".producto-nombre").innerText.trim();
        const precioStr = card.querySelector(".producto-precio").innerText.trim();
        const precioNum = parsearPrecio(precioStr);

        const existente = carrito.find(i => i.nombre === nombre);
        if (existente) {
            existente.cantidad++;
        } else {
            carrito.push({ nombre, precioStr, precioNum, cantidad: 1 });
        }

        guardarCarrito();
        renderCarrito();
        actualizarContador();
        mostrarNotificacion(`${nombre} agregado 🛒`);
    });
});

// =========================
// CAMBIAR CANTIDAD
// =========================
function cambiarCantidad(index, delta) {
    carrito[index].cantidad += delta;
    if (carrito[index].cantidad <= 0) carrito.splice(index, 1);
    guardarCarrito();
    renderCarrito();
    actualizarContador();
}

// =========================
// ELIMINAR
// =========================
function eliminarProducto(index) {
    carrito.splice(index, 1);
    guardarCarrito();
    renderCarrito();
    actualizarContador();
}

// =========================
// VACIAR
// =========================
function vaciarCarrito() {
    carrito = [];
    guardarCarrito();
    renderCarrito();
    actualizarContador();
}

// =========================
// GUARDAR
// =========================
function guardarCarrito() {
    localStorage.setItem("carrito", JSON.stringify(carrito));
}

// =========================
// NOTIFICACIÓN
// =========================
function mostrarNotificacion(texto) {
    const notif = document.createElement("div");
    notif.className = "notificacion";
    notif.innerText = texto;
    document.body.appendChild(notif);
    setTimeout(() => notif.classList.add("notificacion-visible"), 10);
    setTimeout(() => {
        notif.classList.remove("notificacion-visible");
        setTimeout(() => notif.remove(), 300);
    }, 2200);
}

// =========================
// BUSCADOR
// =========================
const buscador = document.querySelector("input[placeholder='Buscar tonos...']");
const productos = document.querySelectorAll(".producto-card");

buscador.addEventListener("input", () => {
    const texto = buscador.value.toLowerCase().trim();
    productos.forEach(prod => {
        const nombre = prod.querySelector(".producto-nombre").innerText.toLowerCase();
        prod.style.display = nombre.includes(texto) ? "" : "none";
    });
});

// =========================
// FILTROS
// =========================
const filtros = document.querySelectorAll(".filtro-btn");

function filtrarProductos(filtro) {
    filtros.forEach(b => b.classList.remove("filtro-activo"));
    const btnActivo = document.querySelector(`[data-filtro="${filtro}"]`);
    if (btnActivo) btnActivo.classList.add("filtro-activo");

    productos.forEach(prod => {
        const cat = prod.dataset.categoria;
        prod.style.display = (filtro === "todo" || filtro === cat) ? "" : "none";
    });
}

filtros.forEach(btn => {
    btn.addEventListener("click", () => {
        filtrarProductos(btn.dataset.filtro);
    });
});

// =========================
// SWATCHES
// =========================
const swatches = document.querySelectorAll('[data-image]');
const mainImage = document.getElementById('mainimage');

swatches.forEach(swatch => {
    swatch.addEventListener('click', () => {
        mainImage.src = swatch.getAttribute('data-image');
        swatches.forEach(s => {
            s.classList.remove('swatch-activo');
            s.querySelector('.material-symbols-outlined') && s.querySelector('.material-symbols-outlined').remove();
        });
        swatch.classList.add('swatch-activo');
        const icon = document.createElement("span");
        icon.className = "material-symbols-outlined";
        icon.textContent = "check";
        swatch.appendChild(icon);
    });
});

// =========================
// BOTONES HERO
// =========================
document.getElementById("btn-explorar").addEventListener("click", () => {
    document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
});
document.getElementById("btn-color").addEventListener("click", () => {
    document.getElementById("swatch").scrollIntoView({ behavior: "smooth" });
});

// =========================
// NAVBAR → SCROLL + FILTRO
// =========================
document.getElementById("nav-pinturas").addEventListener("click", (e) => {
    e.preventDefault();
    document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
    filtrarProductos("pintura");
});

document.getElementById("nav-accesorios").addEventListener("click", (e) => {
    e.preventDefault();
    document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
    filtrarProductos("accesorio");
});

document.getElementById("nav-mas").addEventListener("click", (e) => {
    e.preventDefault();
    document.getElementById("swatch").scrollIntoView({ behavior: "smooth" });
});

// =========================
// INIT
// =========================
actualizarContador();
renderCarrito();
