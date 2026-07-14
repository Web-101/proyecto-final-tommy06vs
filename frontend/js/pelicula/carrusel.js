export function initCarrusel(contenedorId, autoPlayInterval = 4000) {
  const contenedor = document.getElementById(contenedorId);
  if (!contenedor) {
    console.error(`Contenedor #${contenedorId} no encontrado`);
    return null;
  }

  // Buscar los botones en el HTML
  const wrapper = contenedor.closest('.carrusel-wrapper');
  const btnPrev = wrapper?.querySelector('#carrusel-prev');
  const btnNext = wrapper?.querySelector('#carrusel-next');
  const indicadoresContainer = document.getElementById('carrusel-indicadores');

  let isDragging = false;
  let startX = 0;
  let scrollLeft = 0;
  let autoPlayTimer = null;
  let isHovering = false;
  let currentIndex = 0;

  // ========== OBTENER TAMAÑO DE TARJETA ==========
  function getCardWidth() {
    const card = contenedor.querySelector('.carta-pelicula');
    return card ? card.offsetWidth + 20 : 290; // width + gap
  }

  // ========== ACTUALIZAR INDICADORES ==========
  function updateIndicators() {
    if (!indicadoresContainer) return;
    
    const cards = contenedor.querySelectorAll('.carta-pelicula');
    const totalCards = cards.length;
    const visibleCards = Math.floor(contenedor.clientWidth / getCardWidth());
    const totalIndicators = Math.ceil(totalCards / visibleCards);
    
    // Crear indicadores si no existen
    if (indicadoresContainer.children.length === 0) {
      for (let i = 0; i < totalIndicators; i++) {
        const dot = document.createElement('span');
        dot.className = 'carrusel-indicador';
        dot.dataset.index = i;
        dot.addEventListener('click', () => {
          const cardWidth = getCardWidth();
          const scrollTo = i * cardWidth * visibleCards;
          contenedor.scrollTo({ left: scrollTo, behavior: 'smooth' });
        });
        indicadoresContainer.appendChild(dot);
      }
    }
    
    // Actualizar indicador activo
    const scrollPosition = contenedor.scrollLeft;
    const cardWidth = getCardWidth();
    const currentCardIndex = Math.round(scrollPosition / cardWidth);
    const currentIndicatorIndex = Math.floor(currentCardIndex / visibleCards);
    
    const dots = indicadoresContainer.querySelectorAll('.carrusel-indicador');
    dots.forEach((dot, index) => {
      dot.classList.toggle('activo', index === currentIndicatorIndex);
    });
  }

  // ========== SOPORTE TÁCTIL ==========
  let touchStartX = 0;
  let touchScrollLeft = 0;
  let isTouching = false;

  contenedor.addEventListener('touchstart', (e) => {
    isTouching = true;
    touchStartX = e.touches[0].pageX - contenedor.offsetLeft;
    touchScrollLeft = contenedor.scrollLeft;
    stopAutoPlay();
  });

  contenedor.addEventListener('touchmove', (e) => {
    if (!isTouching) return;
    const x = e.touches[0].pageX - contenedor.offsetLeft;
    const walk = (x - touchStartX) * 1.5;
    contenedor.scrollLeft = touchScrollLeft - walk;
  });

  contenedor.addEventListener('touchend', () => {
    isTouching = false;
    updateIndicators();
    startAutoPlay();
  });

  // ========== DESPLAZAMIENTO ==========
  function scrollTo(direction) {
    const cardWidth = getCardWidth();
    const currentScroll = contenedor.scrollLeft;
    const maxScroll = contenedor.scrollWidth - contenedor.clientWidth;
    
    if (direction === 'next') {
      const nextScroll = Math.min(currentScroll + cardWidth, maxScroll);
      contenedor.scrollTo({ left: nextScroll, behavior: 'smooth' });
    } else if (direction === 'prev') {
      const prevScroll = Math.max(currentScroll - cardWidth, 0);
      contenedor.scrollTo({ left: prevScroll, behavior: 'smooth' });
    }
    
    setTimeout(updateIndicators, 400);
  }

  // ========== AUTO-PLAY ==========
  function autoScroll() {
    if (isDragging || isTouching || isHovering) return;
    
    const maxScroll = contenedor.scrollWidth - contenedor.clientWidth;
    const currentScroll = contenedor.scrollLeft;
    
    if (currentScroll >= maxScroll - 10) {
      contenedor.scrollTo({ left: 0, behavior: 'smooth' });
      setTimeout(updateIndicators, 400);
      return;
    }
    
    const cardWidth = getCardWidth();
    const nextScroll = Math.min(currentScroll + cardWidth, maxScroll);
    contenedor.scrollTo({ left: nextScroll, behavior: 'smooth' });
    setTimeout(updateIndicators, 400);
  }

  function startAutoPlay() {
    if (autoPlayTimer) clearInterval(autoPlayTimer);
    if (!isDragging && !isTouching && !isHovering) {
      autoPlayTimer = setInterval(autoScroll, autoPlayInterval);
    }
  }

  function stopAutoPlay() {
    if (autoPlayTimer) {
      clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
  }

  // ========== EVENTOS DE LOS BOTONES ==========
  if (btnPrev) {
    btnPrev.addEventListener('click', () => {
      stopAutoPlay();
      scrollTo('prev');
      setTimeout(startAutoPlay, 500);
    });
  }

  if (btnNext) {
    btnNext.addEventListener('click', () => {
      stopAutoPlay();
      scrollTo('next');
      setTimeout(startAutoPlay, 500);
    });
  }

  // ========== PAUSAR AL PASAR EL MOUSE ==========
  contenedor.addEventListener('mouseenter', () => {
    isHovering = true;
    stopAutoPlay();
  });

  contenedor.addEventListener('mouseleave', () => {
    isHovering = false;
    startAutoPlay();
  });

  // ========== ACTUALIZAR INDICADORES AL HACER SCROLL ==========
  contenedor.addEventListener('scroll', () => {
    updateIndicators();
  });

  // ========== INICIAR ==========
  setTimeout(updateIndicators, 500);
  startAutoPlay();

  // ========== RETORNAR API PÚBLICA ==========
  return {
    startAutoPlay,
    stopAutoPlay,
    scrollToNext: () => scrollTo('next'),
    scrollToPrev: () => scrollTo('prev'),
    updateIndicators
  };
}