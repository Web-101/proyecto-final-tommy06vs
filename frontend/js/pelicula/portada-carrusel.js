let intervaloPortada = null;
let indiceActual = 0;
let peliculasPortada = [];

async function cargarPortada() {
  try {
    // 1. Obtener películas de la API
    const respuesta = await fetch('http://localhost:3001/api/peliculas');
    if (!respuesta.ok) throw new Error('Error al cargar películas');
    const peliculas = await respuesta.json();

    // 2. Filtrar solo las que están en cartelera (con funciones)
    peliculasPortada = peliculas.filter(p => 
      p.estado === 'cartelera' && p.funciones && p.funciones.length > 0
    );

    // 3. Si no hay películas, usar datos de respaldo
    if (peliculasPortada.length === 0) {
      peliculasPortada = [
        {
          id: 1,
          titulo: "Bleach: Thousand-Year Blood War",
          clasificacion: "ATP",
          genero: ["Animada", "Acción"],
          imagen: "https://comprar2.cinecenter.com.bo/billboard/app/poster/generic/1094.jpg",
          descripcion: "La destrucción se cierne sobre el final de La Guerra Sangrienta de los Mil Años entre los Shinigami y los Quincy...",
          link_trailer: "https://www.youtube.com/watch?v=BATSbdsVUBM&t=3s"
        }
      ];
    }

    // 4. Mostrar la primera película
    mostrarPelicula(0);

    // 5. Iniciar el carrusel automático
    iniciarCarrusel();

  } catch (error) {
    console.error('Error al cargar portada:', error);
    // Mostrar película de respaldo si hay error
    mostrarPeliculaRespaldo();
  }
}

function mostrarPelicula(index) {
  const contenedor = document.getElementById('carrusel-portada');
  if (!contenedor) return;

  const pelicula = peliculasPortada[index];
  if (!pelicula) return;

  // Generar HTML de la portada
  contenedor.innerHTML = `
    <img
      class="imagen-pelicula"
      src="${pelicula.imagen}"
      alt="Portada de la película ${pelicula.titulo}"
    />

    <div class="contenedor-sinopsis">
      <h1>${pelicula.titulo}</h1>

      <div class="contenedor-categoria">
        <span class="badge">${pelicula.clasificacion || 'ATP'}</span>
        ${pelicula.genero && Array.isArray(pelicula.genero) 
          ? pelicula.genero.slice(0, 2).map(g => `<span class="badge">${g}</span>`).join('')
          : '<span class="badge">Animada</span>'
        }
      </div>

      <p class="sinopsis-texto">
        ${pelicula.descripcion || 'Sin descripción disponible'}
      </p>

      <a class="btn-trailer" onclick="window.open('${pelicula.link_trailer || '#'}', '_blank')">
        Ver Trailer
      </a>
    </div>
  `;

}

function mostrarPeliculaRespaldo() {
  const contenedor = document.getElementById('carrusel-portada');
  if (!contenedor) return;

  contenedor.innerHTML = `
    <img
      class="imagen-pelicula"
      src="https://comprar2.cinecenter.com.bo/billboard/app/poster/generic/1094.jpg"
      alt="Portada de la película"
    />
    <div class="contenedor-sinopsis">
      <h1>Bleach: Thousand-Year Blood War</h1>
      <div class="contenedor-categoria">
        <span class="badge">ATP</span>
        <span class="badge">Animada</span>
      </div>
      <p class="sinopsis-texto">
        La destrucción se cierne sobre el final de La Guerra Sangrienta de los Mil Años...
      </p>
      <a class="btn-trailer" onclick="window.open('https://www.youtube.com/watch?v=BATSbdsVUBM&t=3s', '_blank')">
        Ver Trailer
      </a>
    </div>
  `;
}

function iniciarCarrusel() {
  // Detener intervalo anterior si existe
  detenerCarrusel();

  // Iniciar nuevo intervalo (5 segundos)
  intervaloPortada = setInterval(() => {
    if (peliculasPortada.length === 0) return;
    
    indiceActual = (indiceActual + 1) % peliculasPortada.length;
    mostrarPelicula(indiceActual);
  }, 5000);
}

function detenerCarrusel() {
  if (intervaloPortada) {
    clearInterval(intervaloPortada);
    intervaloPortada = null;
  }
}


// ========== INICIALIZAR ==========
document.addEventListener('DOMContentLoaded', () => {
  cargarPortada().then(() => {
    //crearIndicadores();
    //configurarPausa();
  });
});

// ========== KEYFRAMES PARA ANIMACIÓN ==========
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeIn {
    0% { opacity: 0.7; transform: scale(0.98); }
    100% { opacity: 1; transform: scale(1); }
  }

  .indicadores-carrusel {
    display: flex;
    justify-content: center;
    gap: 12px;
    margin-top: 15px;
    position: absolute;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 10;
  }

  .punto-indicador {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.3);
    cursor: pointer;
    transition: all 0.3s ease;
    border: 2px solid transparent;
  }

  .punto-indicador:hover {
    transform: scale(1.2);
    background: rgba(255, 255, 255, 0.5);
  }

  .punto-indicador.activo {
    background: #ff9000;
    border-color: #ff9000;
    transform: scale(1.1);
    box-shadow: 0 0 15px rgba(255, 144, 0, 0.5);
  }

  .contenedor-portada {
    position: relative;
    cursor: pointer;
  }
`;
document.head.appendChild(style);