document.addEventListener('DOMContentLoaded', () => {
  const themeToggleBtn = document.getElementById('theme-toggle');
  const zenToggleBtn = document.getElementById('zen-toggle');
  const wrapupBtn = document.getElementById('wrapup-btn');
  const settingsBtn = document.getElementById('settings-btn');
  const wrapupModal = document.getElementById('wrapup-modal');
  const settingsModal = document.getElementById('settings-modal');
  const confirmModal = document.getElementById('confirm-modal');
  const cancelResetBtn = document.getElementById('cancel-reset-btn');
  const confirmResetBtn = document.getElementById('confirm-reset-btn');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const closeSettingsBtn = document.getElementById('close-settings-btn');
  const copyWrapupBtn = document.getElementById('copy-wrapup-btn');
  const wrapupSummary = document.getElementById('wrapup-summary');

  const menuToggleBtn = document.getElementById('menu-toggle-btn');
  const dropdownMenu = document.getElementById('dropdown-menu');

  const paletteBtn = document.getElementById('palette-btn');
  const paletteBtnLabel = document.getElementById('palette-btn-label');
  const paletteSubmenu = document.getElementById('palette-submenu');

  const layoutBtn = document.getElementById('layout-btn');
  const layoutBtnLabel = document.getElementById('layout-btn-label');
  const layoutSubmenu = document.getElementById('layout-submenu');

  const soundFabBtn = document.getElementById('sound-fab-btn');
  const customSoundMenu = document.getElementById('custom-sound-menu');
  const musicIconWrapper = document.getElementById('music-icon-wrapper');
  const soundVolumeSlider = document.getElementById('sound-volume-slider');

  const taskStack = document.getElementById('task-stack');
  const fabAdd = document.querySelector('.fab-add');
  const globalResetBtn = document.getElementById('global-reset-btn');
  const statsBar = document.getElementById('stats-bar');
  const fabTooltip = document.querySelector('.fab-tooltip');
  const cleanBanner = document.getElementById('clean-banner');
  const resetBoardBtn = document.getElementById('reset-board-btn');
  const streakCountEl = document.getElementById('streak-count');
  const streakBadgeEl = document.getElementById('streak-badge');

  const archiveDrawerBtn = document.getElementById('archive-drawer-btn');
  const archiveModal = document.getElementById('archive-modal');
  const archiveListContainer = document.getElementById('archive-list-container');
  const closeArchiveBtn = document.getElementById('close-archive-btn');
  const shareSnapshotBtn = document.getElementById('share-snapshot-btn');
  const snapshotModal = document.getElementById('snapshot-modal');
  const closeSnapBtn = document.getElementById('close-snap-btn');
  const downloadSnapBtn = document.getElementById('download-snap-btn');
  const pwaInstallBtn = document.getElementById('pwa-install-btn');

  const userTheme = localStorage.getItem('theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const savedPalette = localStorage.getItem('form_palette') || 'default';
  const savedLayout = localStorage.getItem('task_layout') || 'stack';

  let isScrolling = false;
  let tooltipTimer = null;
  let currentFilter = 'all';
  let deferredPrompt = null;
  let archivedTasks = JSON.parse(localStorage.getItem('form_archive') || '[]');

  function getCheckboxSVG(status) {
    if (status === 'tick') {
      return `<svg class="svg-check animated" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M20 6L9 17l-5-5"/></svg>`;
    } else if (status === 'cross') {
      return `✕`;
    } else if (status === 'warn') {
      return `!`;
    }
    return ``;
  }

  // PWA Prompt Listener
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (pwaInstallBtn) pwaInstallBtn.style.display = 'block';
  });

  if (pwaInstallBtn) {
    pwaInstallBtn.addEventListener('click', () => {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(() => {
          deferredPrompt = null;
          pwaInstallBtn.style.display = 'none';
        });
      }
    });
  }

  // 3D Parallax Tilt Effect
  window.addEventListener('mousemove', (e) => {
    if (!taskStack || taskStack.classList.contains('layout-list')) return;
    const xAxis = (window.innerWidth / 2 - e.pageX) / 45;
    const yAxis = (window.innerHeight / 2 - e.pageY) / 45;
    taskStack.style.transform = `rotateY(${xAxis}deg) rotateX(${yAxis}deg)`;
  });

  // Archive Drawer Logic
  function addToArchive(taskText, status) {
    archivedTasks.push({ text: taskText, status, date: new Date().toLocaleDateString() });
    localStorage.setItem('form_archive', JSON.stringify(archivedTasks));
  }

  if (archiveDrawerBtn) {
    archiveDrawerBtn.addEventListener('click', () => {
      if (dropdownMenu) dropdownMenu.classList.remove('visible');
      if (archiveListContainer) {
        archiveListContainer.innerHTML = archivedTasks.length === 0 ? '<p>No archived tasks yet.</p>' :
          archivedTasks.map(t => `<div class="archive-item"><span>${t.text}</span><strong>${t.status === 'tick' ? '✓ Done' : '✕ Dropped'}</strong></div>`).join('');
      }
      if (archiveModal) archiveModal.classList.add('visible');
    });
  }
  if (closeArchiveBtn) closeArchiveBtn.addEventListener('click', () => archiveModal.classList.remove('visible'));

  // Share Snapshot Feature
  if (shareSnapshotBtn) {
    shareSnapshotBtn.addEventListener('click', () => {
      if (dropdownMenu) dropdownMenu.classList.remove('visible');
      const snapStreak = document.getElementById('snap-streak');
      const snapDone = document.getElementById('snap-done');
      const snapDropped = document.getElementById('snap-dropped');
      if (snapStreak) snapStreak.textContent = localStorage.getItem('form_streak') || '0';
      if (snapDone) snapDone.textContent = document.getElementById('count-tick')?.textContent || '0';
      if (snapDropped) snapDropped.textContent = document.getElementById('count-cross')?.textContent || '0';
      if (snapshotModal) snapshotModal.classList.add('visible');
    });
  }
  if (closeSnapBtn) closeSnapBtn.addEventListener('click', () => snapshotModal.classList.remove('visible'));

  if (downloadSnapBtn) {
    downloadSnapBtn.addEventListener('click', () => {
      const target = document.getElementById('snapshot-target');
      if (target && typeof html2canvas === 'function') {
        html2canvas(target).then(canvas => {
          const link = document.createElement('a');
          link.download = 'taskaether-momentum.png';
          link.href = canvas.toDataURL();
          link.click();
        });
      }
    });
  }

  document.documentElement.setAttribute('data-palette', savedPalette);
  if (paletteSubmenu) {
    paletteSubmenu.querySelectorAll('.palette-opt').forEach(opt => {
      if (opt.getAttribute('data-value') === savedPalette) {
        opt.classList.add('active');
        if (paletteBtnLabel) paletteBtnLabel.innerHTML = opt.innerHTML;
      } else {
        opt.classList.remove('active');
      }
    });
  }

  function scrollToPill(pill, behavior = 'smooth') {
    if (!taskStack || !pill) return;
    const pillLeft = pill.offsetLeft;
    const pillWidth = pill.offsetWidth;
    const containerWidth = taskStack.clientWidth;
    const targetScrollLeft = pillLeft - (containerWidth / 2) + (pillWidth / 2);

    taskStack.scrollTo({
      left: targetScrollLeft,
      behavior: behavior
    });
  }

  function updateGridCenterFocus() {
    if (!taskStack || !taskStack.classList.contains('layout-grid')) return;
    const pills = Array.from(taskStack.querySelectorAll('.task-pill')).filter(p => !p.classList.contains('is-filtered-out'));
    const containerRect = taskStack.getBoundingClientRect();
    const containerCenter = containerRect.left + containerRect.width / 2;

    let closestPill = null;
    let minDistance = Infinity;

    pills.forEach(pill => {
      pill.classList.remove('active-center');
      const pillRect = pill.getBoundingClientRect();
      const pillCenter = pillRect.left + pillRect.width / 2;
      const distance = Math.abs(containerCenter - pillCenter);
      if (distance < minDistance) {
        minDistance = distance;
        closestPill = pill;
      }
    });

    if (closestPill) {
      closestPill.classList.add('active-center');
    }
  }

  function applyLayout(layout) {
    if (!taskStack) return;
    taskStack.classList.remove('layout-stack', 'layout-grid', 'layout-list', 'layout-grid-active');
    taskStack.classList.add(`layout-${layout}`);
    
    if (layout === 'grid') {
      taskStack.classList.add('layout-grid-active');
      setTimeout(() => {
        const firstPill = taskStack.querySelector('.task-pill:not(.is-filtered-out)');
        if (firstPill) {
          scrollToPill(firstPill, 'instant');
        }
        updateGridCenterFocus();
      }, 50);
    }

    localStorage.setItem('task_layout', layout);

    if (layoutSubmenu) {
      layoutSubmenu.querySelectorAll('.layout-opt').forEach(opt => {
        if (opt.getAttribute('data-value') === layout) {
          opt.classList.add('active');
          if (layoutBtnLabel) layoutBtnLabel.innerHTML = opt.innerHTML;
        } else {
          opt.classList.remove('active');
        }
      });
    }

    updateStackOrder(false);
  }

  if (paletteBtn) {
    paletteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (layoutSubmenu) layoutSubmenu.classList.remove('visible');
      if (paletteSubmenu) paletteSubmenu.classList.toggle('visible');
    });
  }

  if (paletteSubmenu) {
    paletteSubmenu.addEventListener('click', (e) => {
      const optBtn = e.target.closest('.palette-opt');
      if (!optBtn) return;

      const palette = optBtn.getAttribute('data-value');
      document.documentElement.setAttribute('data-palette', palette);
      localStorage.setItem('form_palette', palette);

      if (palette !== 'default') {
        setTheme('light');
      }

      paletteSubmenu.querySelectorAll('.palette-opt').forEach(b => b.classList.remove('active'));
      optBtn.classList.add('active');
      if (paletteBtnLabel) paletteBtnLabel.innerHTML = optBtn.innerHTML;
      paletteSubmenu.classList.remove('visible');
    });
  }

  if (layoutBtn) {
    layoutBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (paletteSubmenu) paletteSubmenu.classList.remove('visible');
      if (layoutSubmenu) layoutSubmenu.classList.toggle('visible');
    });
  }

  if (layoutSubmenu) {
    layoutSubmenu.addEventListener('click', (e) => {
      const optBtn = e.target.closest('.layout-opt');
      if (!optBtn) return;

      const layout = optBtn.getAttribute('data-value');
      applyLayout(layout);
      layoutSubmenu.classList.remove('visible');
    });
  }

  if (menuToggleBtn && dropdownMenu) {
    menuToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dropdownMenu.classList.toggle('visible');
      if (paletteSubmenu) paletteSubmenu.classList.remove('visible');
      if (layoutSubmenu) layoutSubmenu.classList.remove('visible');
      if (customSoundMenu) customSoundMenu.classList.remove('visible');
    });
  }

  if (soundFabBtn && customSoundMenu) {
    soundFabBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (dropdownMenu) dropdownMenu.classList.remove('visible');
      if (paletteSubmenu) paletteSubmenu.classList.remove('visible');
      if (layoutSubmenu) layoutSubmenu.classList.remove('visible');
      customSoundMenu.classList.toggle('visible');
    });
  }

  if (taskStack) {
    taskStack.addEventListener('mousemove', (e) => {
      const activeCard = e.target.closest('.task-pill');
      if (!activeCard) return;

      const rect = activeCard.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      activeCard.style.setProperty('--mouse-x', `${x}px`);
      activeCard.style.setProperty('--mouse-y', `${y}px`);
    });

    taskStack.addEventListener('scroll', () => {
      updateGridCenterFocus();
    }, { passive: true });
  }

  if (soundVolumeSlider) {
    soundVolumeSlider.addEventListener('input', (e) => {
      const vol = parseFloat(e.target.value);
      if (activeGainNode && audioCtx) {
        activeGainNode.gain.setValueAtTime(vol, audioCtx.currentTime);
      }
    });
  }

  if (customSoundMenu) {
    customSoundMenu.addEventListener('click', (e) => {
      const optBtn = e.target.closest('.sound-opt');
      if (!optBtn) return;

      const val = optBtn.getAttribute('data-value');
      startAmbientSound(val);

      customSoundMenu.querySelectorAll('.sound-opt').forEach(b => b.classList.remove('active'));
      optBtn.classList.add('active');
      customSoundMenu.classList.remove('visible');
    });
  }

  if (settingsBtn) {
    settingsBtn.addEventListener('click', () => {
      if (dropdownMenu) dropdownMenu.classList.remove('visible');
      if (settingsModal) settingsModal.classList.add('visible');
    });
  }

  if (closeSettingsBtn) {
    closeSettingsBtn.addEventListener('click', () => {
      if (settingsModal) settingsModal.classList.remove('visible');
    });
  }

  window.addEventListener('click', () => {
    if (dropdownMenu) dropdownMenu.classList.remove('visible');
    if (paletteSubmenu) paletteSubmenu.classList.remove('visible');
    if (layoutSubmenu) layoutSubmenu.classList.remove('visible');
    if (customSoundMenu) customSoundMenu.classList.remove('visible');
  });

  if (dropdownMenu) dropdownMenu.addEventListener('click', (e) => e.stopPropagation());
  if (customSoundMenu) customSoundMenu.addEventListener('click', (e) => e.stopPropagation());

  function setTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }

  if (savedPalette !== 'default') {
    setTheme('light');
  } else if (userTheme === 'dark' || (!userTheme && systemPrefersDark)) {
    setTheme('dark');
  } else {
    setTheme('light');
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      if (document.documentElement.classList.contains('dark')) setTheme('light');
      else setTheme('dark');
    });
  }

  if (zenToggleBtn) {
    zenToggleBtn.addEventListener('click', () => {
      document.body.classList.toggle('zen-mode');
      zenToggleBtn.classList.toggle('active-zen');
    });
  }

  let audioCtx = null;
  let activeSoundNode = null;
  let activeGainNode = null;
  let activeLfoNode = null;

  function stopAmbientSound() {
    if (activeSoundNode) {
      try { activeSoundNode.stop(); } catch(e){}
      activeSoundNode.disconnect();
      activeSoundNode = null;
    }
    if (activeLfoNode) {
      try { activeLfoNode.stop(); } catch(e){}
      activeLfoNode.disconnect();
      activeLfoNode = null;
    }
    if (musicIconWrapper) musicIconWrapper.classList.remove('playing');
  }

  function startAmbientSound(type) {
    stopAmbientSound();
    if (type === 'none') return;

    if (musicIconWrapper) musicIconWrapper.classList.add('playing');

    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const bufferSize = audioCtx.sampleRate * 2;
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    if (type === 'brown') {
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = output[i];
        output[i] *= 3.5; 
      }
    } else if (type === 'rain') {
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * 0.15;
      }
    } else if (type === 'fire') {
      for (let i = 0; i < bufferSize; i++) {
        const crackle = Math.random() > 0.995 ? (Math.random() * 2 - 1) * 0.8 : 0;
        output[i] = ((Math.random() * 2 - 1) * 0.08) + crackle;
      }
    } else if (type === 'waves') {
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + (0.025 * white)) / 1.025;
        lastOut = output[i];
        output[i] *= 2.5;
      }
    }

    const whiteNoise = audioCtx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const filter = audioCtx.createBiquadFilter();
    if (type === 'brown') {
      filter.type = 'lowpass';
      filter.frequency.value = 350;
    } else if (type === 'rain') {
      filter.type = 'bandpass';
      filter.frequency.value = 1200;
    } else if (type === 'fire') {
      filter.type = 'lowpass';
      filter.frequency.value = 800;
    } else if (type === 'waves') {
      filter.type = 'lowpass';
      filter.frequency.value = 400;

      const lfo = audioCtx.createOscillator();
      lfo.frequency.value = 0.12; 
      const lfoGain = audioCtx.createGain();
      lfoGain.gain.value = 250;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
      activeLfoNode = lfo;
    }

    activeGainNode = audioCtx.createGain();
    activeGainNode.gain.value = soundVolumeSlider ? parseFloat(soundVolumeSlider.value) : 0.05;

    whiteNoise.connect(filter);
    filter.connect(activeGainNode);
    activeGainNode.connect(audioCtx.destination);

    whiteNoise.start(0);
    activeSoundNode = whiteNoise;
  }

  function playPopSound(type = 'pop') {
    if (navigator.vibrate) navigator.vibrate(type === 'complete' ? [30, 50, 30] : 12);
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    const now = audioCtx.currentTime;

    if (type === 'complete') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
      
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2000, now);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc.start(now);
      osc.stop(now + 0.12);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(850, now);
      osc.frequency.exponentialRampToValueAtTime(1200, now + 0.03);

      filter.type = 'highpass';
      filter.frequency.setValueAtTime(600, now);

      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

      osc.start(now);
      osc.stop(now + 0.03);
    }
  }

  function showStreakBadgeTemporarily() {
    if (streakBadgeEl) {
      streakBadgeEl.classList.add('pop-in');
      setTimeout(() => {
        streakBadgeEl.classList.remove('pop-in');
      }, 4000);
    }
  }

  function updateStreak() {
    const lastActiveDate = localStorage.getItem('form_last_active');
    const today = new Date().toDateString();
    let streak = parseInt(localStorage.getItem('form_streak') || '0', 10);

    if (lastActiveDate !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      if (lastActiveDate === yesterday.toDateString()) {
        streak += 1;
      } else {
        streak = 1;
      }
      localStorage.setItem('form_streak', streak);
      localStorage.setItem('form_last_active', today);
      if (streakCountEl) streakCountEl.textContent = streak;
      showStreakBadgeTemporarily();
    } else {
      if (streakCountEl) streakCountEl.textContent = streak;
    }
  }

  if (fabAdd) {
    fabAdd.addEventListener('mouseenter', () => {
      tooltipTimer = setTimeout(() => fabTooltip && fabTooltip.classList.add('visible'), 300);
    });
    fabAdd.addEventListener('mouseleave', () => {
      clearTimeout(tooltipTimer);
      if (fabTooltip) fabTooltip.classList.remove('visible');
    });
  }

  function saveTasksToStorage() {
    if (!taskStack) return;
    const pills = Array.from(taskStack.querySelectorAll('.task-pill'));
    const tasksData = pills.map(pill => ({
      text: pill.querySelector('.task-text').textContent,
      status: pill.dataset.status || ''
    }));
    localStorage.setItem('form_tasks', JSON.stringify(tasksData));
  }

  function makeTaskTextEditable(textSpan) {
    if (textSpan && textSpan.getAttribute('contenteditable') !== 'true') {
      textSpan.setAttribute('contenteditable', 'true');
      textSpan.focus();
      const range = document.createRange();
      range.selectNodeContents(textSpan);
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(range);
      }

      const saveEdit = () => {
        textSpan.removeAttribute('contenteditable');
        textSpan.removeEventListener('blur', saveEdit);
        saveTasksToStorage();
      };
      textSpan.addEventListener('blur', saveEdit);
      textSpan.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); textSpan.blur(); } });
    }
  }

  function createNewTask(text = "New Task") {
    if (!taskStack) return;
    playPopSound('pop');
    const newPill = document.createElement('div');
    newPill.className = 'task-pill';
    newPill.innerHTML = `
      <div class="task-content">
          <div class="checkbox-container">
              <button class="checkbox-btn" aria-label="Task options"></button>
              <div class="action-popup">
                  <button class="option-btn tick-opt" data-action="tick" title="completed">✓</button>
                  <button class="option-btn cross-opt" data-action="cross" title="dropped">✕</button>
                  <button class="option-btn warn-opt" data-action="warn" title="flag for later">!</button>
              </div>
          </div>
          <span class="task-text">${text}</span>
          <div class="pill-actions">
              <button class="icon-action-btn edit-btn" title="Edit task"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg></button>
              <button class="icon-action-btn delete-btn" title="Delete task"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>
          </div>
      </div>
    `;

    if (currentFilter !== 'all') {
      currentFilter = 'all';
      if (statsBar) {
        statsBar.querySelectorAll('.stat-item').forEach(i => i.classList.remove('active-filter'));
      }
    }

    taskStack.appendChild(newPill);
    updateStackOrder();

    if (taskStack.classList.contains('layout-grid')) {
      setTimeout(() => {
        scrollToPill(newPill, 'smooth');
        updateGridCenterFocus();
      }, 50);
    }
  }

  function loadTasksFromStorage() {
    if (!taskStack) return;
    const saved = localStorage.getItem('form_tasks');
    let tasks = saved ? JSON.parse(saved) : [
      { text: "Task 1", status: "" },
      { text: "Task 2", status: "" },
      { text: "Task 3", status: "" }
    ];

    taskStack.innerHTML = '';
    tasks.forEach((taskData) => {
      const newPill = document.createElement('div');
      newPill.className = 'task-pill';
      if (taskData.status) newPill.dataset.status = taskData.status;
      newPill.innerHTML = `
        <div class="task-content">
            <div class="checkbox-container">
                <button class="checkbox-btn" aria-label="Task options"></button>
                <div class="action-popup">
                    <button class="option-btn tick-opt" data-action="tick" title="completed">✓</button>
                    <button class="option-btn cross-opt" data-action="cross" title="dropped">✕</button>
                    <button class="option-btn warn-opt" data-action="warn" title="flag for later">!</button>
                </div>
            </div>
            <span class="task-text">${taskData.text}</span>
            <div class="pill-actions">
                <button class="icon-action-btn edit-btn" title="Edit task">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>
                </button>
                <button class="icon-action-btn delete-btn" title="Delete task">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>
        </div>
      `;
      taskStack.appendChild(newPill);
    });

    updateStackOrder(false);
  }

  function updateTaskStats() {
    if (!taskStack) return;
    const pills = taskStack.querySelectorAll('.task-pill');
    let incompleteCount = 0, tickCount = 0, crossCount = 0, warnCount = 0;

    pills.forEach((pill) => {
      const status = pill.dataset.status;
      if (status === 'tick') tickCount++;
      else if (status === 'cross') crossCount++;
      else if (status === 'warn') warnCount++;
      else incompleteCount++;
    });

    const elIncomplete = document.getElementById('count-incomplete');
    const elTick = document.getElementById('count-tick');
    const elCross = document.getElementById('count-cross');
    const elWarn = document.getElementById('count-warn');

    if (elIncomplete) elIncomplete.textContent = incompleteCount;
    if (elTick) elTick.textContent = tickCount;
    if (elCross) elCross.textContent = crossCount;
    if (elWarn) elWarn.textContent = warnCount;

    if (cleanBanner) {
      if (pills.length > 0 && tickCount === pills.length) {
        cleanBanner.classList.add('visible');
      } else {
        cleanBanner.classList.remove('visible');
      }
    }
  }

  function applyFilter(targetStatus) {
    if (currentFilter === targetStatus) {
      currentFilter = 'all';
    } else {
      currentFilter = targetStatus;
    }

    const statItems = statsBar ? statsBar.querySelectorAll('.stat-item') : [];
    statItems.forEach(item => {
      if (currentFilter !== 'all' && item.getAttribute('data-filter') === currentFilter) {
        item.classList.add('active-filter');
      } else {
        item.classList.remove('active-filter');
      }
    });

    updateStackOrder(false);

    if (taskStack.classList.contains('layout-grid')) {
      const firstVisiblePill = taskStack.querySelector('.task-pill:not(.is-filtered-out)');
      if (firstVisiblePill) {
        scrollToPill(firstVisiblePill, 'smooth');
        setTimeout(updateGridCenterFocus, 250);
      }
    }
  }

  function updateStackOrder(save = true) {
    if (!taskStack) return;
    
    const allPills = Array.from(taskStack.querySelectorAll('.task-pill'));
    allPills.forEach(pill => {
      const status = pill.dataset.status || 'incomplete';
      if (currentFilter === 'all' || status === currentFilter) {
        pill.classList.remove('is-filtered-out');
      } else {
        pill.classList.add('is-filtered-out');
      }
    });

    const visiblePills = allPills.filter(p => !p.classList.contains('is-filtered-out'));
    const total = visiblePills.length;
    const isStackLayout = !taskStack.classList.contains('layout-grid') && !taskStack.classList.contains('layout-list');

    for (let index = 0; index < total; index++) {
      const pill = visiblePills[index];
      
      if (isStackLayout) {
        pill.className = 'task-pill';
        if (index === 0) pill.classList.add('active');
        else if (index === 1) pill.classList.add('stacked-1');
        else if (index === 2) pill.classList.add('stacked-2');
        else if (index === 3) pill.classList.add('stacked-3');
        else pill.classList.add('stacked-hidden');
      }

      const checkboxBtn = pill.querySelector('.checkbox-btn');
      if (!checkboxBtn) continue;

      const status = pill.dataset.status;
      if (status === 'tick') {
        pill.classList.add('finish-tick');
        checkboxBtn.innerHTML = getCheckboxSVG('tick');
      } else if (status === 'cross') {
        pill.classList.add('finish-cross');
        checkboxBtn.innerHTML = getCheckboxSVG('cross');
      } else if (status === 'warn') {
        pill.classList.add('finish-warn');
        checkboxBtn.innerHTML = getCheckboxSVG('warn');
      } else {
        checkboxBtn.innerHTML = '';
        pill.classList.remove('finish-tick', 'finish-cross', 'finish-warn');
      }
    }

    updateTaskStats();
    if (save) saveTasksToStorage();
    if (taskStack.classList.contains('layout-grid')) {
      setTimeout(updateGridCenterFocus, 20);
    }
  }

  function cycleStack(direction) {
    if (!taskStack) return;

    if (taskStack.classList.contains('layout-grid')) {
      playPopSound('pop');
      if (direction === 'down') {
        taskStack.scrollBy({ left: 340, behavior: 'smooth' });
      } else {
        taskStack.scrollBy({ left: -340, behavior: 'smooth' });
      }
      setTimeout(updateGridCenterFocus, 250);
      return;
    }

    if (taskStack.classList.contains('layout-list')) return;

    const pills = Array.from(taskStack.querySelectorAll('.task-pill')).filter(p => !p.classList.contains('is-filtered-out'));
    if (pills.length === 0) return;

    playPopSound('pop');
    if (direction === 'down') {
      const firstPill = pills.shift();
      if (firstPill) taskStack.appendChild(firstPill);
    } else if (direction === 'up') {
      const lastPill = pills.pop();
      if (lastPill) taskStack.insertBefore(lastPill, taskStack.firstChild);
    }
    updateStackOrder();
  }

  window.addEventListener('wheel', (e) => {
    if (isScrolling) return;
    isScrolling = true;
    if (e.deltaY > 0) cycleStack('down');
    else cycleStack('up');
    setTimeout(() => isScrolling = false, 350);
  }, { passive: true });

  window.addEventListener('keydown', (e) => {
    if (document.activeElement && document.activeElement.getAttribute('contenteditable') === 'true') return;
    if (e.key.toLowerCase() === 'n') { e.preventDefault(); createNewTask("New Task"); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); cycleStack('down'); }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); cycleStack('up'); }
    else if (e.key === 'Escape') {
      [confirmModal, archiveModal, snapshotModal, wrapupModal, settingsModal].forEach(m => m && m.classList.remove('visible'));
    }
  });

  if (statsBar) {
    statsBar.addEventListener('click', (e) => {
      const item = e.target.closest('.stat-item');
      if (!item) return;

      const targetFilter = item.getAttribute('data-filter');
      applyFilter(targetFilter);
    });
  }

  function executeGlobalReset() {
    playPopSound('complete');
    if (taskStack) taskStack.innerHTML = '';
    if (cleanBanner) cleanBanner.classList.remove('visible');
    localStorage.removeItem('form_tasks');
    currentFilter = 'all';
    if (statsBar) {
      statsBar.querySelectorAll('.stat-item').forEach(i => i.classList.remove('active-filter'));
    }
    loadTasksFromStorage();
  }

  if (globalResetBtn) {
    globalResetBtn.addEventListener('click', () => {
      if (confirmModal) confirmModal.classList.add('visible');
    });
  }

  if (cancelResetBtn) {
    cancelResetBtn.addEventListener('click', () => {
      if (confirmModal) confirmModal.classList.remove('visible');
    });
  }

  if (confirmResetBtn) {
    confirmResetBtn.addEventListener('click', () => {
      if (confirmModal) confirmModal.classList.remove('visible');
      executeGlobalReset();
    });
  }

  if (wrapupBtn) {
    wrapupBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (dropdownMenu) dropdownMenu.classList.remove('visible');

      const tickCount = document.getElementById('count-tick')?.textContent || '0';
      const crossCount = document.getElementById('count-cross')?.textContent || '0';
      const warnCount = document.getElementById('count-warn')?.textContent || '0';
      const streak = streakCountEl ? streakCountEl.textContent : '0';

      const markdownReport = `### 📊 Weekly Momentum Summary\n- 🔥 Streak: ${streak} Days\n- ✓ Completed: ${tickCount}\n- ✕ Dropped: ${crossCount}\n- ! Flagged: ${warnCount}\n\n*Generated via TaskAether*`;
      
      if (wrapupSummary) wrapupSummary.textContent = markdownReport;
      if (wrapupModal) wrapupModal.classList.add('visible');
    });
  }

  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
      if (wrapupModal) wrapupModal.classList.remove('visible');
    });
  }

  if (copyWrapupBtn) {
    copyWrapupBtn.addEventListener('click', () => {
      if (wrapupSummary) navigator.clipboard.writeText(wrapupSummary.textContent);
      copyWrapupBtn.textContent = 'Copied!';
      setTimeout(() => copyWrapupBtn.textContent = 'Copy Markdown', 2000);
    });
  }

  if (taskStack) {
    // Double click to edit task text
    taskStack.addEventListener('dblclick', (e) => {
      const textSpan = e.target.closest('.task-text');
      if (textSpan) {
        makeTaskTextEditable(textSpan);
      }
    });

    taskStack.addEventListener('click', (e) => {
      const optionBtn = e.target.closest('.option-btn');
      const editBtn = e.target.closest('.edit-btn');
      const deleteBtn = e.target.closest('.delete-btn');
      const activeTask = e.target.closest('.task-pill');
      if (!activeTask) return;

      if (taskStack.classList.contains('layout-grid') && !optionBtn && !editBtn && !deleteBtn && !e.target.closest('.checkbox-btn')) {
        scrollToPill(activeTask, 'smooth');
      }

      if (optionBtn) {
        const action = optionBtn.getAttribute('data-action');
        activeTask.dataset.status = action;
        
        if (action === 'tick') {
          playPopSound('complete');
          if (typeof confetti === 'function') {
            confetti({ particleCount: 75, spread: 60, origin: { y: 0.6 } });
          }
        } else {
          playPopSound('pop');
        }

        addToArchive(activeTask.querySelector('.task-text').textContent, action);
        taskStack.appendChild(activeTask);
        updateStackOrder();
        return;
      }

      if (editBtn) {
        const textSpan = activeTask.querySelector('.task-text');
        if (textSpan) {
          makeTaskTextEditable(textSpan);
        }
        return;
      }

      if (deleteBtn) {
        playPopSound('pop');
        activeTask.style.transform = 'scale(0.8) translateY(-50px)';
        activeTask.style.opacity = '0';
        setTimeout(() => { activeTask.remove(); updateStackOrder(); }, 300);
        return;
      }
    });
  }

  if (resetBoardBtn) {
    resetBoardBtn.addEventListener('click', () => {
      playPopSound('complete');
      if (taskStack) taskStack.innerHTML = '';
      if (cleanBanner) cleanBanner.classList.remove('visible');
      localStorage.removeItem('form_tasks');
      loadTasksFromStorage();
    });
  }

  if (fabAdd) {
    fabAdd.addEventListener('click', () => {
      createNewTask("New Task");
    });
  }

  updateStreak();
  applyLayout(savedLayout);
  loadTasksFromStorage();
});