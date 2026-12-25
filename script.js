document.addEventListener('DOMContentLoaded', () => {
  // Año actual en el footer
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Fallback escalonado de miniaturas (evita el cuadro gris 120x90 de YouTube)
  document.querySelectorAll('img[data-fallbacks]').forEach((img) => {
    const queue = img.dataset.fallbacks
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    let index = 0;

    const tryNextFallback = () => {
      if (index < queue.length) {
        const nextSrc = queue[index];
        index += 1;
        if (img.getAttribute('src') !== nextSrc) {
          img.src = nextSrc;
          return;
        }
        tryNextFallback();
      }
    };

    img.addEventListener('error', tryNextFallback);
    img.addEventListener('load', () => {
      // YouTube devuelve una imagen gris de 120x90 cuando la miniatura solicitada no existe
      if (img.naturalWidth > 0 && img.naturalWidth <= 120) {
        tryNextFallback();
      }
    });

    if (img.complete && img.naturalWidth <= 120) {
      tryNextFallback();
    }
  });

  // Filtros rápidos por categoría
  const filterBtns = document.querySelectorAll('.filter-btn');
  const categoryBlocks = document.querySelectorAll('.category-block');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.filter;

      filterBtns.forEach((item) => {
        const isActive = item === btn;
        item.classList.toggle('active', isActive);
        item.setAttribute('aria-selected', String(isActive));
      });

      categoryBlocks.forEach((block) => {
        const match = target === 'all' || block.dataset.category === target;
        block.hidden = !match;
      });
    });
  });

  // Modal ligero de reproducción
  const modal = document.getElementById('video-modal');
  const modalDialog = modal.querySelector('.modal-dialog');
  const modalPlayerWrap = document.getElementById('modal-player-wrap');
  const modalTitle = document.getElementById('modal-title');
  const modalCategory = document.getElementById('modal-category');
  const modalExternalLink = document.getElementById('modal-external-link');
  let lastFocusedTrigger = null;

  function openVideoModal(trigger) {
    const videoId = trigger.dataset.videoId;
    const ratio = trigger.dataset.ratio || '16:9';
    const start = trigger.dataset.start || (videoId === 'LfbBECHjzNU' ? '48' : '');
    const title = trigger.dataset.title || 'Video';
    const category = trigger.dataset.category || '';
    const externalUrl = trigger.dataset.url || `https://www.youtube.com/watch?v=${videoId}${start ? `&t=${start}s` : ''}`;

    lastFocusedTrigger = trigger;

    modalTitle.textContent = title;
    modalCategory.textContent = category;
    modalExternalLink.href = externalUrl;

    const isVertical = ratio === '9:16';
    modalDialog.classList.toggle('is-vertical', isVertical);
    modalPlayerWrap.classList.toggle('ratio-9-16', isVertical);
    modalPlayerWrap.classList.toggle('ratio-16-9', !isVertical);

    const params = new URLSearchParams({
      autoplay: '1',
      rel: '0',
      modestbranding: '1',
    });
    if (start) {
      params.set('start', start);
    }

    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?${params.toString()}`;
    iframe.title = title;
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.allowFullscreen = true;

    modalPlayerWrap.replaceChildren(iframe);
    modal.hidden = false;
    document.body.style.overflow = 'hidden';

    const closeBtn = modal.querySelector('.modal-close');
    if (closeBtn) {
      closeBtn.focus();
    }
  }

  function closeVideoModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    modalPlayerWrap.replaceChildren();
    document.body.style.overflow = '';

    if (lastFocusedTrigger) {
      lastFocusedTrigger.focus();
      lastFocusedTrigger = null;
    }
  }

  document.querySelectorAll('.video-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => openVideoModal(trigger));
  });

  modal.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', closeVideoModal);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) {
      closeVideoModal();
    }
  });

  // Botón copiar correo
  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = 'legnayt2020@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        copyEmailBtn.textContent = 'Copiado ✓';
        setTimeout(() => {
          copyEmailBtn.textContent = 'Copiar';
        }, 2000);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }
});
