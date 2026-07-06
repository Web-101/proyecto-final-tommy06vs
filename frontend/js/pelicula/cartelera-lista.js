import { cartelera, proximamente } from './data.js';

document.addEventListener('DOMContentLoaded', () => {

const contenedor = document.getElementById('cartelera-grid');
if (contenedor){
contenedor.innerHTML = '';
cartelera.forEach(pelicula => {
  const todosFormatos = pelicula.funciones.flatMap(dia =>
    dia.horarios.flatMap(horario =>
      horario.formatos.map(f => f.tipo)
    )
  );
  const formatosUnicos = [...new Set(todosFormatos)];
  const formatosTexto = formatosUnicos.join(' · ') || 'Próximamente';

  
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
            <span class="clasificacion-oculto">Apto todo publico</span>
          </span>
        </div>
        <p class="formatos">${formatosTexto}</p>
      </div>

    </article>
  `;
  contenedor.innerHTML += tarjeta;
});
}



const contenedor2 = document.getElementById('proximamente-grid');
if(contenedor2){
contenedor2.innerHTML = '';
proximamente.forEach(pelicula => {
  
  const tarjeta = `
    <article class="carta-pelicula">
      <div class="carta-imagen" onclick="window.location.href='funciones.html?id=${pelicula.id}'">
        <img src="${pelicula.imagen}" alt="${pelicula.titulo}" />
        <span class="pelicula-duracion">${pelicula.duracion}</span>
      </div>
      <div class="carta-contenido">
        <div class="titulo-clasificacion">
          <h3>${pelicula.titulo}</h3>
          <span class="clasificacion">${pelicula.clasificacion}
          <span class="clasificacion-oculto">Apto todo publico</span></span>
        </div>
        <p class="fecha-estreno">Estreno: ${pelicula.fecha_estreno}</p>
      </div>

    </article>
  `;
  contenedor2.innerHTML += tarjeta;
});
}
});
