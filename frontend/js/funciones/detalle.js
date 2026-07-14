document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const peliculaId = params.get('id');

  if (!peliculaId) {
    document.querySelector('.columna-info').innerHTML = '<p>ID de película no proporcionado</p>';
    return;
  }

  try {
    const response = await fetch(`http://localhost:3001/api/peliculas/${peliculaId}`);
    if (!response.ok) throw new Error('Película no encontrada');
    const pelicula = await response.json();

    // --- Generar columna info ---
    const infoContainer = document.querySelector('.columna-info');

    //  DETECTAR FORMATOS PARA LA INFO
    let formatosDisponibles = [];
    if (pelicula.funciones) {
      const todosFormatos = pelicula.funciones.flatMap(dia => {
        return dia.horarios.flatMap(horario => {
          // Si tiene formatos (array)
          if (horario.formatos && Array.isArray(horario.formatos)) {
            return horario.formatos.map(f => f.tipo);
          }
          // Si tiene formato (string)
          else if (horario.formato) {
            return horario.formato;
          }
          return [];
        });
      });
      formatosDisponibles = [...new Set(todosFormatos)];
    } else {
      formatosDisponibles = pelicula.formatos || [];
    }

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
          <svg xmlns="http://w3.org" viewBox="0 0 640 640">
            <path fill="#ff0033" d="M581.7 188.1C575.5 164.4 556.9 145.8 533.4 139.5C490.9 128 320.1 128 320.1 128C320.1 128 149.3 128 106.7 139.5C83.2 145.8 64.7 164.4 58.4 188.1C47 231 47 320.4 47 320.4C47 320.4 47 409.8 58.4 452.7C64.7 476.3 83.2 494.2 106.7 500.5C149.3 512 320.1 512 320.1 512C320.1 512 490.9 512 533.5 500.5C557 494.2 575.5 476.3 581.8 452.7C593.2 409.8 593.2 320.4 593.2 320.4C593.2 320.4 593.2 231 581.8 188.1zM264.2 401.6L264.2 239.2L406.9 320.4L264.2 401.6z" />
          </svg>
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

    // ========== BLOQUE HORARIOS ==========
    const horariosContainer = document.querySelector('.columna-horarios');
    if (pelicula.funciones && pelicula.funciones.length > 0) {
      // Generar días
      let diasHTML = pelicula.funciones.map(f => {
        const fecha = new Date(f.dia + 'T00:00:00');
        const diaSemana = fecha.toLocaleDateString('es-ES', { weekday: 'short' }).toUpperCase();
        const diaNum = fecha.getDate();
        const mes = fecha.toLocaleDateString('es-ES', { month: 'short' }).toUpperCase();
        return `<div class="dia-fecha" data-dia="${f.dia}"><p>${diaSemana}</p><p>${diaNum}/${mes}</p></div>`;
      }).join('');

      //  NUEVO: Agrupar horarios por formato
      let horariosAgrupados = {};

      pelicula.funciones.forEach(dia => {
        dia.horarios.forEach(horario => {
          // Obtener el nombre del formato
          let formatoNombre = '';
          if (horario.formatos && Array.isArray(horario.formatos)) {
            formatoNombre = horario.formatos.map(f => `${f.tipo} - ${f.idioma}`).join(' · ');
          } else if (horario.formato) {
            formatoNombre = horario.formato;
          }

          if (!formatoNombre) return;

          //  IMPORTANTE: Asegurar que funcionId sea un número
          let funcionId;
          if (horario.id) {
            funcionId = horario.id;
          } else {
            // Generar un ID numérico basado en el día y hora
            const diaNum = parseInt(dia.dia.replace(/-/g, ''));
            const horaNum = parseInt(horario.hora.replace(/:/g, ''));
            funcionId = diaNum + horaNum;
          }

          // Si no existe el grupo para este formato, crearlo
          if (!horariosAgrupados[formatoNombre]) {
            horariosAgrupados[formatoNombre] = [];
          }

          // Agregar el horario al grupo correspondiente
          horariosAgrupados[formatoNombre].push({
            hora: horario.hora,
            precio: horario.precio || 0,
            formato: horario.formato || horario.formatos?.[0]?.tipo || '',
            funcionId: funcionId //  Ahora es un número
          });
        });
      });

      //  Generar HTML agrupado
      let horariosHTML = '';
      for (const [formatoNombre, horarios] of Object.entries(horariosAgrupados)) {
        // Ordenar horarios por hora
        horarios.sort((a, b) => a.hora.localeCompare(b.hora));

        // Generar HTML para cada hora dentro del grupo
        const horasHTML = horarios.map(h => `
      <div class="asiento-hora" 
           data-hora="${h.hora}" 
           data-formato="${h.formato}" 
           data-precio="${h.precio}"
           data-funcion-id="${h.funcionId}" 
           data-pelicula-id="${pelicula.id}">
        <svg class="MuiSvgIcon-root MuiSvgIcon-fontSizeMedium mui-13pnvmn" focusable="false" aria-hidden="true"
                  viewBox="0 0 24 24" width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M4.08443 6.13605L7.45847 15.9402C7.58758 16.255 7.94118 16.4187 8.26759 16.3076C8.60682 16.1922 8.78822 15.8236 8.67276 15.4844L7.00024 10.6687L6.99995 10.6679C6.63017 9.59686 7.42571 8.48056 8.55875 8.48056H9.34171C9.54211 8.48056 9.65597 8.25124 9.53484 8.0916L6.91735 4.64199C6.61047 4.23755 6.13203 4 5.62434 4C4.51662 4 3.73435 5.08511 4.08443 6.13605Z"
                    fill="#629B87"></path>
                  <path
                    d="M10.4242 18.7879C10.4242 18.654 10.5328 18.5455 10.6667 18.5455H19.7576C19.8915 18.5455 20 18.654 20 18.7879V19.3939C20 19.7287 19.7287 20 19.3939 20H11.0303C10.6956 20 10.4242 19.7287 10.4242 19.3939V18.7879Z"
                    fill="#629B87"></path>
                  <path
                    d="M8.4283 9.44504C8.0113 9.4476 7.7214 9.86075 7.86085 10.2538L7.88999 10.3359L10.2235 17.1657C10.3073 17.4109 10.5378 17.5758 10.797 17.5758H19.3882C19.3901 17.5758 19.392 17.5758 19.3939 17.5757C19.8083 17.572 20.0975 17.1617 19.9602 16.7695L19.3939 15.1515L19.3904 15.1501L17.5942 9.80533C17.5109 9.55728 17.2777 9.39075 17.016 9.39235L8.4283 9.44504Z"
                    fill="#629B87"></path>
                </svg>
        <p>${h.hora}hs</p>
      </div>
    `).join('');

        // Crear un bloque por cada formato con todas sus horas
        horariosHTML += `
      <div class="formato-asiento-horario">
        <p class="formato-titulo">${formatoNombre}</p>
        <section class="lista-horarios">
          ${horasHTML}
        </section>
      </div>
    `;
      }

      // Renderizar todo
      horariosContainer.innerHTML = `
    <div class="horarios-desktop">
      <h2>Horarios</h2>
      <div class="lista-dias">${diasHTML}</div>
      <div class="disponibilidades-asientos">
        <h2>Disponibilidad de Asientos</h2>
        <div class="lista-asientos">
          <div class="contenedor-asiento">
          <svg class="MuiSvgIcon-root MuiSvgIcon-fontSizeMedium mui-13pnvmn" focusable="false" aria-hidden="true"
                  viewBox="0 0 24 24" width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M4.08443 6.13605L7.45847 15.9402C7.58758 16.255 7.94118 16.4187 8.26759 16.3076C8.60682 16.1922 8.78822 15.8236 8.67276 15.4844L7.00024 10.6687L6.99995 10.6679C6.63017 9.59686 7.42571 8.48056 8.55875 8.48056H9.34171C9.54211 8.48056 9.65597 8.25124 9.53484 8.0916L6.91735 4.64199C6.61047 4.23755 6.13203 4 5.62434 4C4.51662 4 3.73435 5.08511 4.08443 6.13605Z"
                    fill="#629B87"></path>
                  <path
                    d="M10.4242 18.7879C10.4242 18.654 10.5328 18.5455 10.6667 18.5455H19.7576C19.8915 18.5455 20 18.654 20 18.7879V19.3939C20 19.7287 19.7287 20 19.3939 20H11.0303C10.6956 20 10.4242 19.7287 10.4242 19.3939V18.7879Z"
                    fill="#629B87"></path>
                  <path
                    d="M8.4283 9.44504C8.0113 9.4476 7.7214 9.86075 7.86085 10.2538L7.88999 10.3359L10.2235 17.1657C10.3073 17.4109 10.5378 17.5758 10.797 17.5758H19.3882C19.3901 17.5758 19.392 17.5758 19.3939 17.5757C19.8083 17.572 20.0975 17.1617 19.9602 16.7695L19.3939 15.1515L19.3904 15.1501L17.5942 9.80533C17.5109 9.55728 17.2777 9.39075 17.016 9.39235L8.4283 9.44504Z"
                    fill="#629B87"></path>
                </svg>
            <p>Alta</p>
          </div>
          <div class="contenedor-asiento">
          <svg class="MuiSvgIcon-root MuiSvgIcon-fontSizeMedium mui-13pnvmn" focusable="false" aria-hidden="true"
                  viewBox="0 0 24 24" width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M4.08443 6.13605L7.45847 15.9402C7.58758 16.255 7.94118 16.4187 8.26759 16.3076C8.60682 16.1922 8.78822 15.8236 8.67276 15.4844L7.00024 10.6687L6.99995 10.6679C6.63017 9.59686 7.42571 8.48056 8.55875 8.48056H9.34171C9.54211 8.48056 9.65597 8.25124 9.53484 8.0916L6.91735 4.64199C6.61047 4.23755 6.13203 4 5.62434 4C4.51662 4 3.73435 5.08511 4.08443 6.13605Z"
                    fill="#E3964A"></path>
                  <path
                    d="M10.4242 18.7879C10.4242 18.654 10.5328 18.5455 10.6667 18.5455H19.7576C19.8915 18.5455 20 18.654 20 18.7879V19.3939C20 19.7287 19.7287 20 19.3939 20H11.0303C10.6956 20 10.4242 19.7287 10.4242 19.3939V18.7879Z"
                    fill="#E3964A"></path>
                  <path
                    d="M8.4283 9.44504C8.0113 9.4476 7.7214 9.86075 7.86085 10.2538L7.88999 10.3359L10.2235 17.1657C10.3073 17.4109 10.5378 17.5758 10.797 17.5758H19.3882C19.3901 17.5758 19.392 17.5758 19.3939 17.5757C19.8083 17.572 20.0975 17.1617 19.9602 16.7695L19.3939 15.1515L19.3904 15.1501L17.5942 9.80533C17.5109 9.55728 17.2777 9.39075 17.016 9.39235L8.4283 9.44504Z"
                    fill="#E3964A"></path>
                </svg>
            <p>Media</p>
          </div>
          <div class="contenedor-asiento">
          <svg class="MuiSvgIcon-root MuiSvgIcon-fontSizeMedium mui-13pnvmn" focusable="false" aria-hidden="true"
                  viewBox="0 0 24 24" width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M4.08443 6.13605L7.45847 15.9402C7.58758 16.255 7.94118 16.4187 8.26759 16.3076C8.60682 16.1922 8.78822 15.8236 8.67276 15.4844L7.00024 10.6687L6.99995 10.6679C6.63017 9.59686 7.42571 8.48056 8.55875 8.48056H9.34171C9.54211 8.48056 9.65597 8.25124 9.53484 8.0916L6.91735 4.64199C6.61047 4.23755 6.13203 4 5.62434 4C4.51662 4 3.73435 5.08511 4.08443 6.13605Z"
                    fill="#EAA7B2"></path>
                  <path
                    d="M10.4242 18.7879C10.4242 18.654 10.5328 18.5455 10.6667 18.5455H19.7576C19.8915 18.5455 20 18.654 20 18.7879V19.3939C20 19.7287 19.7287 20 19.3939 20H11.0303C10.6956 20 10.4242 19.7287 10.4242 19.3939V18.7879Z"
                    fill="#EAA7B2"></path>
                  <path
                    d="M8.4283 9.44504C8.0113 9.4476 7.7214 9.86075 7.86085 10.2538L7.88999 10.3359L10.2235 17.1657C10.3073 17.4109 10.5378 17.5758 10.797 17.5758H19.3882C19.3901 17.5758 19.392 17.5758 19.3939 17.5757C19.8083 17.572 20.0975 17.1617 19.9602 16.7695L19.3939 15.1515L19.3904 15.1501L17.5942 9.80533C17.5109 9.55728 17.2777 9.39075 17.016 9.39235L8.4283 9.44504Z"
                    fill="#EAA7B2"></path>
                </svg>
            <p>Baja</p>
          </div>
          <div class="contenedor-asiento">
          <svg class="MuiSvgIcon-root MuiSvgIcon-fontSizeMedium mui-13pnvmn" focusable="false" aria-hidden="true"
                  viewBox="0 0 24 24" width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M4.08443 6.13605L7.45847 15.9402C7.58758 16.255 7.94118 16.4187 8.26759 16.3076C8.60682 16.1922 8.78822 15.8236 8.67276 15.4844L7.00024 10.6687L6.99995 10.6679C6.63017 9.59686 7.42571 8.48056 8.55875 8.48056H9.34171C9.54211 8.48056 9.65597 8.25124 9.53484 8.0916L6.91735 4.64199C6.61047 4.23755 6.13203 4 5.62434 4C4.51662 4 3.73435 5.08511 4.08443 6.13605Z"
                    fill="#5C5A5A"></path>
                  <path
                    d="M10.4242 18.7879C10.4242 18.654 10.5328 18.5455 10.6667 18.5455H19.7576C19.8915 18.5455 20 18.654 20 18.7879V19.3939C20 19.7287 19.7287 20 19.3939 20H11.0303C10.6956 20 10.4242 19.7287 10.4242 19.3939V18.7879Z"
                    fill="#5C5A5A"></path>
                  <path
                    d="M8.4283 9.44504C8.0113 9.4476 7.7214 9.86075 7.86085 10.2538L7.88999 10.3359L10.2235 17.1657C10.3073 17.4109 10.5378 17.5758 10.797 17.5758H19.3882C19.3901 17.5758 19.392 17.5758 19.3939 17.5757C19.8083 17.572 20.0975 17.1617 19.9602 16.7695L19.3939 15.1515L19.3904 15.1501L17.5942 9.80533C17.5109 9.55728 17.2777 9.39075 17.016 9.39235L8.4283 9.44504Z"
                    fill="#5C5A5A"></path>
                </svg>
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

      // ========== ASIGNAR EVENTOS A LOS HORARIOS ==========
      const horariosElements = horariosContainer.querySelectorAll('.asiento-hora');
      const panel = document.querySelector('.contenedor-flotante');
      const textoHora = document.getElementById('horaSeleccionada');
      const botonComprar = document.querySelector('.boton-flotante');

      if (panel && textoHora && botonComprar) {
        let horarioSeleccionado = null;

        horariosElements.forEach(horario => {
          horario.addEventListener('click', () => {
            if (horarioSeleccionado === horario) {
              horario.classList.remove('activo');
              horarioSeleccionado = null;
              panel.classList.remove('visible');
              return;
            }

            horariosElements.forEach(h => h.classList.remove('activo'));
            horario.classList.add('activo');
            horarioSeleccionado = horario;
            panel.classList.add('visible');
            textoHora.textContent = horario.dataset.hora + ' hs';
          });
        });

        // detalle.js - botonComprar
        botonComprar.addEventListener('click', () => {
          if (!horarioSeleccionado) return;

          const hora = horarioSeleccionado.dataset.hora;
          const funcionId = horarioSeleccionado.dataset.funcionId;
          const peliculaId = horarioSeleccionado.dataset.peliculaId;

          //  Validar que funcionId sea un número
          if (!funcionId || funcionId === 'sin-id' || isNaN(parseInt(funcionId))) {
            alert('!! Error: No se pudo identificar la función. Por favor, intenta de nuevo.');
            return;
          }

          window.location.href = `asientos.html?pelicula_id=${peliculaId}&funcion_id=${funcionId}&hora=${hora}`;
        });
        
      }

    } else {
      horariosContainer.innerHTML = `
    <div class="horarios-desktop">
      <h2>Próximamente en cines</h2>
      <p>Estreno: ${pelicula.fecha_estreno || 'Fecha no disponible'}</p>
      <p>No hay horarios disponibles aún.</p>
    </div>
  `;
    }

  } catch (error) {
    console.error('Error al cargar detalle:', error);
    document.querySelector('.columna-info').innerHTML = '<p>Error al cargar la película</p>';
  }
});