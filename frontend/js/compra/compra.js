
document.addEventListener('DOMContentLoaded', () => {
    // 1. Recuperar datos del localStorage
    const titulo = localStorage.getItem('compra_titulo') || 'Película no disponible';
    const formato = localStorage.getItem('compra_formato') || '2D';
    const sala = localStorage.getItem('compra_sala') || 'Sala 1';
    const cine = localStorage.getItem('compra_cine') || 'CineHub+';
    const fechaHora = localStorage.getItem('compra_fecha_hora') || 'Fecha no disponible';
    const ubicacion = localStorage.getItem('compra_ubicacion') || '';
    const asientos = JSON.parse(localStorage.getItem('compra_asientos') || '[]');
    const total = localStorage.getItem('compra_total') || 'BS 0.00';
    const cantidad = localStorage.getItem('compra_cantidad') || '0';

    console.log('Datos recuperados de localStorage:');
    console.log('Título:', titulo);
    console.log('Formato:', formato);
    console.log('Sala:', sala);
    console.log('Cine:', cine);
    console.log('Fecha/Hora:', fechaHora);
    console.log('Asientos:', asientos);
    console.log('Total:', total);

    // 2. Actualizar la información de la película
    const imgPelicula = document.querySelector('.pelicula img');
    if (imgPelicula) {
        const imgUrl = localStorage.getItem('compra_imagen');
        if (imgUrl) imgPelicula.src = imgUrl;
    }

    const tituloElement = document.querySelector('.titulo-pelicula');
    if (tituloElement) {
        tituloElement.textContent = titulo;
    }

    const formatoElement = document.querySelector('.formato');
    if (formatoElement) {
        formatoElement.textContent = formato;
    }

    // 3. Actualizar información del cine
    const cineElement = document.querySelector('.detalle-texto');
    if (cineElement) {
        cineElement.textContent = cine;
    }

    const salaElement = document.querySelector('.sub-detalle:first-of-type');
    if (salaElement) {
        salaElement.textContent = sala;
    }

    const fechaElement = document.querySelector('.sub-detalle:last-of-type');
    if (fechaElement) {
        fechaElement.textContent = fechaHora;
    }

    // 4. Actualizar asientos
    const asientosContainer = document.getElementById('lista-asientos');
    if (asientosContainer) {
        asientosContainer.innerHTML = '';
        if (asientos.length > 0) {
            asientos.forEach(codigo => {
                const chip = document.createElement('span');
                chip.className = 'chip';
                chip.textContent = codigo;
                asientosContainer.appendChild(chip);
            });
        } else {
            asientosContainer.innerHTML = '<span class="chip">No seleccionados</span>';
        }
    }

    // 5. Actualizar total
    const totalElement = document.querySelector('.bloque strong');
    if (totalElement) {
        totalElement.textContent = total;
    }

    // 6. Actualizar monto en el botón
    const montoTotal = document.getElementById('montoTotal');
    if (montoTotal) {
        montoTotal.textContent = total;
    }

    // 7. Actualizar cantidad de entradas
    const entradasElement = document.querySelector('.detalle-texto');
    if (entradasElement) {
        // Buscar el elemento que contiene la cantidad
        const entradasContainer = entradasElement.closest('.bloque');
        if (entradasContainer) {
            const detalleTexto = entradasContainer.querySelector('.detalle-texto');
            if (detalleTexto) {
                const precioPorAsiento = parseFloat(total.replace('BS', '').trim()) / asientos.length || 0;
                detalleTexto.textContent = `${asientos.length} · ${formato}`;
            }
        }
    }

});


// ============================================================
//  INTERACCIÓN ENTRE TARJETA Y QR CODE
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  // 1. Obtener elementos
  const btnTarjeta = document.getElementById('btnTarjeta');
  const btnQr = document.getElementById('btnQr');
  const seccionPagoTarjeta = document.getElementById('seccion-pago-tarjeta');
  const campoTelefono = document.querySelector('.campo-telefono');
  
  // 2. Función para cambiar el método de pago
  function cambiarMetodoPago(metodo) {
    // Actualizar botones
    if (btnTarjeta) {
      btnTarjeta.classList.toggle('activo', metodo === 'tarjeta');
    }
    if (btnQr) {
      btnQr.classList.toggle('activo', metodo === 'qr');
    }

    // Mostrar/ocultar sección de pago con tarjeta
    if (seccionPagoTarjeta) {
      if (metodo === 'tarjeta') {
        seccionPagoTarjeta.classList.remove('oculto');
        seccionPagoTarjeta.style.display = 'block';
      } else {
        seccionPagoTarjeta.classList.add('oculto');
        seccionPagoTarjeta.style.display = 'none';
      }
    }

    // Mostrar/ocultar campo de teléfono (solo para QR)
    if (campoTelefono) {
      if (metodo === 'qr') {
        campoTelefono.style.display = 'block';
        campoTelefono.required = true;
      } else {
        campoTelefono.style.display = 'none';
        campoTelefono.required = false;
      }
    }

    // Guardar método seleccionado
    localStorage.setItem('metodoPago', metodo);
  }

  // 3. Event listeners
  if (btnTarjeta) {
    btnTarjeta.addEventListener('click', () => {
      cambiarMetodoPago('tarjeta');
    });
  }

  if (btnQr) {
    btnQr.addEventListener('click', () => {
      cambiarMetodoPago('qr');
    });
  }

  // 4. Restaurar método guardado (si existe)
  const metodoGuardado = localStorage.getItem('metodoPago') || 'tarjeta';
  cambiarMetodoPago(metodoGuardado);
  
  
});

  // ============================================================
  //  VALIDACIÓN DEL FORMULARIO ANTES DE ENVIAR
  // ============================================================
document.addEventListener('DOMContentLoaded', () => {
  const btnContinuar = document.getElementById('btnContinuar');
  if (btnContinuar) {
    btnContinuar.addEventListener('click', (e) => {
      e.preventDefault();
      
      // Validar campos según el método de pago
      const metodo = localStorage.getItem('metodoPago') || 'tarjeta';
      let camposValidos = true;
      let mensajeError = '';

      // Validar campos comunes
      const nombre = document.getElementById('nombre')?.value.trim();
      const documentoId = document.getElementById('documentoId')?.value.trim();
      const correo = document.getElementById('correo')?.value.trim();
      const carnetIdentidad = document.getElementById('CarnetIdentidad')?.value.trim();
      const nombreRazon = document.getElementById('nombreRazon')?.value.trim();
      const terminoCondicion = document.getElementById('terminoCondicion')?.checked;

      if (!nombre) {
        camposValidos = false;
        mensajeError += 'El campo "nombre" es obligatorio.\n';
      }
      if (!documentoId) {
        camposValidos = false;
        mensajeError += ' El campo "Número de Documento" es obligatorio.\n';
      }
      if (!correo) {
        camposValidos = false;
        mensajeError += ' El campo "Correo electrónico" es obligatorio.\n';
      }
      if (!carnetIdentidad) {
        camposValidos = false;
        mensajeError += ' El campo "NIT o Carnet de Identidad" es obligatorio.\n';
      }
      if (!nombreRazon) {
        camposValidos = false;
        mensajeError += ' El campo "Nombre o Razón Social" es obligatorio.\n';
      }
      if (!terminoCondicion) {
        camposValidos = false;
        mensajeError += ' Debes aceptar los Términos y Condiciones.\n';
      }

      // Validar campos específicos según método
      if (metodo === 'qr') {
        const telefono = document.getElementById('telefono')?.value.trim();
        if (!telefono) {
          camposValidos = false;
          mensajeError += ' El campo "Nº Teléfono" es obligatorio para pago con QR.\n';
        }
      } else if (metodo === 'tarjeta') {
        const numeroTarjeta = document.getElementById('numeroTarjeta')?.value.trim();
        const fechaExpiracion = document.getElementById('fechaExpiracion')?.value.trim();
        const cvc = document.getElementById('cvc')?.value.trim();

        if (!numeroTarjeta) {
          camposValidos = false;
          mensajeError += ' El campo "Nº de tarjeta" es obligatorio.\n';
        }
        if (!fechaExpiracion) {
          camposValidos = false;
          mensajeError += ' El campo "Fecha de expiración" es obligatorio.\n';
        }
        if (!cvc) {
          camposValidos = false;
          mensajeError += ' El campo "CVC" es obligatorio.\n';
        }
      }

      if (!camposValidos) {
        alert(' Por favor, completa todos los campos obligatorios:\n\n' + mensajeError);
        return;
      }
      

      if (camposValidos) {
        //  Obtener funcionId de localStorage (guardado en asientos.js)
        const funcionId = localStorage.getItem('funcion_id') || null;
        console.log('🔍 funcionId desde localStorage:', funcionId);

        //  Guardar TODOS los datos para la confirmación
        const datosConfirmacion = {
          // Datos de la película (desde localStorage)
          titulo: localStorage.getItem('compra_titulo') || 'Película no disponible',
          formato: localStorage.getItem('compra_formato') || '2D',
          sala: localStorage.getItem('compra_sala') || 'Sala 1',
          cine: localStorage.getItem('compra_cine') || 'CineHub+',
          fechaHora: localStorage.getItem('compra_fecha_hora') || '',
          ubicacion: localStorage.getItem('compra_ubicacion') || '',
          asientos: JSON.parse(localStorage.getItem('compra_asientos') || '[]'),
          total: localStorage.getItem('compra_total') || 'BS 0.00',
          cantidad: localStorage.getItem('compra_cantidad') || '0',
          
          funcionId: funcionId, // ← Guardar funcion_id

          // Datos del usuario (del formulario)
          nombre: document.getElementById('nombre')?.value.trim() || '',
          apellido: document.getElementById('apellido')?.value.trim() || '',
          documentoId: document.getElementById('documentoId')?.value.trim() || '',
          correo: document.getElementById('correo')?.value.trim() || '',
          carnetIdentidad: document.getElementById('CarnetIdentidad')?.value.trim() || '',
          complementoCi: document.getElementById('ComplementoCi')?.value.trim() || '',
          nombreRazon: document.getElementById('nombreRazon')?.value.trim() || '',
          telefono: document.getElementById('telefono')?.value.trim() || '',
          
          // Datos de pago
          metodoPago: localStorage.getItem('metodoPago') || 'tarjeta',
          numeroTarjeta: document.getElementById('numeroTarjeta')?.value.trim() || '',
          fechaExpiracion: document.getElementById('fechaExpiracion')?.value.trim() || '',
          cvc: document.getElementById('cvc')?.value.trim() || '',
          
          // Fecha de compra
          fechaCompra: new Date().toLocaleString('es-ES', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })
        };
        
        console.log(' Datos de confirmación a guardar:', datosConfirmacion);
        
        // Guardar en localStorage para confirmacion.html
        localStorage.setItem('datosConfirmacion', JSON.stringify(datosConfirmacion));
        
        // Redirigir a confirmación
        window.location.href = "confirmacion.html";
      }
    });
  }
});