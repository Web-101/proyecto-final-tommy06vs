import { seleccionarAsiento, setPrecio, asientosSeleccionados } from './seleccion-asientos.js';


let salaData = null;
let asientosOcupados = [];
let precioPorAsiento = 0;

// asientos.js - Agregar esta función después de renderizar la sala

function seleccionarHorarioAutomatico(hora) {
  if (!hora) return;

  // Buscar todos los horarios
  const horarios = document.querySelectorAll('.asiento-hora');
  let horarioEncontrado = null;

  // Buscar por hora (exacta o parcial)
  horarios.forEach(horario => {
    const horaData = horario.dataset.hora;
    if (horaData === hora || horaData.includes(hora)) {
      horarioEncontrado = horario;
    }
  });

  // Si no se encuentra por hora exacta, buscar por coincidencia parcial
  if (!horarioEncontrado) {
    const horaSinCeros = hora.replace(/^0/, ''); // "07:10" → "7:10"
    horarios.forEach(horario => {
      const horaData = horario.dataset.hora;
      if (horaData === horaSinCeros || horaData.includes(horaSinCeros)) {
        horarioEncontrado = horario;
      }
    });
  }

  if (horarioEncontrado) {
    // Simular un click en el horario
    horarioEncontrado.click();
    console.log('Horario seleccionado automáticamente:', hora);

    // Mostrar el panel flotante
    const panel = document.querySelector('.contenedor-flotante');
    const textoHora = document.getElementById('horaSeleccionada');
    if (panel && textoHora) {
      panel.classList.add('visible');
      textoHora.textContent = hora + ' hs';
    }
  } else {
    console.warn('!!No se encontró el horario:', hora);
  }
}


async function cargarSala() {
  const params = new URLSearchParams(window.location.search);
  const peliculaId = params.get('pelicula_id');
  let funcionId = params.get('funcion_id');
  const hora = params.get('hora');

  console.log('=== DATOS RECIBIDOS EN asientos.html ===');
  console.log('peliculaId:', peliculaId);
  console.log('funcionId:', funcionId);
  console.log('hora:', hora);

  if (!peliculaId) {
    document.getElementById('mapa-asientos').innerHTML = `
      <p style="color: red;">Error: Falta el ID de la película</p>
    `;
    return;
  }

  try {
    // 1. Obtener película
    console.log('🔍 Buscando película...');
    const resPeli = await fetch(`http://localhost:3001/api/peliculas/${peliculaId}`);
    if (!resPeli.ok) throw new Error('Película no encontrada');
    const pelicula = await resPeli.json();
    console.log('!!Película encontrada:', pelicula.titulo);
    console.log('!!Datos completos de la película:', pelicula);

    // 2. Encontrar la función (por ID o por hora)
    console.log('!!Buscando función...');
    let funcion = null;
    let diaEncontrado = null;

    for (const dia of pelicula.funciones) {
      console.log('!!Día:', dia.dia);
      console.log('  Horarios:', dia.horarios);

      // Buscar por ID primero
      if (funcionId) {
        const encontrado = dia.horarios.find(h =>
          h.id == funcionId ||
          `${dia.dia.replace(/-/g, '')}_${h.hora.replace(/:/g, '')}` == funcionId
        );
        if (encontrado) {
          funcion = encontrado;
          diaEncontrado = dia;
          console.log('!!Función encontrada por ID:', funcion);
          break;
        }
      }

      // Si no se encontró por ID, buscar por hora
      if (!funcion && hora) {
        const encontrado = dia.horarios.find(h => h.hora === hora);
        if (encontrado) {
          funcion = encontrado;
          diaEncontrado = dia;
          console.log('!!Función encontrada por hora:', funcion);
          break;
        }
      }
    }

    if (!funcion) {
      console.error('!!Función no encontrada');
      throw new Error('Función no encontrada');
    }

    console.log('!!Función encontrada:', funcion);
    console.log('!!Día encontrado:', diaEncontrado);

    // GUARDAR Y PASAR EL PRECIO
    precioPorAsiento = funcion.precio || 40;
    console.log('!!Precio del asiento:', precioPorAsiento);
    setPrecio(precioPorAsiento); // ← IMPORTANTE: Llamar a setPrecio

    // 3. Determinar sala_id
    let salaId = funcion.sala_id || 1;
    console.log('Sala ID:', salaId);

    // 4. Obtener sala
    console.log('Buscando sala...');
    const resSala = await fetch(`http://localhost:3001/api/salas/${salaId}`);
    if (!resSala.ok) throw new Error('Sala no encontrada');
    salaData = await resSala.json();
    console.log('Sala encontrada:', salaData);

    // 5. Obtener asientos ocupados
    try {
      const funcionIdBusqueda = funcionId || `${diaEncontrado.dia.replace(/-/g, '')}_${funcion.hora.replace(/:/g, '')}`;
      console.log('Buscando asientos ocupados para función:', funcionIdBusqueda);
      const resOcupados = await fetch(`http://localhost:3001/api/funciones/${funcionIdBusqueda}/ocupados`);
      if (resOcupados.ok) {
        asientosOcupados = await resOcupados.json();
        console.log('Asientos ocupados:', asientosOcupados);
      } else {
        asientosOcupados = [];
        console.log('No hay asientos ocupados');
      }
    } catch (e) {
      asientosOcupados = [];
      console.log('Error al obtener asientos ocupados:', e);
    }


    // Obtener asientos ocupados usando el nuevo endpoint
    try {
      const funcionIdBusqueda = funcionId || `${diaEncontrado.dia.replace(/-/g, '')}_${funcion.hora.replace(/:/g, '')}`;
      const resOcupados = await fetch(`http://localhost:3001/api/ocupacion/${funcionIdBusqueda}`);

      if (resOcupados.ok) {
        const data = await resOcupados.json();
        asientosOcupados = data.asientos_ocupados || [];
      } else {
        asientosOcupados = [];
      }
    } catch (e) {
      asientosOcupados = [];
    }


    // 6. Renderizar sala
    console.log('Renderizando sala...');
    crearSala(salaData.matriz, asientosOcupados);

    // 7. Actualizar información de la película en la interfaz
    console.log('Actualizando información de la película...');
    actualizarInfoPelicula(pelicula, funcion, diaEncontrado);

    // SELECCIONAR EL HORARIO AUTOMÁTICAMENTE
    if (hora) {
      // Esperar un momento para que el DOM se actualice
      setTimeout(() => {
        seleccionarHorarioAutomatico(hora);
      }, 300);
    }

  } catch (error) {
    console.error('Error al cargar sala:', error);
    document.getElementById('mapa-asientos').innerHTML = `
      <p style="color: red;">Error al cargar la sala: ${error.message}</p>
    `;
  }
}



function actualizarInfoPelicula(pelicula, funcion, diaEncontrado) {
  console.log('📝 Actualizando datos en el HTML...');
  console.log('Película:', pelicula);
  console.log('Función:', funcion);
  console.log('Día:', diaEncontrado);

  // 1. Imagen
  const imgPelicula = document.querySelector('.imagen-pelicula');
  if (imgPelicula) {
    imgPelicula.src = pelicula.imagen;
    console.log('Imagen actualizada');
  }

  // 2. Título
  const tituloPelicula = document.querySelector('.info-pelicula h2');
  if (tituloPelicula) {
    tituloPelicula.textContent = pelicula.titulo;
    console.log('Título actualizado:', pelicula.titulo);
  }

  // 3. Sala
  const salaElement = document.querySelector('.sala');
  if (salaElement && salaData) {
    salaElement.textContent = salaData.nombre || `Sala ${funcion.sala_id || 1}`;
    console.log('Sala actualizada:', salaElement.textContent);
  }

  // 4. Formato
  let formato = '';
  if (funcion.formatos && Array.isArray(funcion.formatos)) {
    formato = funcion.formatos.map(f => `${f.tipo} - ${f.idioma}`).join(', ');
  } else if (funcion.formato) {
    formato = funcion.formato;
  }
  console.log('Formato:', formato);

  // 5. Actualizar ubicación (span .ubicacion)
  const ubicacionSpan = document.querySelector('.ubicacion');
  if (ubicacionSpan) {
    ubicacionSpan.textContent = pelicula.ubicacion || pelicula.cine || 'Ubicación no disponible';
    console.log('Ubicación actualizada:', ubicacionSpan.textContent);
  }

  // 6. Actualizar cine
  const cineElement = document.querySelector('.cine');
  if (cineElement) {
    cineElement.innerHTML = `${pelicula.cine || 'CineHub+'} · <span class="sala">${salaData?.nombre || 'Sala 10'}</span>`;
    console.log('Cine actualizado:', cineElement.textContent);
  }

  // 7. Actualizar fecha y hora (elemento .fecha-hora)
  const fechaElement = document.querySelector('.fecha-hora');
  if (fechaElement && diaEncontrado) {
    const fecha = new Date(diaEncontrado.dia + 'T00:00:00');
    const fechaStr = fecha.toLocaleDateString('es-ES', {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    });

    // Actualizar el contenido manteniendo el span .formato
    const formatoSpan = fechaElement.querySelector('.formato');
    if (formatoSpan) {
      fechaElement.innerHTML = `
        ${fechaStr} · ${funcion.hora} hrs <span class="formato">${formato || '2D'}</span>
      `;
    } else {
      fechaElement.innerHTML = `
        ${fechaStr} · ${funcion.hora} hrs <span class="formato">${formato || '2D'}</span>
      `;
    }
    console.log('Fecha y hora actualizadas:', fechaElement.textContent);
  }

  // 8. Precio
  const montoTotal = document.getElementById('montoTotal');
  if (montoTotal) {
    montoTotal.textContent = 'BS 0.00';
    console.log('Precio inicializado');
  }

  // 9. Cargo por servicio
  const cargoServicio = document.querySelector('.cargo-servicio');
  if (cargoServicio) {
    cargoServicio.textContent = 'Total cargo por servicio: BS 0.00';
    console.log('!!Cargo por servicio inicializado');
  }

  console.log('!!Actualización completada');
}

// Iniciar
document.addEventListener('DOMContentLoaded', cargarSala);

function crearSala(matriz, ocupados) {
  const mapa = document.getElementById('mapa-asientos');
  if (!mapa) {
    console.error('!!No se encontró el elemento #mapa-asientos');
    return;
  }

  console.log('Creando sala con matriz:', matriz);
  mapa.innerHTML = '';

  matriz.forEach((fila, indiceFila) => {
    const filaHTML = document.createElement('div');
    filaHTML.classList.add('fila');

    const letra = document.createElement('span');
    letra.classList.add('letra');
    letra.textContent = String.fromCharCode(65 + indiceFila);
    filaHTML.appendChild(letra);

    fila.forEach(valor => {
      if (valor === null) {
        const espacio = document.createElement('div');
        espacio.classList.add('espacio');
        filaHTML.appendChild(espacio);
        return;
      }

      const asiento = document.createElement('div');
      asiento.classList.add('asiento');

      // Verificar si es un tipo especial (X, R, C)
      const tipoEspecial = salaData.tipos_asientos?.[valor];
      if (tipoEspecial) {
        asiento.classList.add(tipoEspecial);
        if (tipoEspecial === 'ocupado') {
          asiento.classList.add('ocupado');
        }
      } else {
        // Es un asiento normal (A3, B4, etc.)
        if (ocupados && ocupados.includes(valor)) {
          asiento.classList.add('ocupado');
        } else {
          asiento.classList.add('disponible');
          asiento.dataset.codigo = valor;
          asiento.addEventListener('click', seleccionarAsiento);
        }
      }

      filaHTML.appendChild(asiento);
    });
    mapa.appendChild(filaHTML);
  });
  console.log('Sala renderizada correctamente');
}



// ============================================================
// BOTÓN CONTINUAR - AQUÍ ES DONDE DEBE ESTAR
// ============================================================
function configurarBotonContinuar() {
  const botonContinuar = document.getElementById("btnContinuar");
  if (!botonContinuar) {
    console.warn('⚠️ Botón "btnContinuar" no encontrado');
    return;
  }

  // Remover event listeners anteriores para evitar duplicados
  botonContinuar.removeEventListener('click', handleContinuar);
  botonContinuar.addEventListener('click', handleContinuar);
}

function handleContinuar() {
  const boton = document.getElementById("btnContinuar");
  if (boton.disabled) return;

  console.log('🛒 Procesando compra...');

  // 1. Obtener datos del DOM
  const titulo = document.querySelector('.info-pelicula h2')?.textContent || 'Película';
  const formato = document.querySelector('.formato')?.textContent || '2D';
  const sala = document.querySelector('.sala')?.textContent || 'Sala 1';
  const cine = document.querySelector('.cine')?.textContent || 'CineHub+';
  const fechaHora = document.querySelector('.fecha-hora')?.textContent || '';
  const ubicacion = document.querySelector('.ubicacion')?.textContent || '';
  const imgPelicula = document.querySelector('.imagen-pelicula')?.src || '';

  // Obtener funcionId: primero del horario activo, luego de la URL
  const horarioSeleccionado = document.querySelector('.asiento-hora.activo');
  let funcionId = null;

  if (horarioSeleccionado) {
    funcionId = horarioSeleccionado.dataset.funcionId;
  } else {
    // Si no hay horario activo, obtener de la URL
    const params = new URLSearchParams(window.location.search);
    funcionId = params.get('funcion_id');

    // Si el funcionId de la URL es un ID generado (con guiones bajos), buscar el ID real
    if (funcionId && funcionId.includes('_')) {
      // Buscar en los horarios renderizados
      const horarios = document.querySelectorAll('.asiento-hora');
      for (const horario of horarios) {
        const dataFuncionId = horario.dataset.funcionId;
        // Si el data-funcion-id es un número, usarlo
        if (dataFuncionId && !isNaN(parseInt(dataFuncionId))) {
          funcionId = dataFuncionId;
          break;
        }
      }
    }
  }

  // Si aún no hay funcionId, obtener del primer horario disponible
  if (!funcionId || funcionId === 'sin-id' || funcionId === 'undefined') {
    const primerHorario = document.querySelector('.asiento-hora');
    if (primerHorario) {
      funcionId = primerHorario.dataset.funcionId;
      console.log('ℹ️ Usando primer horario disponible:', funcionId);
    }
  }

  // Validar final
  if (!funcionId || funcionId === 'sin-id' || funcionId === 'undefined' || isNaN(parseInt(funcionId))) {
    alert(' No se pudo identificar la función. Por favor, selecciona un horario.');
    return;
  }

  console.log(' funcionId final:', funcionId);

  // 2. Obtener asientos seleccionados
  const asientos = asientosSeleccionados || [];
  if (asientos.length === 0) {
    alert(' Por favor, selecciona al menos un asiento.');
    return;
  }

  const total = document.getElementById('montoTotal')?.textContent || 'BS 0.00';

  // 3. Guardar en localStorage
  localStorage.setItem('compra_titulo', titulo);
  localStorage.setItem('compra_formato', formato);
  localStorage.setItem('compra_sala', sala);
  localStorage.setItem('compra_cine', cine);
  localStorage.setItem('compra_fecha_hora', fechaHora);
  localStorage.setItem('compra_ubicacion', ubicacion);
  localStorage.setItem('compra_imagen', imgPelicula);
  localStorage.setItem('compra_asientos', JSON.stringify(asientos));
  localStorage.setItem('compra_total', total);
  localStorage.setItem('compra_cantidad', asientos.length.toString());
  localStorage.setItem('funcion_id', funcionId);

  console.log('Datos guardados en localStorage:', {
    titulo,
    formato,
    sala,
    cine,
    fechaHora,
    asientos,
    total,
    funcionId
  });

  // 4. Redirigir
  window.location.href = "compra.html";
}

// ============================================================
// INICIALIZAR
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  cargarSala();
  configurarBotonContinuar();
});

