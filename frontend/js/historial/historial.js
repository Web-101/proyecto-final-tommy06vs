document.addEventListener('DOMContentLoaded', () => {
  // 1. Obtener historial de localStorage
  const historial = JSON.parse(localStorage.getItem('historialCompras') || '[]');
  
  const listaCompras = document.getElementById('lista-compras');
  const sinCompras = document.getElementById('sin-compras');
  const totalCompras = document.getElementById('totalCompras');

  // 2. Actualizar contador
  if (totalCompras) {
    totalCompras.textContent = `${historial.length} compras`;
  }

  // 3. Si no hay compras, mostrar mensaje
  if (historial.length === 0) {
    listaCompras.style.display = 'none';
    sinCompras.style.display = 'flex';
    return;
  }

  // 4. Renderizar cada compra
  historial.forEach((compra, index) => {
    const card = document.createElement('div');
    card.className = 'compra-card';
    card.style.animation = `fadeIn 0.5s ease ${index * 0.1}s both`;

    // Formatear asientos
    const asientosHTML = compra.asientos && compra.asientos.length > 0
      ? compra.asientos.map(a => `<span class="chip-asiento">${a}</span>`).join('')
      : '<span class="chip-asiento">No seleccionados</span>';

    // Formatear fecha/hora de la función
    let fechaFuncion = compra.fechaHora || 'Fecha no disponible';
    if (fechaFuncion.includes('\n')) {
      fechaFuncion = fechaFuncion.replace(/\s+/g, ' ').trim();
    }

    card.innerHTML = `
      <div class="compra-header">
        <span class="compra-titulo">${compra.titulo}</span>
        <span class="compra-fecha">${compra.fechaCompra}</span>
      </div>

      <div class="compra-detalles">
        <div class="detalle-item">
          <span class="label">Cliente</span>
          <span class="value">${compra.nombre} ${compra.apellido || ''}</span>
        </div>
        <div class="detalle-item">
          <span class="label">Cine</span>
          <span class="value">${compra.cine}</span>
        </div>
        <div class="detalle-item">
          <span class="label">Sala</span>
          <span class="value">${compra.sala}</span>
        </div>
        <div class="detalle-item">
          <span class="label">Formato</span>
          <span class="value">${compra.formato}</span>
        </div>
        <div class="detalle-item">
          <span class="label">Función</span>
          <span class="value">${fechaFuncion}</span>
        </div>
        <div class="detalle-item">
          <span class="label">Método de pago</span>
          <span class="value">${compra.metodoPago === 'tarjeta' ? '💳 Tarjeta' : '📱 QR Code'}</span>
        </div>
        <div class="detalle-item">
          <span class="label">Entradas</span>
          <span class="value">${compra.cantidad}</span>
        </div>
      </div>

      <div class="compra-asientos">
        ${asientosHTML}
      </div>

      <div class="compra-qr">
        <img src="assets/img/qrEnlace.jpg" alt="Código QR" />
        <span class="codigo-retiro">Código de retiro: <strong>${compra.codigoRetiro || 'N/A'}</strong></span>
      </div>

      <div class="compra-total">
        <span class="total-label">Total pagado</span>
        <span class="total-monto">${compra.total}</span>
      </div>
    `;

    listaCompras.appendChild(card);
  });
});

// Función para generar código de retiro (si no existe en la compra)
function generarCodigoRetiro() {
  const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let codigo = '';
  for (let i = 0; i < 8; i++) {
    codigo += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
  }
  return codigo;
}

// Agregar keyframes para animación
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;
document.head.appendChild(style);