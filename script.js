document.addEventListener('DOMContentLoaded', () => {
  // CRT toggle
  const motionToggle = document.getElementById('motionToggle');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion) {
    document.body.classList.remove('stop-motion-on');
    if (motionToggle) motionToggle.setAttribute('aria-pressed', 'false');
  }

  if (motionToggle) {
    motionToggle.addEventListener('click', () => {
      const isActive = document.body.classList.toggle('stop-motion-on');
      motionToggle.setAttribute('aria-pressed', String(isActive));
    });
  }

  // Toast helper
  const toast = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2600);
  }

  // Memory Card Block Modal System
  const blocks = Array.from(document.querySelectorAll('.menu-block'));
  const backdrop = document.getElementById('modalBackdrop');
  const modalHeader = document.getElementById('modalHeader');
  const modalBadge = document.getElementById('modalBadge');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const prevBtn = document.getElementById('prevModalBtn');
  const nextBtn = document.getElementById('nextModalBtn');
  const closeBtn = document.getElementById('closeModalBtn');

  const blockMeta = {
    'modal-sobre': { num: '01', title: 'Sobre Mim', color: 'var(--clay-blue)', lightText: false },
    'modal-projetos': { num: '02', title: 'Projetos (6)', color: 'var(--clay-orange)', lightText: false },
    'modal-formacao': { num: '03', title: 'Formação & Reconhecimentos', color: 'var(--clay-green)', lightText: false },
    'modal-habilidades': { num: '04', title: 'Habilidades & Idiomas', color: 'var(--clay-yellow)', lightText: true },
    'modal-criativo': { num: '05', title: 'Lado Criativo & @possoexplicarr', color: 'var(--clay-wine)', lightText: false },
    'modal-duo': { num: '06', title: 'Duo Gêmeos', color: 'var(--clay-wine)', lightText: false },
    'modal-contato': { num: '07', title: 'Contato', color: 'var(--clay-blue-dark)', lightText: false }
  };

  const modalOrder = blocks.map((b) => b.dataset.modal);
  let currentIndex = 0;

  function bindModalInteractions() {
    // Project filters inside modal-projetos
    const filterTabs = modalBody.querySelectorAll('.clay-tab');
    const projectCards = modalBody.querySelectorAll('.project-card');

    filterTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const filter = tab.dataset.filter;
        filterTabs.forEach((t) => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');

        projectCards.forEach((card) => {
          const categories = (card.dataset.categories || '').split(' ');
          const shouldShow = filter === 'all' || categories.includes(filter);
          card.classList.toggle('is-hidden', !shouldShow);
        });
      });
    });

    // Copy email inside modal-contato
    const copyEmailBtn = modalBody.querySelector('#copyEmailBtn');
    if (copyEmailBtn) {
      copyEmailBtn.addEventListener('click', async () => {
        const email = copyEmailBtn.dataset.email || 'gabrielsimaocarneiro08@gmail.com';
        try {
          await navigator.clipboard.writeText(email);
          showToast('E-mail copiado!');
        } catch {
          const tempInput = document.createElement('input');
          tempInput.value = email;
          document.body.appendChild(tempInput);
          tempInput.select();
          const ok = document.execCommand('copy');
          document.body.removeChild(tempInput);
          if (!ok) return showToast(email);
          showToast('E-mail copiado!');
        }
      });
    }
  }

  function openModal(modalId) {
    const template = document.getElementById(modalId);
    const meta = blockMeta[modalId];
    if (!template || !meta || !backdrop) return;

    currentIndex = Math.max(0, modalOrder.indexOf(modalId));
    modalBadge.textContent = meta.num;
    modalTitle.textContent = meta.title;
    modalHeader.style.background = meta.color;
    modalHeader.classList.toggle('theme-yellow', meta.lightText);

    modalBody.innerHTML = '';
    modalBody.appendChild(template.content.cloneNode(true));
    modalBody.scrollTop = 0;

    bindModalInteractions();
    backdrop.hidden = false;
    shell.inert = true;
    document.body.classList.add('modal-open');
    closeBtn.focus();
  }

  function closeModal() {
    if (!backdrop) return;
    backdrop.hidden = true;
    shell.inert = false;
    blocks[currentIndex].focus();
    document.body.classList.remove('modal-open');
  }

  blocks.forEach((block) => {
    block.addEventListener('click', () => openModal(block.dataset.modal));
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      const prevIdx = (currentIndex - 1 + modalOrder.length) % modalOrder.length;
      openModal(modalOrder[prevIdx]);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const nextIdx = (currentIndex + 1) % modalOrder.length;
      openModal(modalOrder[nextIdx]);
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }

  if (backdrop) {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (backdrop && !backdrop.hidden) {
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowLeft') prevBtn?.click();
      if (e.key === 'ArrowRight') nextBtn?.click();
    }
  });

  const shell = document.querySelector('.dashboard-shell');
  let selected = 1;
  function select(i) {
    selected = i;
    blocks.forEach((b,n)=>b.classList.toggle('selected',n===i));
    document.querySelector('#contador').textContent = '0'+(i+1)+' / '+String(blocks.length).padStart(2,'0');
  }
  select(1);
  blocks.forEach((b,i)=>{
    b.addEventListener('focus',()=>select(i));
    b.addEventListener('pointerenter',()=>select(i));
  });
  document.addEventListener('keydown',e=>{
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (!backdrop.hidden) {
      if (e.key==='Tab') {
        const list = [...backdrop.querySelectorAll('button,a')].filter(x=>x.offsetWidth);
        if (e.shiftKey && document.activeElement===list[0]) {e.preventDefault();list.at(-1).focus()}
        else if (!e.shiftKey && document.activeElement===list.at(-1)){e.preventDefault();list[0].focus()}
      }
      return;
    }
    const cols = getComputedStyle(document.querySelector('.blocks-grid')).gridTemplateColumns.split(' ').length;
    const step = {ArrowUp:-cols, ArrowDown:cols, ArrowLeft:-1, ArrowRight:1}[e.key];
    if (step) {
      e.preventDefault();
      blocks[(selected+step+blocks.length)%blocks.length].focus();
    } else if(e.key==='Enter' && document.activeElement===document.body) blocks[selected].click();
  });
});
