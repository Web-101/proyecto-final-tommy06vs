export const asientosSeleccionados = [];
let precioPorAsiento = 40; // Valor por defecto

//  Función para actualizar el precio desde asientos.js
export function setPrecio(precio) {
  precioPorAsiento = precio || 40;
  console.log('Precio actualizado:', precioPorAsiento);
}

export function seleccionarAsiento(e) {
  const asiento = e.currentTarget;
  const codigo = asiento.dataset.codigo;

  asiento.classList.toggle("seleccionado");

  if (asiento.classList.contains("seleccionado")) {
    asientosSeleccionados.push(codigo);
  } else {
    const indice = asientosSeleccionados.indexOf(codigo);
    if (indice != -1) {
      asientosSeleccionados.splice(indice, 1);
    }
  }

  actualizarResumen();
}

// Función para actualizar el resumen
function actualizarResumen() {
  // Actualizar lista de asientos seleccionados
  const listaPrincipal = document.getElementById("lista-asientos");
  const listaInfo = document.getElementById("lista-asientos-info");
  const boton = document.getElementById("btnContinuar");
  const labelMonto = document.getElementById("montoTotal");
  const cargoServicio = document.querySelector('.cargo-servicio');

  // Pintar asientos
  pintarAsientos(listaPrincipal);
  pintarAsientos(listaInfo);

  //  Calcular total con el precio dinámico
  const totalAcumulado = asientosSeleccionados.length * precioPorAsiento;
  
  if (labelMonto) {
    labelMonto.textContent = `BS ${totalAcumulado.toFixed(2)}`;
  }

  //  Actualizar cargo por servicio (ejemplo: 5% del total)
  if (cargoServicio) {
    const cargo = totalAcumulado * 0.05; // 5% de servicio
    cargoServicio.textContent = `Total cargo por servicio: BS ${cargo.toFixed(2)}`;
  }

  // Control del botón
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

function pintarAsientos(contenedor) {
  if (!contenedor) return;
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

