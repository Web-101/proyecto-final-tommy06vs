function guardarEnHistorial(datos) {
  // 1. Obtener historial existente
  let historial = JSON.parse(localStorage.getItem('historialCompras') || '[]');
  
  // 2. Crear objeto con los datos de la compra
  const compra = {
    id: Date.now(), // ID único basado en timestamp
    fechaCompra: datos.fechaCompra || new Date().toLocaleString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }),
    nombre: datos.nombre || 'Usuario',
    apellido: datos.apellido || '',
    titulo: datos.titulo || 'Película no disponible',
    formato: datos.formato || '2D',
    sala: datos.sala || 'Sala 1',
    cine: datos.cine || 'CineHub+',
    fechaHora: datos.fechaHora || '',
    ubicacion: datos.ubicacion || '',
    asientos: datos.asientos || [],
    total: datos.total || 'BS 0.00',
    cantidad: datos.cantidad || '0',
    metodoPago: datos.metodoPago || 'tarjeta',
    codigoRetiro: generarCodigoRetiro() // Generar código único
  };
  
  // 3. Agregar al historial
  historial.unshift(compra); // Agregar al inicio (más reciente primero)
  
  // 4. Guardar en localStorage
  localStorage.setItem('historialCompras', JSON.stringify(historial));
  
  console.log('✅ Compra guardada en historial:', compra);
  
  return compra;
}


async function guardarCompra() {
  const datos = JSON.parse(localStorage.getItem('datosConfirmacion'));
  if (!datos) {
    console.warn(' No hay datos de confirmación en localStorage');
    return;
  }

  console.log(' Datos completos de confirmación:', datos);

  // Obtener el ID de la función
  const funcionId = datos.funcionId || null;
  const asientosSeleccionados = datos.asientos || [];

  console.log(' funcionId:', funcionId);
  console.log(' asientosSeleccionados:', asientosSeleccionados);

  //  Validar que funcionId sea un número válido
  if (!funcionId || funcionId === 'sin-id' || funcionId === 'undefined' || isNaN(parseInt(funcionId))) {
    console.error(' funcionId inválido:', funcionId);
    alert(' No se pudo identificar la función. Por favor, selecciona un horario válido.');
    return;
  }

  if (asientosSeleccionados.length === 0) {
    console.warn(' No hay asientos seleccionados');
    alert(' No hay asientos seleccionados para guardar.');
    return;
  }

  try {
    const payload = {
      funcion_id: parseInt(funcionId),
      asientos: asientosSeleccionados
    };
    
    console.log('📤 Enviando payload:', payload);

    const respuesta = await fetch('http://localhost:3001/api/ocupacion', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    console.log(' Respuesta status:', respuesta.status);
    console.log(' Headers:', respuesta.headers);

    // Leer el cuerpo de la respuesta (incluso si es error)
    const textoRespuesta = await respuesta.text();
    console.log(' Respuesta texto:', textoRespuesta);

    let resultado;
    try {
      resultado = JSON.parse(textoRespuesta);
    } catch (e) {
      resultado = { mensaje: textoRespuesta };
    }

    if (!respuesta.ok) {
      console.error(' Error en la respuesta:', resultado);
      throw new Error(`Error ${respuesta.status}: ${resultado.mensaje || 'Error desconocido'}`);
    }

    //  2. Guardar en el historial local
    const compraGuardada = guardarEnHistorial(datos);
    console.log(' Compra guardada en historial:', compraGuardada)
    
    console.log(' Compra guardada:', resultado);
    alert(' ¡Compra registrada exitosamente!');

  } catch (error) {
    console.error(' Error al guardar compra:', error);
    alert(` Error al guardar la compra: ${error.message}`);
  }
}


document.addEventListener('DOMContentLoaded', () => {
  // 1. Recuperar datos de localStorage
  const datosRaw = localStorage.getItem('datosConfirmacion');
  if (!datosRaw) {
    document.querySelector('.bloque-confirmacion').innerHTML = `
      <div class="bloque">
        <h1>!! Error</h1>
        <p>No se encontraron datos de la compra. Por favor, realiza una compra primero.</p>
        <a href="index.html" class="btn-volver">Volver al inicio</a>
      </div>
    `;
    return;
  }

  const datos = JSON.parse(datosRaw);
  console.log(' Datos de confirmación:', datos);

  // 2. Generar código de retiro aleatorio
  const codigoRetiro = generarCodigoRetiro();

  // 3. Formatear asientos
  const asientosStr = datos.asientos && datos.asientos.length > 0 
    ? datos.asientos.join(', ') 
    : 'No seleccionados';

  // 4. Obtener fecha de la función (desde fechaHora)
  let fechaFuncion = 'Fecha no disponible';
  let horaFuncion = 'Hora no disponible';
  
  if (datos.fechaHora) {
    // Intentar extraer fecha y hora del string
    const match = datos.fechaHora.match(/(\w{3,4}),\s*(\d{1,2})\s*(\w{3,4})\s*·\s*(\d{1,2}:\d{2})/);
    if (match) {
      const [, diaSemana, diaNum, mes, hora] = match;
      fechaFuncion = `${diaSemana} ${diaNum} de ${mes}`;
      horaFuncion = `${hora} hrs`;
    } else {
      // Si no coincide, usar el string completo
      fechaFuncion = datos.fechaHora;
    }
  }

  // 5. Calcular precio por entrada
  const totalNumerico = parseFloat(datos.total.replace('BS', '').trim()) || 0;
  const cantidad = parseInt(datos.cantidad) || 1;
  const precioPorEntrada = (totalNumerico / cantidad).toFixed(2);

  // 6. Actualizar HTML
  const contenedor = document.querySelector('.bloque-confirmacion');
  
  contenedor.innerHTML = `
    <!-- Bloque 1: Saludo -->
    <div class="bloque bloques">
      <h1>¡Hola ${datos.nombre || 'Usuario'}!</h1>
      <span>A continuación verás el detalle de tu compra</span>
    </div>

    <!-- Bloque 2: QR y descripción -->
    <div class="bloque bloques">
      <div class="codigoQr">
        <img src="assets/img/qrEnlace.jpg" alt="Código QR de confirmación" />
        <span>Código de retiro: <h2 class="codigo-retiro">${codigoRetiro}</h2></span>
      </div>
      <div class="descripcion-compra">
        <h3>Descripción de la compra</h3>
        <span class="ubicacion">${datos.ubicacion || 'Ubicación no disponible'}</span>
        <p><strong>Película:</strong> ${datos.titulo}</p>
        <p><strong>Fecha:</strong> ${fechaFuncion}</p>
        <p><strong>Hora:</strong> ${horaFuncion}</p>
        <p><strong>Sala:</strong> ${datos.sala}</p>
        <p><strong>Butacas:</strong> ${asientosStr}</p>
        <p><strong>Fecha de compra:</strong> ${datos.fechaCompra || new Date().toLocaleString()}</p>
      </div>
    </div>

    <!-- Bloque 3: Detalle de la compra -->
    <div class="bloque bloques">
      <h3>Detalle de la compra</h3>
      <p>${datos.cantidad} · ${datos.formato} · BS ${precioPorEntrada} c/u</p>
      <p><strong>Total:</strong> ${datos.total}</p>
      <p><strong>Método de pago:</strong> ${datos.metodoPago === 'tarjeta' ? 'Tarjeta de crédito/débito' : 'QR Code'}</p>
    </div>

    <!-- Bloque 4: Pasos para recoger -->
    <div class="bloque bloques">
      <h3>Pasos para recoger tus entradas</h3>
      <ol>
        <li>Presenta tu código de retiro en la boletería.</li>
        <li>Muestra tu documento de identidad.</li>
        <li>Recibe tus entradas y disfruta de la función.</li>
        <li>Llega con 15 minutos de anticipación.</li>
      </ol>
    </div>

    <!-- Bloque 5: Botón de aceptar -->
    <div class="bloque bloques">
      <button class="btn-aceptar" onclick="window.location.href='index.html'">Aceptar comprobante</button>
      <br>
      <span class="descarga-comprobande">descargar comprobante</span>
    </div>
  `;

  const btnAceptar = document.querySelector('.btn-aceptar');
  if (btnAceptar) {
    btnAceptar.addEventListener('click', async (e) => {
      e.preventDefault();
      
      // Guardar la compra antes de redirigir
      await guardarCompra();
      
      // Redirigir al inicio
      window.location.href = 'index.html';
    });
  }

});

// Función para generar código de retiro aleatorio
function generarCodigoRetiro() {
  const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let codigo = '';
  for (let i = 0; i < 8; i++) {
    codigo += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
  }
  return codigo;
}

