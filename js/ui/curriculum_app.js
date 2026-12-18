(function () {
  'use strict';

  // 1. Render isometric 3D cube SVG illustrations matching huong_dan_giai_rubik_3x3.html
  if (typeof renderCurriculumIsoSVGs === 'function') {
    renderCurriculumIsoSVGs();
  }

  // 2. Checklist persistence (localStorage)
  const boxes = Array.from(document.querySelectorAll('.checklist input[type="checkbox"]'));
  const prog = document.getElementById('chk-progress');
  const rst = document.getElementById('chk-reset');
  const KEY = 'rubik_curriculum_checklist_v1';

  function updateChecklist() {
    const done = boxes.filter(b => b.checked).length;
    if (prog) prog.textContent = `${done} / ${boxes.length}`;
    try { localStorage.setItem(KEY, JSON.stringify(boxes.map(b => b.checked))); } catch (e) {}
  }

  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
    boxes.forEach((b, i) => { if (saved[i]) b.checked = true; });
  } catch (e) {}

  boxes.forEach(b => b.addEventListener('change', updateChecklist));
  if (rst) rst.addEventListener('click', () => { boxes.forEach(b => { b.checked = false; }); updateChecklist(); });
  updateChecklist();

  // 4. Centered Modal Popup 3D Demo loader (shows only 3D cube + required moves)
  const modal = document.createElement('div');
  modal.className = 'demo-modal-backdrop';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.innerHTML = `
    <div class="demo-modal-dialog">
      <div class="demo-embed-bar">
        <span id="demo-modal-title">Demo 3D</span>
        <button type="button" class="demo-close-btn" id="demo-modal-close">✕ Đóng</button>
      </div>
      <iframe class="demo-iframe" id="demo-modal-iframe" title="Demo 3D"></iframe>
    </div>`;
  document.body.appendChild(modal);

  const modalTitleEl = document.getElementById('demo-modal-title');
  const modalIframe = document.getElementById('demo-modal-iframe');
  const closeModal = () => {
    modal.classList.remove('open');
    if (modalIframe) modalIframe.src = 'about:blank';
  };

  document.getElementById('demo-modal-close')?.addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('open')) closeModal(); });

  document.querySelectorAll('.demo-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const scramble = btn.dataset.scramble || '';
      const preset = btn.dataset.preset || '';
      const moves = btn.dataset.moves || '';
      const highlight = btn.dataset.highlight || '';
      const method = btn.dataset.method || 'lbl';
      const title = btn.dataset.title || 'Demo giải khối 3D';
      const params = new URLSearchParams({
        embed: '1',
        demo: '1',
        mode: 'solve',
        method,
        title
      });
      if (preset) {
        params.set('preset', preset);
        params.set('moves', moves);
        params.set('highlight', highlight);
      } else if (scramble) {
        params.set('scramble', scramble);
      }
      const url = `./sim3d/rubik_3d_simulator_solver.html?${params.toString()}`;
      if (modalTitleEl) modalTitleEl.textContent = title;
      if (modalIframe) modalIframe.src = url;
      modal.classList.add('open');
    });
  });
})();
