// Interactive slide navigation with per-slide audio (off by default) and responsive layout
(() => {
  const viewport = document.getElementById('viewport');
  const slides = Array.from(document.querySelectorAll('.slide'));
  let index = 0;

  // Layout toggle (16:9 by default, 9:16 and 9:16 Clip when enabled)
  const layoutToggle = document.getElementById('layoutToggle');
  const layoutClipToggle = document.getElementById('layoutClipToggle');
  function applyLayout(mode) {
    // Remove all layout flags to reset before applying new one
    document.body.classList.remove('layout-9-16', 'layout-9-16-clip');
    if (mode === '9x16') {
      document.body.classList.add('layout-9-16');
      localStorage.setItem('layoutMode', '9x16');
      if (layoutToggle) layoutToggle.textContent = 'Formato 16:9';
      if (layoutClipToggle) layoutClipToggle.textContent = 'Formato 9:16 Clip';
    } else if (mode === '9x16_clip') {
      document.body.classList.add('layout-9-16-clip');
      localStorage.setItem('layoutMode', '9x16_clip');
      if (layoutToggle) layoutToggle.textContent = 'Formato 16:9';
      if (layoutClipToggle) layoutClipToggle.textContent = 'Formato 9:16 (Clip)';
    } else { // 16x9
      localStorage.setItem('layoutMode', '16x9');
      if (layoutToggle) layoutToggle.textContent = 'Formato 9:16';
      if (layoutClipToggle) layoutClipToggle.textContent = 'Formato 9:16 Clip';
    }
  }
  // Initialize layout from storage
  const savedLayout = (localStorage.getItem('layoutMode') || '16x9');
  const initialMode = (savedLayout === '9x16' || savedLayout === '9x16_clip') ? savedLayout : '16x9';
  applyLayout(initialMode);
  // Wire up clip toggle
  if (layoutToggle) {
    layoutToggle.addEventListener('click', () => {
      const next = (localStorage.getItem('layoutMode') || '16x9') === '16x9' ? '9x16' : '16x9';
      applyLayout(next);
    });
  }
  if (layoutClipToggle) {
    layoutClipToggle.addEventListener('click', () => {
      const current = localStorage.getItem('layoutMode') || '16x9';
      const next = current === '9x16_clip' ? '16x9' : '9x16_clip';
      applyLayout(next);
    });
  }
  if (layoutToggle) {
    layoutToggle.addEventListener('click', () => {
      const next = (localStorage.getItem('layoutMode') || '16x9') === '16x9' ? '9x16' : '16x9';
      applyLayout(next);
    });
  }

  function updateView() {
    viewport.style.transform = `translateX(-${index * 100}vw)`;
    updateProgress();
  }

  function updateProgress() {
    const progressContainer = document.querySelector('.progress-container');
    const progressFill = document.getElementById('progressFill');
    if (progressContainer && progressFill) {
      const total = slides.length || 1;
      const val = Math.min(100, Math.max(0, Math.round(((index + 1) / total) * 100)));
      progressFill.style.width = val + '%';
      progressContainer.setAttribute('aria-valuenow', String(index + 1));
      progressContainer.setAttribute('aria-valuemax', String(total));
    }
  }

  function canGoNext() { return index < slides.length - 1; }
  function canGoPrev() { return index > 0; }

  function goNext() { if (canGoNext()) { index++; updateView(); handleSlideAudioChange(); } }
  function goPrev() { if (canGoPrev()) { index--; updateView(); handleSlideAudioChange(); } }

  document.getElementById('nextBtn').addEventListener('click', goNext);
  document.getElementById('prevBtn').addEventListener('click', goPrev);

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') goNext();
    if (e.key === 'ArrowLeft') goPrev();
  });

  // Audio handling: per-slide audio track with default Off
  const slideAudio = new Audio();
  const audioPrefs = {};
  slides.forEach((_, i) => {
    audioPrefs[i + 1] = false; // slide numbers start at 1
  });

  function loadCurrentSlideAudio() {
    const current = slides[index];
    const src = current.getAttribute('data-audio');
    const enabled = !!audioPrefs[index + 1];
    if (src && enabled) {
      if (slideAudio.src !== src) {
        slideAudio.src = src;
      }
      const playP = slideAudio.play();
      if (playP && typeof playP.then === 'function') {
        playP.then(() => {}).catch(() => {});
      }
    } else {
      slideAudio.pause();
    }
  }

  function handleSlideAudioChange() {
    loadCurrentSlideAudio();
  }

  // Toggle audio for a specific slide (called from UI)
  function toggleAudioForSlide(n, newState) {
    audioPrefs[n] = newState === 'on';
    const label = document.getElementById(`audioLabel-${n}`);
    if (label) label.textContent = `Audio: ${audioPrefs[n] ? 'On' : 'Off'}`;
    const btn = document.querySelector(`.audio-toggle[data-slide="${n}"]`);
    if (btn) btn.textContent = audioPrefs[n] ? 'Desactivar' : 'Activar';
    if (n === index + 1 && audioPrefs[n]) {
      handleSlideAudioChange();
    }
  }

  // Global document listener for any toggle clicks
  document.addEventListener('click', (e) => {
    if (e.target && e.target.classList.contains('audio-toggle')) {
      const slideNum = parseInt(e.target.getAttribute('data-slide'), 10);
      const current = audioPrefs[slideNum] ? 'on' : 'off';
      const next = current === 'on' ? 'off' : 'on';
      toggleAudioForSlide(slideNum, next);
    }
  });

  // Initialize labels
  slides.forEach((_, i) => {
    const idx = i + 1;
    const label = document.getElementById(`audioLabel-${idx}`);
    if (label) label.textContent = 'Audio: Off';
  });

  // Initialize view
  updateView();
  handleSlideAudioChange();

  // Pause audio when tab loses focus
  window.addEventListener('blur', () => { slideAudio.pause(); });
})();
