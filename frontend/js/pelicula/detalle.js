import { cartelera, proximamente } from "./data.js";

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const peliculaId = parseInt(params.get('id'));

  const todasLasPeliculas = [...cartelera, ...proximamente];
  const pelicula = todasLasPeliculas.find(p => p.id === peliculaId);

  // Seleccionar las dos columnas
  const infoContainer = document.querySelector('.columna-info');
  const horariosContainer = document.querySelector('.columna-horarios');

  if (!infoContainer || !horariosContainer) {
    console.error('No se encontraron las columnas');
    return;
  }

  if (!pelicula) {
    infoContainer.innerHTML = '<p>Película no encontrada</p>';
    horariosContainer.innerHTML = '';
    return;
  }

  // --- GENERAR HTML PARA COLUMNA INFO ---
  const formatosDisponibles = pelicula.funciones
    ? [...new Set(pelicula.funciones.flatMap(dia =>
        dia.horarios.flatMap(horario =>
          horario.formatos.map(f => f.tipo)
        )
      ))]
    : (pelicula.formatos || []);

  const actores = Array.isArray(pelicula.actores) ? pelicula.actores : [pelicula.actores];
  const directores = Array.isArray(pelicula.director) ? pelicula.director : [pelicula.director];

  infoContainer.innerHTML = `
    <h1 class="detalle-titulo">${pelicula.titulo}</h1>
    <div class="contenedor-imagen-poster">
      <img src="${pelicula.imagen}" alt="${pelicula.titulo}" />
      <div class="contenedor-span">
        <span class="pelicula-duracion">${pelicula.duracion}</span>
        <span class="clasificacion">${pelicula.clasificacion}</span>
      </div>
      <button class="boton-link" onclick="window.open('${pelicula.link_trailer}', '_blank')">
        <svg ...>...</svg>
      </button>
    </div>

    <details class="accordion">
      <summary>VER-RESTRICCIONES ▼</summary>
      <div class="contenido">
        <p>${pelicula.restricciones || 'Sin restricciones'}</p>
      </div>
    </details>

    <div class="sinopsis-desktop">
      <h2>Sinopsis</h2>
      <div class="contenedor-genero">
        ${pelicula.genero.map(g => `<div class="genero">${g}</div>`).join('')}
      </div>
      <p>${pelicula.descripcion}</p>

      <div class="formato">
        <h3>Formato disponible</h3>
        <p>${formatosDisponibles.join(' · ')}</p>
      </div>
      <div class="duracion">
        <h3>duración</h3>
        <p>${pelicula.duracion}</p>
      </div>
      <div class="estreno">
        <h3>Fecha de Estreno</h3>
        <p>${pelicula.fecha_estreno}</p>
      </div>
      <div class="distribuidor">
        <h3>Distribuidor</h3>
        <p>${pelicula.distribuidor}</p>
      </div>
      <div class="actor-director">
        <h3>Actores y directores</h3>
        <div class="grupo-lista">
          <h4>Actores</h4>
          ${actores.map(a => `<p>${a}</p>`).join('')}
        </div>
        <div class="grupo-lista">
          <h4>Directores</h4>
          ${directores.map(d => `<p>${d}</p>`).join('')}
        </div>
      </div>
    </div>
  `;

  // --- GENERAR HTML PARA COLUMNA HORARIOS ---
  if (pelicula.funciones && pelicula.funciones.length > 0) {
    // Generar lista de días únicos
    const dias = pelicula.funciones.map(f => f.dia);

    // Construir HTML de los días (botones/pestañas)
    let diasHTML = dias.map(dia => {
      const fecha = new Date(dia + 'T00:00:00');
      const diaSemana = fecha.toLocaleDateString('es-ES', { weekday: 'short' });
      const diaNum = fecha.getDate();
      const mes = fecha.toLocaleDateString('es-ES', { month: 'short' }).toUpperCase();
      return `
        <div class="dia-fecha" data-dia="${dia}">
          <p>${diaSemana}</p>
          <p>${diaNum}/${mes}</p>
        </div>
      `;
    }).join('');

    // Generar horarios (por ahora mostramos todos los horarios del primer día)
    // En una implementación más avanzada, podrías filtrar por día seleccionado.
    const primerDia = pelicula.funciones[0];
    let horariosHTML = '';
    if (primerDia) {
      primerDia.horarios.forEach(horario => {
        const formatosStr = horario.formatos.map(f => `${f.tipo} - ${f.idioma}`).join(' · ');
        horariosHTML += `
          <div class="formato-asiento-horario">
            <p>${formatosStr}</p>
            <section class="lista-horarios">
              <div class="asiento-hora" onclick="alert('Seleccionaste ${horario.hora}')">
                <svg ...>...</svg>
                <p>${horario.hora}hs</p>
              </div>
            </section>
          </div>
        `;
      });
    }

    horariosContainer.innerHTML = `
      <div class="horarios-desktop">
        <h2>Horarios</h2>
        <div class="lista-dias">
          ${diasHTML}
        </div>

        <div class="disponibilidades-asientos">
          <h2>Disponibilidad de Asientos</h2>
          <div class="lista-asientos">
            <!-- Mantén los iconos estáticos o généralos dinámicamente -->
            <div class="contenedor-asiento">
              <svg ...>...</svg>
              <p>Alta</p>
            </div>
            <div class="contenedor-asiento">
              <svg ...>...</svg>
              <p>Media</p>
            </div>
            <div class="contenedor-asiento">
              <svg ...>...</svg>
              <p>Baja</p>
            </div>
            <div class="contenedor-asiento">
              <svg ...>...</svg>
              <p>Lleno</p>
            </div>
          </div>
        </div>

        <div class="contenedor-lugar-horario">
          <h3>Cine Principal</h3>
          <h2>Horarios en <span style="color: #ff9000">${pelicula.cine || 'CineHub+'}</span></h2>
          <p>${pelicula.ubicacion || 'Dirección no disponible'}</p>
          ${horariosHTML}
        </div>
      </div>
    `;
  } else {
    // Película en "Próximamente" (sin funciones)
    horariosContainer.innerHTML = `
      <div class="horarios-desktop">
        <h2>Próximamente en cines</h2>
        <p>Estreno: ${pelicula.fecha_estreno}</p>
        <p>No hay horarios disponibles aún.</p>
      </div>
    `;
  }
});