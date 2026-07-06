import { actualizarResumen } from "./resumen-compra-asientos.js";

export const asientosSeleccionados = [];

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
