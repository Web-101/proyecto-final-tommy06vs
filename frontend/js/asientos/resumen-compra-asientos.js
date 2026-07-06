import { asientosSeleccionados } from "./seleccion-asientos.js";

// Nueva función reutilizable que no depende de IDs fijos
export function pintarAsientos(contenedor) {
    if (!contenedor) return; // Seguridad por si el ID no existe en el HTML actual

    contenedor.innerHTML = "";
    asientosSeleccionados.forEach(codigo => {
        const span = document.createElement("span");
        span.className = "asiento-seleccionado";
        span.textContent = codigo;
        contenedor.appendChild(span);

        setTimeout(() => {
            span.classList.add("visible");
        }, 10);
    });
}

export function actualizarResumen() {
    // 1. Capturamos todos los contenedores que quieras actualizar en el futuro
    const listaPrincipal = document.getElementById("lista-asientos");
    const listaInfo = document.getElementById("lista-asientos-info");
    const boton = document.getElementById("btnContinuar");
    const labelMonto = document.getElementById("montoTotal"); // Capturamos el texto del precio

    // 2. Pintamos los asientos en cada contenedor de forma dinámica
    pintarAsientos(listaPrincipal);
    pintarAsientos(listaInfo); // Si en el futuro creas otro, duplicas esta línea con su variable

    /*1. Captura TODOS los elementos con esa clase (devuelve una lista)
    const listas = document.querySelectorAll(".lista-asientos");
     2. Recorremos cada lista encontrada y le aplicamos la función pintarAsientos
    listas.forEach(lista => {
        pintarAsientos(lista);
    });*/


    // CÁLCULO DEL MONTO TOTAL (Ejemplo: BS 40.00 por asiento)
    const precioPorAsiento = 40;
    const totalAcumulado = asientosSeleccionados.length * precioPorAsiento;
    // Actualizamos el texto en el HTML con dos decimales (.toFixed(2))
    if (labelMonto) {
        labelMonto.textContent = `BS ${totalAcumulado.toFixed(2)}`;
    }

    // 3. Control del botón de continuar
    if (boton) {
        if (asientosSeleccionados.length > 0) {
            boton.disabled = false;
            boton.classList.add("activo");
        } else {
            boton.disabled = true;
            boton.classList.remove("activo");
        }
    }

}

const botonContinuar = document.getElementById("btnContinuar");
if (botonContinuar) {
    botonContinuar.addEventListener("click", () => {
        // Como el atributo HTML 'disabled' bloquea los clics automáticamente,
        // este código solo se ejecutará si el botón está activo.
        window.location.href = "compra.html";
    });
}

