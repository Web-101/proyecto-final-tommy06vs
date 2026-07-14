import { initCarrusel } from './carrusel.js';

document.addEventListener('DOMContentLoaded', async () => {
  const API_URL = 'http://localhost:3001/api/peliculas';

  try {
    // 1. Obtener todas las películas (o usar /cartelera y /proximamente)
    const respuesta = await fetch(API_URL);
    if (!respuesta.ok) throw new Error('Error al cargar películas');
    const peliculas = await respuesta.json();

    // 2. Filtrar por estado
    const cartelera = peliculas.filter(p => p.estado === 'cartelera');
    const proximamente = peliculas.filter(p => p.estado === 'proximamente');

    // 3. Renderizar cartelera
    const contenedor = document.getElementById('cartelera-grid');
    if (contenedor) {
      contenedor.innerHTML = '';
      cartelera.forEach(pelicula => {

        //  CORRECCIÓN: Extraer formatos de la nueva estructura
        let formatosTexto = 'Próximamente';
        if (pelicula.funciones && pelicula.funciones.length > 0) {
          // Obtener todos los formatos únicos (strings)
          const todosFormatos = pelicula.funciones.flatMap(dia =>
            dia.horarios.flatMap(horario => {
              if (horario.formatos && Array.isArray(horario.formatos)) {
                return horario.formatos.map(f => f.tipo);
              } else if (horario.formato) {
                return horario.formato;
              }
              return [];
            })
          );
          const formatosUnicos = [...new Set(todosFormatos)];
          formatosTexto = formatosUnicos.join(' · ');
        }

        const tarjeta = `
          <article class="carta-pelicula">
            <div class="carta-imagen" onclick="window.location.href='funciones.html?id=${pelicula.id}'">
              <img src="${pelicula.imagen}" alt="${pelicula.titulo}" />
              <span class="pelicula-duracion">${pelicula.duracion}</span>
            </div>
            <div class="carta-contenido">
              <div class="titulo-clasificacion">
                <h3>${pelicula.titulo}</h3>
                <span class="clasificacion">
                  ${pelicula.clasificacion}
                  <span class="clasificacion-oculto">Apto todo público</span>
                </span>
              </div>
              <p class="formatos">${formatosTexto}</p>
            </div>
          </article>
        `;
        contenedor.innerHTML += tarjeta;
      });

      // Inicializar carrusel
      const carrusel = initCarrusel('cartelera-grid', 4000);
      window.carrusel = carrusel;
    }


    // 4. Renderizar próximamente
    const contenedor2 = document.getElementById('proximamente-grid');
    if (contenedor2) {
      contenedor2.innerHTML = '';

      proximamente.forEach(pelicula => {
        const fecha = new Date(pelicula.fecha_estreno + 'T00:00:00');
        const fechaFormateada = fecha.toLocaleDateString('es-ES', {
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        });

        // Extraer formatos si existen
        let formatosTexto = '';
        if (pelicula.funciones && pelicula.funciones.length > 0) {
          const todosFormatos = pelicula.funciones.flatMap(dia =>
            dia.horarios.map(horario => horario.formato)
          );
          const formatosUnicos = [...new Set(todosFormatos)];
          formatosTexto = formatosUnicos.join(' · ');
        }

        const tarjeta = `
          <article class="carta-pelicula">
            <div class="carta-imagen" onclick="window.location.href='funciones.html?id=${pelicula.id}'">
              <img src="${pelicula.imagen}" alt="${pelicula.titulo}" />
              <span class="pelicula-duracion">${pelicula.duracion}</span>
            </div>
            <div class="carta-contenido">
              <div class="titulo-clasificacion">
                <h3>${pelicula.titulo}</h3>
                <span class="clasificacion">
                  ${pelicula.clasificacion}
                  <span class="clasificacion-oculto">Apto todo público</span>
                </span>
              </div>
              ${formatosTexto ? `<p class="formatos">${formatosTexto}</p>` : ''}
              <p class="fecha-estreno">Estreno: ${fechaFormateada}</p>
            </div>
          </article>
        `;
        contenedor2.innerHTML += tarjeta;
      });
    }
  } catch (error) {
    console.error('Error:', error);
    document.getElementById('cartelera-grid').innerHTML = '<p>Error al cargar la cartelera</p>';
    if (contenedor) {
      contenedor.innerHTML = '<p>Error al cargar la cartelera</p>';
    }
  }
});
