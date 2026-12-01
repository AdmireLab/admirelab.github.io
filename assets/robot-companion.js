(() => {
  'use strict';

  if (document.querySelector('[data-robot-companion]')) return;
  const root = document.createElement('aside');
  root.className = 'robot-companion';
  root.dataset.robotCompanion = '';
  root.setAttribute('aria-label', 'ADMIRE robot companion');
  root.innerHTML = `
    <div class="robot-companion-bubble" data-robot-message aria-live="polite"></div>
    <div class="robot-companion-stage">
      <div class="robot-companion-ground" aria-hidden="true"><span></span></div>
      <button class="robot-companion-button" type="button" aria-label="Click the robot to say hello; drag to move it">
        <svg class="robot-companion-model" viewBox="0 0 160 190" aria-hidden="true">
          <defs>
            <linearGradient id="robot-shell" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#fff"/><stop offset=".55" stop-color="#e8f4fb"/><stop offset="1" stop-color="#b9d5e5"/></linearGradient>
            <linearGradient id="robot-face" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#173c54"/><stop offset="1" stop-color="#092435"/></linearGradient>
            <radialGradient id="robot-core"><stop stop-color="#c7fbff"/><stop offset=".38" stop-color="#42d2e6"/><stop offset="1" stop-color="#087ca7"/></radialGradient>
          </defs>
          <ellipse class="robot-shadow" cx="80" cy="180" rx="38" ry="7"/>
          <path class="robot-leg robot-leg-left" d="M62 143 L59 163 Q58 168 53 169 L45 171 Q41 172 42 177 Q43 180 48 180 H67 Q72 179 72 174 L76 148"/>
          <path class="robot-leg robot-leg-right" d="M98 143 L101 163 Q102 168 107 169 L115 171 Q119 172 118 177 Q117 180 112 180 H93 Q88 179 88 174 L84 148"/>
          <path class="robot-limb-joint" d="M56 163 H69 M91 163 H104"/>
          <path class="robot-arm robot-arm-left" d="M47 91 Q34 91 30 104 L25 124"/>
          <path class="robot-arm robot-arm-right" d="M113 91 Q126 91 130 104 L135 122"/>
          <circle class="robot-joint" cx="30" cy="103" r="7"/><circle class="robot-joint" cx="130" cy="103" r="7"/>
          <path class="robot-forearm" d="M25 124 L22 135 M135 122 L140 133"/>
          <path class="robot-hand robot-hand-left" d="M22 134 L17 137 M22 134 L22 141 M22 134 L27 138"/>
          <path class="robot-hand robot-hand-right" d="M140 132 L136 137 M140 132 L142 139 M140 132 L146 135"/>
          <path class="robot-torso" d="M55 82 Q52 78 58 77 H102 Q108 78 105 82 L116 95 Q120 100 118 108 L111 145 Q110 151 104 151 H56 Q50 151 49 145 L42 108 Q40 100 44 95 Z"/>
          <path class="robot-panel-highlight" d="M55 87 Q80 92 105 87"/>
          <rect class="robot-chest" x="63" y="101" width="34" height="34" rx="11"/>
          <circle class="robot-core-ring" cx="80" cy="118" r="10"/><circle class="robot-status-light" cx="80" cy="118" r="5"/>
          <circle class="robot-indicator" cx="55" cy="119" r="2.3"/><circle class="robot-indicator" cx="105" cy="119" r="2.3"/>
          <path class="robot-neck" d="M71 78 V72 Q71 68 75 68 H85 Q89 68 89 72 V78"/>
          <g class="robot-head-group">
            <path class="robot-antenna" d="M80 26 V17"/><circle class="robot-antenna-tip" cx="80" cy="13" r="5"/>
            <path class="robot-head" d="M40 37 Q40 27 51 27 H109 Q120 27 120 38 V72 Q120 83 109 83 H51 Q40 83 40 72 Z"/>
            <path class="robot-head-highlight" d="M51 34 Q80 29 109 34"/>
            <rect class="robot-face" x="47" y="39" width="66" height="36" rx="14"/>
            <path class="robot-eye" d="M62 51 Q66 46 70 51 V57 Q66 62 62 57 Z"/><path class="robot-eye" d="M90 51 Q94 46 98 51 V57 Q94 62 90 57 Z"/>
            <path class="robot-cheek" d="M53 62 H57 M103 62 H107"/><path class="robot-mouth" d="M69 64 Q80 73 91 64"/>
            <path class="robot-ear" d="M40 45 H34 Q29 45 29 50 V59 Q29 64 35 64 H40 M120 45 H126 Q131 45 131 50 V59 Q131 64 125 64 H120"/>
          </g>
        </svg><span class="robot-companion-hint" aria-hidden="true">HI!</span>
      </button>
      <button class="robot-companion-toggle" type="button" aria-pressed="false" aria-label="Put the robot to sleep" title="Put the robot to sleep">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg>
      </button>
    </div>`;
  document.body.append(root);

  const robotButton = root.querySelector('.robot-companion-button');
  const toggle = root.querySelector('.robot-companion-toggle');
  const message = root.querySelector('[data-robot-message]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const greetings = ['你好！我是 ADMIRE 的小机器人，点我打个招呼。', '你好，很高兴见到你！', '嘿！欢迎来到 ADMIRE。'];
  let greetingIndex = 0;
  let dragStart;
  let dragged = false;
  let messageSource = greetings[0];
  let idleTimer;
  let idleActionTimer;
  const translate = source => window.AdmireI18n?.t(source) || source;

  function clearIdleAction() {
    window.clearTimeout(idleTimer);
    window.clearTimeout(idleActionTimer);
    root.classList.remove('is-idle-blink', 'is-curious', 'is-waving');
  }

  function scheduleIdleAction(delay = 5000 + Math.random() * 9000) {
    window.clearTimeout(idleTimer);
    if (root.classList.contains('is-asleep') || reduceMotion.matches) return;
    idleTimer = window.setTimeout(() => {
      if (document.hidden || root.matches(':hover') || root.classList.contains('is-dragging')) {
        scheduleIdleAction();
        return;
      }
      const actions = [
        { name: 'is-idle-blink', duration: 500 },
        { name: 'is-idle-blink', duration: 500 },
        { name: 'is-curious', duration: 950 },
        { name: 'is-waving', duration: 1350 }
      ];
      const action = actions[Math.floor(Math.random() * actions.length)];
      root.classList.add(action.name);
      idleActionTimer = window.setTimeout(() => {
        root.classList.remove(action.name);
        scheduleIdleAction();
      }, action.duration);
    }, delay);
  }

  function updateCopy() {
    message.textContent = translate(messageSource);
    const asleep = root.classList.contains('is-asleep');
    const label = asleep ? '唤醒机器人' : '让机器人睡觉';
    toggle.setAttribute('aria-label', translate(label));
    toggle.title = translate(label);
  }

  function setSleeping(asleep) {
    root.classList.toggle('is-asleep', asleep);
    toggle.setAttribute('aria-pressed', String(asleep));
    robotButton.tabIndex = asleep ? -1 : 0;
    robotButton.setAttribute('aria-hidden', String(asleep));
    messageSource = asleep ? '机器人正在地洞里睡觉。点击唤醒。' : greetings[0];
    try { localStorage.setItem('admireRobotSleeping', String(asleep)); } catch {}
    updateCopy();
    if (asleep) clearIdleAction();
    else scheduleIdleAction();
  }

  try { setSleeping(localStorage.getItem('admireRobotSleeping') === 'true'); }
  catch { setSleeping(false); }

  toggle.addEventListener('click', () => setSleeping(!root.classList.contains('is-asleep')));
  robotButton.addEventListener('pointerdown', event => {
    if (root.classList.contains('is-asleep') || (event.button !== 0 && event.pointerType === 'mouse')) return;
    clearIdleAction();
    const bounds = root.getBoundingClientRect();
    dragStart = { x: event.clientX, y: event.clientY, left: bounds.left, top: bounds.top, pointerId: event.pointerId };
    robotButton.setPointerCapture(event.pointerId);
  });
  robotButton.addEventListener('pointermove', event => {
    if (!dragStart || event.pointerId !== dragStart.pointerId) return;
    const dx = event.clientX - dragStart.x;
    const dy = event.clientY - dragStart.y;
    if (!dragged && Math.hypot(dx, dy) > 6) {
      dragged = true;
      root.classList.add('is-dragging');
    }
    if (!dragged) return;
    const bounds = root.getBoundingClientRect();
    const left = Math.max(8, Math.min(window.innerWidth - bounds.width - 8, dragStart.left + dx));
    const top = Math.max(8, Math.min(window.innerHeight - bounds.height - 8, dragStart.top + dy));
    root.style.left = `${left}px`;
    root.style.top = `${top}px`;
    root.style.right = 'auto';
    root.style.bottom = 'auto';
    try { localStorage.setItem('admireRobotPosition', JSON.stringify({ left, top })); } catch {}
  });
  const finishDrag = event => {
    if (!dragStart || event.pointerId !== dragStart.pointerId) return;
    dragStart = undefined;
    root.classList.remove('is-dragging');
    scheduleIdleAction();
  };
  robotButton.addEventListener('pointerup', finishDrag);
  robotButton.addEventListener('pointercancel', finishDrag);
  robotButton.addEventListener('click', event => {
    if (dragged) {
      event.preventDefault();
      dragged = false;
      return;
    }
    greetingIndex = (greetingIndex + 1) % greetings.length;
    clearIdleAction();
    messageSource = greetings[greetingIndex];
    updateCopy();
    root.classList.remove('is-waving', 'is-smiling');
    void root.offsetWidth;
    root.classList.add(greetingIndex === 2 ? 'is-waving' : 'is-smiling');
    if (!reduceMotion.matches) window.setTimeout(() => root.classList.remove('is-waving', 'is-smiling'), 1300);
    scheduleIdleAction(7000 + Math.random() * 8000);
  });
  document.addEventListener('admire:languagechange', updateCopy);
  reduceMotion.addEventListener?.('change', event => {
    if (event.matches) clearIdleAction();
    else scheduleIdleAction();
  });

  try {
    const saved = JSON.parse(localStorage.getItem('admireRobotPosition') || 'null');
    if (saved && Number.isFinite(saved.left) && Number.isFinite(saved.top)) {
      const bounds = root.getBoundingClientRect();
      root.style.left = `${Math.max(8, Math.min(window.innerWidth - bounds.width - 8, saved.left))}px`;
      root.style.top = `${Math.max(8, Math.min(window.innerHeight - bounds.height - 8, saved.top))}px`;
      root.style.right = 'auto';
      root.style.bottom = 'auto';
    }
  } catch {}
})();
