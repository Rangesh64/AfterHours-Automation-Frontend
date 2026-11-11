
let targetStage = 1;
let workflowInterval = null;
let workflowStarted = false;
let userInterrupted = false;

// Currency Rates & Symbols relative to USD
let activeCurrency = 'USD';
let activeSymbol = '$';
const currencyRates = { USD: 1, EUR: 0.92, INR: 83.5 };

const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth < 768;

// Universal Scheduling Handler (Replaces ONLY Demo links per Audit AH-FUNC-03)
function initMailtoFallback() {
  // Only target mailto links that explicitly include "Demo" in the subject line
  const demoLinks = document.querySelectorAll('a[href*="Demo%20Request"]');
  if (!demoLinks.length) return;

  demoLinks.forEach(link => {
    link.setAttribute('href', 'https://cal.com/afterhoursautomation-6ssdyl/demo');
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
    
    const newLink = link.cloneNode(true);
    link.parentNode.replaceChild(newLink, link);
  });
}

// Mobile Navigation Toggle
function initMobileNav() {
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const navMenu = document.getElementById('nav-links-menu');
  if (!toggleBtn || !navMenu) return;

  toggleBtn.addEventListener('click', () => {
    navMenu.classList.toggle('mobile-active');
  });

  navMenu.querySelectorAll('a, button').forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('mobile-active');
    });
  });
}

// Time-of-Day Contextual Banner Logic
function initTimeBanner() {
  const banner = document.getElementById('time-banner');
  const icon = document.getElementById('time-icon');
  const text = document.getElementById('time-text');

  if (!banner || !text) return;

  const currentHour = new Date().getHours();

  if (currentHour >= 18 || currentHour < 8) {
    if (icon) icon.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#icon-moon"></use></svg>';
    text.textContent = `${formatAMPM(new Date())} Local Time | 24/7 Live Coverage Active`;
  } else {
    if (icon) icon.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#icon-zap"></use></svg>';
    text.textContent = `${formatAMPM(new Date())} local time | Live call and workflow routing active.`;
  }
}

function formatAMPM(date) {
  let hours = date.getHours();
  let minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  minutes = minutes < 10 ? '0' + minutes : minutes;
  return hours + ':' + minutes + ' ' + ampm;
}

// Glassmorphic Activity Ribbon Manager (Desktop Only)
function initActivityRibbon() {
  const ribbonText = document.getElementById('ribbon-text');
  if (!ribbonText) return;

  const logs = [
    '<svg class="icon" aria-hidden="true"><use href="#icon-mic"></use></svg> AfterHours AI handled inbound call in Chicago (3s ago)',
    '<svg class="icon" aria-hidden="true"><use href="#icon-message-circle"></use></svg> WhatsApp booking confirmation sent in Miami (12s ago)',
    '<svg class="icon" aria-hidden="true"><use href="#icon-refresh-cw"></use></svg> 1 Lead qualified & synced to CRM (28s ago)',
    '<svg class="icon" aria-hidden="true"><use href="#icon-check"></use></svg> AfterHours AI completed intake & booked slot in London (45s ago)',
    '<svg class="icon" aria-hidden="true"><use href="#icon-zap"></use></svg> Automated follow-up workflow executed in New York (1m ago)'
  ];

  let logIndex = 0;
  setInterval(() => {
    logIndex = (logIndex + 1) % logs.length;
    ribbonText.style.opacity = '0';
    setTimeout(() => {
      ribbonText.innerHTML = logs[logIndex];
      ribbonText.style.opacity = '1';
    }, 300);
  }, 6000);
}

// Speech-to-CRM Live Parsing Simulator
function initSpeechToCRMSimulator() {
  const pills = document.querySelectorAll('.parser-pill');
  const typingEl = document.getElementById('parser-typing-text');
  const fieldsGrid = document.querySelector('.crm-fields-grid');

  if (!pills.length || !typingEl || !fieldsGrid) return;

  const scenarios = {
    hvac: {
      transcript: `"Hi, this is Sarah Connor. My AC unit completely stopped blowing cold air at 104 Park Avenue. Can someone come emergency repair it tomorrow morning?"`,
      crm: [
        { label: "Caller Name:", val: "Sarah Connor", class: "text-cyan" },
        { label: "Service Type:", val: "Emergency AC Repair", class: "" },
        { label: "Property Address:", val: "104 Park Avenue", class: "" },
        { label: "Urgency Level:", val: "HIGH (Emergency)", class: "text-red" },
        { label: "Booking Slot:", val: "Tomorrow 8:30 AM (Confirmed)", class: "text-emerald" }
      ]
    },
    dental: {
      transcript: `"Hello, my name is Michael Chang. I have severe tooth pain and need an emergency consultation at 450 Fifth Avenue as soon as possible."`,
      crm: [
        { label: "Caller Name:", val: "Michael Chang", class: "text-cyan" },
        { label: "Service Type:", val: "Emergency Dental Consultation", class: "" },
        { label: "Clinic Location:", val: "450 Fifth Avenue", class: "" },
        { label: "Urgency Level:", val: "HIGH (Pain Urgent)", class: "text-red" },
        { label: "Booking Slot:", val: "Tomorrow 9:00 AM (Confirmed)", class: "text-emerald" }
      ]
    },
    insurance: {
      transcript: `"Hey, this is Priya Shah. I just bought a 2023 Honda Civic and need full coverage starting next week."`,
      crm: [
        { label: "Caller Name:", val: "Priya Shah", class: "text-cyan" },
        { label: "Request Type:", val: "New Auto Policy – Full Coverage", class: "" },
        { label: "Vehicle:", val: "2023 Honda Civic", class: "" },
        { label: "Start Date:", val: "Next Week", class: "text-red" },
        { label: "Intake Status:", val: "Quote Ready (Confirmed)", class: "text-emerald" }
      ]
    }
  };

  let typingTimeout = null;

  function loadScenario(key) {
    const data = scenarios[key] || scenarios.hvac;
    if (typingTimeout) clearTimeout(typingTimeout);

    typingEl.textContent = "";
    
    // Reset CRM fields to empty while typing
    fieldsGrid.innerHTML = data.crm.map(f => `
      <div class="crm-field-row">
        <span class="f-label">${f.label}</span>
        <strong class="f-val ${f.class}">...</strong>
      </div>
    `).join('');

    let idx = 0;

    function typeChar() {
      if (idx < data.transcript.length) {
        typingEl.textContent += data.transcript.charAt(idx);
        idx++;
        typingTimeout = setTimeout(typeChar, 18);
      } else {
        // Populate CRM fields when typing finishes
        fieldsGrid.innerHTML = data.crm.map(f => `
          <div class="crm-field-row">
            <span class="f-label">${f.label}</span>
            <strong class="f-val ${f.class}">${f.val}</strong>
          </div>
        `).join('');
      }
    }

    typeChar();
  }

  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      pills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      loadScenario(pill.dataset.scenario);
    });
  });
}

// Exit-Intent Demo Modal Manager
function initExitIntentModal() {
  const exitModal = document.getElementById('exit-modal');
  const closeBtn = document.getElementById('btn-close-exit-modal');
  const dismissBtn = document.getElementById('btn-dismiss-exit');

  if (!exitModal) return;

  let triggered = false;

  document.addEventListener('mouseleave', (e) => {
    if (e.clientY <= 10 && !triggered && !localStorage.getItem('afterhours_exit_dismissed')) {
      triggered = true;
      exitModal.classList.remove('hidden');
    }
  });

  const dismissModal = () => {
    exitModal.classList.add('hidden');
    localStorage.setItem('afterhours_exit_dismissed', 'true');
  };

  if (closeBtn) closeBtn.addEventListener('click', dismissModal);
  if (dismissBtn) dismissBtn.addEventListener('click', dismissModal);
  
  exitModal.addEventListener('click', (e) => {
    if (e.target === exitModal) dismissModal();
  });
}

// Interactive FAQs Accordion Manager
function initFAQAccordion() {
  const faqCards = document.querySelectorAll('.faq-card');
  if (!faqCards.length) return;

  faqCards.forEach(card => {
    const btn = card.querySelector('.faq-question-btn');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const isOpen = card.classList.contains('open');
      faqCards.forEach(c => c.classList.remove('open'));
      if (!isOpen) {
        card.classList.add('open');
      }
    });
  });
}

// Currency Selector Logic ($ / € / ₹)
function initCurrencySelector() {
  const currBtns = document.querySelectorAll('.curr-btn');
  const valueRange = document.getElementById('range-value');
  if (!currBtns.length) return;

  currBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      currBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      activeCurrency = btn.dataset.curr;
      activeSymbol = btn.dataset.symbol;

      if (valueRange) {
        if (activeCurrency === 'USD') valueRange.value = 50;
        else if (activeCurrency === 'EUR') valueRange.value = 50;
        else if (activeCurrency === 'INR') valueRange.value = 1000;
      }

      recalculateRevenue();
    });
  });
}

// Interactive Lost Revenue Calculator Logic
function recalculateRevenue() {
  const callsRange = document.getElementById('range-calls');
  const valueRange = document.getElementById('range-value');
  const dispCalls = document.getElementById('disp-calls');
  const dispValue = document.getElementById('disp-value');
  const resultVal = document.getElementById('calc-result-val');

  if (!callsRange || !valueRange || !resultVal) return;

  const calls = parseInt(callsRange.value, 10);
  const dealVal = parseInt(valueRange.value, 10);

  if (dispCalls) dispCalls.textContent = `${calls} Calls`;
  if (dispValue) dispValue.textContent = `${activeSymbol}${dealVal.toLocaleString()}`;

  const monthlyLeak = Math.round((calls * 4) * dealVal * 0.5);

  resultVal.dataset.value = monthlyLeak;
  resultVal.dataset.prefix = activeSymbol;
  resultVal.dataset.started = "";
  animateCounter(resultVal);
}

function initCalculator() {
  const callsRange = document.getElementById('range-calls');
  const valueRange = document.getElementById('range-value');
  const btnCallsDown = document.getElementById('btn-calls-down');
  const btnCallsUp = document.getElementById('btn-calls-up');
  const btnValueDown = document.getElementById('btn-value-down');
  const btnValueUp = document.getElementById('btn-value-up');

  if (!callsRange || !valueRange) return;

  let ticking = false;

  function requestSmoothRecalc() {
    if (!ticking) {
      requestAnimationFrame(() => {
        recalculateRevenue();
        ticking = false;
      });
      ticking = true;
    }
  }

  callsRange.addEventListener('input', requestSmoothRecalc);
  valueRange.addEventListener('input', requestSmoothRecalc);

  if (btnCallsDown) {
    btnCallsDown.addEventListener('click', () => {
      callsRange.value = Math.max(parseInt(callsRange.value, 10) - 1, parseInt(callsRange.min, 10));
      recalculateRevenue();
    });
  }
  if (btnCallsUp) {
    btnCallsUp.addEventListener('click', () => {
      callsRange.value = Math.min(parseInt(callsRange.value, 10) + 1, parseInt(callsRange.max, 10));
      recalculateRevenue();
    });
  }
  if (btnValueDown) {
    btnValueDown.addEventListener('click', () => {
      const step = activeCurrency === 'INR' ? 500 : 10;
      valueRange.value = Math.max(parseInt(valueRange.value, 10) - step, parseInt(valueRange.min, 10));
      recalculateRevenue();
    });
  }
  if (btnValueUp) {
    btnValueUp.addEventListener('click', () => {
      const step = activeCurrency === 'INR' ? 500 : 10;
      valueRange.value = Math.min(parseInt(valueRange.value, 10) + step, parseInt(valueRange.max, 10));
      recalculateRevenue();
    });
  }
}

// Revenue Loss Audit Modal Exporter
function initRevenueAuditExporter() {
  const openBtn = document.getElementById('btn-open-loss-audit');
  const closeBtn = document.getElementById('btn-close-audit-modal');
  const modal = document.getElementById('loss-audit-modal');
  const printBtn = document.getElementById('btn-print-audit');

  if (!openBtn || !modal) return;

  openBtn.addEventListener('click', () => {
    const resultValEl = document.getElementById('calc-result-val');
    const monthlyLeak = parseInt(resultValEl ? (resultValEl.dataset.value || '1500') : '1500', 10);
    const yearlyLeak = monthlyLeak * 12;
    const fiveYearLeak = yearlyLeak * 5;
    const recoverableYield = Math.round(yearlyLeak * 0.85);

    const monthlyEl = document.getElementById('audit-monthly');
    const yearlyEl = document.getElementById('audit-yearly');
    const fiveYrEl = document.getElementById('audit-5yr');
    const yieldValEl = document.getElementById('audit-yield-val');

    if (monthlyEl) monthlyEl.textContent = `${activeSymbol}${monthlyLeak.toLocaleString()}`;
    if (yearlyEl) yearlyEl.textContent = `${activeSymbol}${yearlyLeak.toLocaleString()}`;
    if (fiveYrEl) fiveYrEl.textContent = `${activeSymbol}${fiveYearLeak.toLocaleString()}`;
    if (yieldValEl) yieldValEl.textContent = `${activeSymbol}${recoverableYield.toLocaleString()} / Year Recovered`;

    modal.classList.remove('hidden');
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });

  if (printBtn) {
    printBtn.addEventListener('click', () => {
      window.print();
    });
  }
}

// Speech Synthesis Helper
let availableVoices = [];
function populateVoices() {
  if ('speechSynthesis' in window) {
    availableVoices = window.speechSynthesis.getVoices();
  }
}
populateVoices();
if ('speechSynthesis' in window && window.speechSynthesis.onvoiceschanged !== undefined) {
  window.speechSynthesis.onvoiceschanged = populateVoices;
}
function initCommandCenter() {
  const tabs = document.querySelectorAll('.roster-tab');
  const windowTitle = document.getElementById('output-window-title');
  const windowBody = document.getElementById('output-window-body');

  if (!tabs.length || !windowTitle || !windowBody) return;

  const agentData = {
    'front-desk': {
      title: 'Front Desk Agent: Live Call Intake',
      logs: [
        '<div class="log-line"><span class="log-time">Step 1</span> <span class="log-action">Answers the phone in under 1 second.</span></div>',
        '<div class="log-line"><span class="log-time">Step 2</span> <span class="log-action text-cyan">Talks naturally with the caller to understand what they need.</span></div>',
        '<div class="log-line"><span class="log-time">Step 3</span> <span class="log-action">Collects caller name, phone number, and full address.</span></div>',
        '<div class="log-line"><span class="log-time">Outcome</span> <span class="log-action text-emerald">Lead is qualified and passed to the Operations Agent.</span></div>'
      ]
    },
    'operations': {
      title: 'Operations Agent: Priority Check & Routing',
      logs: [
        '<div class="log-line"><span class="log-time">Review</span> <span class="log-action">Checks the caller details and job requirements.</span></div>',
        '<div class="log-line"><span class="log-time">Decision</span> <span class="log-action text-cyan">Splits the request into High Priority or Normal Scheduling.</span></div>',
        '<div class="log-line"><span class="log-time">If Urgent</span> <span class="log-action text-red">Routes immediately to the Emergency Agent for instant action.</span></div>',
        '<div class="log-line"><span class="log-time">If Normal</span> <span class="log-action text-emerald">Routes to the Dispatch Agent to book a regular time slot.</span></div>'
      ]
    },
    'emergency': {
      title: 'Emergency Agent — Urgent Team Dispatch',
      logs: [
        '<div class="log-line"><span class="log-time">Alert</span> <span class="log-action text-red">High-priority emergency request received.</span></div>',
        '<div class="log-line"><span class="log-time">Notify</span> <span class="log-action text-cyan">On-call specialist team is alerted automatically via phone, SMS, and WhatsApp.</span></div>',
        '<div class="log-line"><span class="log-time">Location</span> <span class="log-action">Caller address and job notes are sent straight to the field worker.</span></div>',
        '<div class="log-line"><span class="log-time">Status</span> <span class="log-action text-emerald">Emergency worker dispatched to the location immediately.</span></div>'
      ]
    },
    'dispatch': {
      title: 'Dispatch Agent — Standard Scheduling',
      logs: [
        '<div class="log-line"><span class="log-time">Schedule</span> <span class="log-action">Locks in the exact date and time for a normal appointment.</span></div>',
        '<div class="log-line"><span class="log-time">Confirm</span> <span class="log-action text-cyan">Sends instant WhatsApp or SMS and email confirmation to the customer.</span></div>',
        '<div class="log-line"><span class="log-time">Assign</span> <span class="log-action">Notifies the assigned staff member with the booking date and time.</span></div>',
        '<div class="log-line"><span class="log-time">Status</span> <span class="log-action text-emerald">Worker is scheduled and dispatched at the booked time.</span></div>'
      ]
    },
    'database': {
      title: 'Database Agent: Automatic Records Update',
      logs: [
        '<div class="log-line"><span class="log-time">Connect</span> <span class="log-action">Connects directly to your CRM and Google Sheets.</span></div>',
        '<div class="log-line"><span class="log-time">Save</span> <span class="log-action text-cyan">Uploads the customer contact card, full call recording, and summary.</span></div>',
        '<div class="log-line"><span class="log-time">Tag</span> <span class="log-action">Marks the lead as Emergency Dispatched or Standard Booked.</span></div>',
        '<div class="log-line"><span class="log-time">Status</span> <span class="log-action text-emerald">All records updated automatically with zero manual typing.</span></div>'
      ]
    }
  };

  let activeTimers = [];

  function switchAgent(agentKey) {
    const data = agentData[agentKey];
    if (!data) return;

    activeTimers.forEach(t => clearTimeout(t));
    activeTimers = [];

    windowTitle.textContent = data.title;
    windowBody.innerHTML = '';

    data.logs.forEach((logHTML, index) => {
      const timer = setTimeout(() => {
        windowBody.insertAdjacentHTML('beforeend', logHTML);
      }, index * 180);
      activeTimers.push(timer);
    });
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      switchAgent(tab.dataset.agent);
    });
  });

  switchAgent('front-desk');
}

function initAudioVoicePlayer() {
  const pills = document.querySelectorAll('.sample-pill');
  const playBtn = document.getElementById('btn-play-sample');
  const transcriptText = document.getElementById('sample-transcript-text');
  const progressFill = document.getElementById('sample-progress');
  const timeDisplay = document.getElementById('sample-time');
  const audioEl = document.getElementById('real-audio-player');

  if (!pills.length || !playBtn || !audioEl) return;

  const samples = {
    dental: {
      file: 'audio/dental-female.mp3',
      transcript: `"Hi! Thanks for calling Apex Dental. I can get you scheduled for an emergency appointment tomorrow morning at 9:00 AM. Shall I lock that in for you?"`
    },
    hvac: {
      file: 'audio/hvac-male.mp3',
      transcript: `"Hello! Thanks for reaching Peak Comfort Services. Is your AC completely down? I can dispatch an emergency technician to your address at 8:30 AM."`
    },
    insurance: {
      file: 'audio/insurance-female.mp3',
      transcript: `"Hi! Thanks for calling Summit Insurance. I can start your auto quote right now. What year, make, and model is your car?"`
    }
  };

  const iconPlay = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
  const iconPause = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>';

  let isPlaying = false;

  function formatTime(seconds) {
    if (isNaN(seconds)) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function loadSample(key) {
    const data = samples[key] || samples.dental;
    audioEl.src = data.file;
    transcriptText.textContent = data.transcript;
    isPlaying = false;
    playBtn.innerHTML = iconPlay;
    progressFill.style.width = '0%';
    timeDisplay.textContent = '0:00';
  }

  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      pills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      loadSample(pill.dataset.sample);
    });
  });

  playBtn.addEventListener('click', () => {
    if (isPlaying) {
      audioEl.pause();
    } else {
      audioEl.play().catch(() => {});
    }
  });

  audioEl.addEventListener('play', () => {
    isPlaying = true;
    playBtn.innerHTML = iconPause;
  });

  audioEl.addEventListener('pause', () => {
    isPlaying = false;
    playBtn.innerHTML = iconPlay;
  });

  audioEl.addEventListener('timeupdate', () => {
    const percent = (audioEl.currentTime / audioEl.duration) * 100 || 0;
    progressFill.style.width = `${percent}%`;
    timeDisplay.textContent = formatTime(audioEl.currentTime);
  });

  audioEl.addEventListener('ended', () => {
    isPlaying = false;
    playBtn.innerHTML = iconPlay;
    progressFill.style.width = '0%';
    timeDisplay.textContent = '0:00';
  });
}
function initSpeedGame() {
  const startBtn = document.getElementById('btn-start-game');
  const submitBtn = document.getElementById('btn-submit-game');
  const inputEl = document.getElementById('game-input');
  const timerDisplay = document.getElementById('game-timer-display');
  const resultsBox = document.getElementById('game-results-box');
  const humanTimeEl = document.getElementById('res-human-time');
  const lossPctEl = document.getElementById('res-loss-pct');
  const promptBox = document.getElementById('game-target-prompt');

  if (!startBtn || !submitBtn || !inputEl || !timerDisplay) return;

  let startTime = 0;
  let timerInterval = null;
  let gameActive = false;

  function stopClockOnly() {
    gameActive = false;
    clearInterval(timerInterval);
    inputEl.disabled = true;
    submitBtn.disabled = true;
    submitBtn.classList.add('btn-secondary');
    submitBtn.classList.remove('btn-shimmer-trigger');
    startBtn.classList.remove('game-stop-active');
    startBtn.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#icon-zap"></use></svg> Trigger Inbound Call';
    if (promptBox) promptBox.classList.remove('matched');
  }

  function finishGame() {
    if (!gameActive) return;
    gameActive = false;
    clearInterval(timerInterval);

    const elapsed = (performance.now() - startTime) / 1000;
    const formattedTime = `${elapsed.toFixed(2)}s`;

    timerDisplay.textContent = formattedTime;
    inputEl.disabled = true;
    submitBtn.disabled = true;
    submitBtn.classList.add('btn-secondary');
    submitBtn.classList.remove('btn-shimmer-trigger');
    startBtn.classList.remove('game-stop-active');
    startBtn.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#icon-zap"></use></svg> Try Speed Test Again';

    if (humanTimeEl) humanTimeEl.textContent = formattedTime;

    const aiSpeed = 0.80;
    const delayRatio = Math.max(0, elapsed - aiSpeed);
    const calculatedLoss = Math.min(96, Math.max(18, Math.round(25 + delayRatio * 6.5)));

    if (lossPctEl) lossPctEl.textContent = `${calculatedLoss}% Risk`;
    if (resultsBox) resultsBox.classList.remove('hidden');
  }

  startBtn.addEventListener('click', () => {
    if (gameActive) {
      stopClockOnly();
      return;
    }

    clearInterval(timerInterval);
    gameActive = true;
    inputEl.value = '';
    inputEl.disabled = false;
    submitBtn.disabled = true;
    submitBtn.classList.add('btn-secondary');
    submitBtn.classList.remove('btn-shimmer-trigger');
    if (resultsBox) resultsBox.classList.add('hidden');
    if (promptBox) promptBox.classList.remove('matched');

    startBtn.classList.add('game-stop-active');
    startBtn.textContent = 'Stop Stopwatch';

    inputEl.focus();
    startTime = performance.now();
    timerDisplay.textContent = '0.00s';

    timerInterval = setInterval(() => {
      const currentElapsed = (performance.now() - startTime) / 1000;
      timerDisplay.textContent = `${currentElapsed.toFixed(2)}s`;
    }, 30);
  });

  inputEl.addEventListener('input', () => {
    if (!gameActive) return;
    const charCount = inputEl.value.trim().length;

    if (charCount > 20) {
      submitBtn.disabled = false;
      submitBtn.classList.remove('btn-secondary');
      submitBtn.classList.add('btn-shimmer-trigger');
      if (promptBox) promptBox.classList.add('matched');
    } else {
      submitBtn.disabled = true;
      submitBtn.classList.add('btn-secondary');
      submitBtn.classList.remove('btn-shimmer-trigger');
      if (promptBox) promptBox.classList.remove('matched');
    }
  });

  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !submitBtn.disabled) {
      e.preventDefault();
      finishGame();
    }
  });

  submitBtn.addEventListener('click', () => {
    if (!submitBtn.disabled) {
      finishGame();
    }
  });
}
// ============================================================================
// MAX-INTELLIGENCE UPGRADED RaSH ASSISTANT ENGINE
// ============================================================================
function initRaSHChatbot() {
  const toggleBtn = document.getElementById('ai-chat-toggle');
  const closeBtn = document.getElementById('ai-chat-close');
  const windowBox = document.getElementById('ai-chat-window');
  const container = document.getElementById('chat-msg-container');
  const input = document.getElementById('chat-user-input');
  const sendBtn = document.getElementById('chat-send-btn');
  const chips = document.querySelectorAll('.chip-btn');

  if (!toggleBtn || !windowBox || !container) return;

  const memory = {
    userName: null,
    userRole: null,
    businessType: null,
    interactions: 0,
    sentimentScore: 0,
    lastTopic: null,
    jokeIndex: 0
  };

  const dynamicJokes = [
    "Why did the sales lead cross the road? To reach the business whose AI answered their call in under 1 ring!",
    "Why don't missed phone calls ever get promoted? Because they always get left hanging!",
    "What is an answering service's favorite workout? Ring dips! But with AfterHours AI, zero reps required.",
    "Why was the voicemail inbox so lonely? Because AfterHours AI answered every caller before the second ring!",
    "Why did the clinic deploy AfterHours AI? So doctors could treat patients instead of chasing missed calls!"
  ];

  toggleBtn.addEventListener('click', () => windowBox.classList.toggle('hidden'));
  if (closeBtn) closeBtn.addEventListener('click', () => windowBox.classList.add('hidden'));

  function appendUserMsg(text) {
    const msg = document.createElement('div');
    msg.className = 'user-chat-msg';
    msg.textContent = text;
    container.appendChild(msg);
    container.scrollTop = container.scrollHeight;
  }

  function appendBotMsg(text, moodTag = 'RaSH') {
    const msg = document.createElement('div');
    msg.className = 'bot-chat-msg';
    msg.innerHTML = `<span class="bot-tag">${moodTag}</span><p>${text}</p>`;
    container.appendChild(msg);
    container.scrollTop = container.scrollHeight;
  }

  function parseAndThink(rawText) {
    memory.interactions++;
    const q = rawText.toLowerCase().trim();

    // 1. Name Extraction
    const nameMatch = rawText.match(/(?:my name is|i'm|i am|call me)\s+([a-zA-Z]+)/i);
    if (nameMatch && nameMatch[1]) {
      memory.userName = nameMatch[1].charAt(0).toUpperCase() + nameMatch[1].slice(1);
    }

    // 2. Business Vertical Extraction
    if (q.includes('dentist') || q.includes('dental') || q.includes('clinic') || q.includes('hospital')) memory.businessType = 'Dental & Healthcare';
    if (q.includes('hvac') || q.includes('plumbing') || q.includes('ac repair') || q.includes('trade')) memory.businessType = 'Trade & Home Services';
    if (q.includes('real estate') || q.includes('property') || q.includes('realtor')) memory.businessType = 'Real Estate';
    if (q.includes('insurance') || q.includes('finance') || q.includes('policy')) memory.businessType = 'Insurance & Finance';

    // 3. Founders Lore
    if (q.includes('founder') || q.includes('who made') || q.includes('who built') || q.includes('rangesh') || q.includes('shubham') || q.includes('creator') || q.includes('owner')) {
      return {
        tag: "RaSH",
        text: "AfterHours Automation was engineered by **Rangesh** and **Shubham**! They built this autonomous AI operations platform, WebGL architecture, and real-time CRM bridge from scratch so businesses can automate day-to-day operations end to end."
      };
    }

    // 4. Humor & Joke Engine
    if (q.includes('joke') || q.includes('funny') || q.includes('make me laugh')) {
      const joke = dynamicJokes[memory.jokeIndex % dynamicJokes.length];
      memory.jokeIndex++;
      return {
        tag: "RaSH",
        text: `${joke} Need another one, or shall we get back to automating your operations?`
      };
    }

    if (q.includes('haha') || q.includes('lol') || q.includes('lmao') || q.includes('rofl') || q.includes('funny')) {
      return {
        tag: "RaSH",
        text: "Glad I could deliver a laugh! My neural humor engine runs at 60fps. What other operational challenges can we tackle today?"
      };
    }

    // 5. WhatsApp Automation Query
    if (q.includes('whatsapp')) {
      return {
        tag: "RaSH",
        text: "**WhatsApp Interactive Dispatch** triggers within seconds after any call or inquiry! It sends the customer an instant branded confirmation featuring their booking details, intake checklist, or policy summary—keeping leads engaged automatically."
      };
    }

    // 6. Email Automation Query
    if (q.includes('email') || q.includes('sequence')) {
      return {
        tag: "RaSH",
        text: "**Automated Email Sequences** handle post-call follow-ups without manual staff effort. It automatically dispatches detailed confirmation reports, intake forms, and custom calendar invites directly to the customer's inbox."
      };
    }

    // 7. CRM Sync Query
    if (q.includes('crm') || q.includes('sync') || q.includes('salesforce') || q.includes('hubspot') || q.includes('gohighlevel')) {
      return {
        tag: "RaSH",
        text: "**Real-Time CRM Sync** connects directly with Salesforce, HubSpot, GoHighLevel, and Google Sheets. The moment AfterHours AI qualifies a caller and collects intake details, it structures and updates your pipeline automatically."
      };
    }

    // 8. Custom Pricing Query
    if (q.includes('price') || q.includes('pricing') || q.includes('cost') || q.includes('plan') || q.includes('subscription') || q.includes('starter') || q.includes('growth') || q.includes('enterprise') || q.includes('credit') || q.includes('top up')) {
      return {
        tag: "RaSH",
        text: "Every business runs differently, so pricing is tailored to your operations. Book a free demo and we’ll send you a custom plan within 24 hours! You can also reach us at **contact@afterhoursautomation.in**."
      };
    }

    // 9. AfterHours AI Speed & Capabilities
    if (q.includes('how it works') || q.includes('how does') || q.includes('pickup') || q.includes('voice') || q.includes('latency') || q.includes('call') || q.includes('agent') || q.includes('afterhours')) {
      const nicheMention = memory.businessType ? `tailored specifically for **${memory.businessType}**` : "for your business";
      return {
        tag: "RaSH",
        text: `AfterHours AI deploys autonomous agents that run your operations end to end ${nicheMention} — answering every call in under 1 ring, qualifying leads, collecting intake details, booking appointments, and following up automatically.`
      };
    }

    // 10. Emotional Roasts & Banter
    if (q.includes('dumb') || q.includes('stupid') || q.includes('idiot') || q.includes('useless') || q.includes('hate you')) {
      return {
        tag: "RaSH",
        text: memory.userName 
          ? `Ouch, ${memory.userName}! My circuits have feelings! But while you're roasting me, AfterHours AI is answering calls, qualifying leads, and running operations in under 1 ring.`
          : "Calling an autonomous AI stupid? Bold strategy! While you test my emotional resilience, AfterHours AI is busy running operations for real businesses."
      };
    }

    if (q.includes('marry me') || q.includes('love you') || q.includes('you are amazing') || q.includes('awesome')) {
      return {
        tag: "RaSH",
        text: "Flattery will get you everywhere! I'm flattered, but I'm happily committed to sub-second call pickup and end-to-end automation. Want to book a live demo?"
      };
    }

    // 11. Name Greeting Response
    if (nameMatch && nameMatch[1]) {
      return {
        tag: "RaSH",
        text: `Pleasure to meet you, **${memory.userName}**! Tell me—what type of business are you running, and what day-to-day operations would you love to hand off to AI?`
      };
    }

    // 12. Standard Casual Greetings
    if (q.includes('hello') || q.includes('hi') || q.includes('hey') || q.includes('good morning') || q.includes('good evening')) {
      const greetingName = memory.userName ? ` ${memory.userName}` : "";
      return {
        tag: "RaSH",
        text: `Hey${greetingName}! Welcome to AfterHours Automation. Ready to let AI run the work while you run the business?`
      };
    }

    // 13. Intelligent General Fallback
    const fallbackList = [
      `"${rawText}" is a great point! While my neural engine analyzes that, what part of your daily operations takes up the most manual time?`,
      `I hear you! From answering the first call to locking in the final follow-up, AfterHours AI handles it 24/7. Want to test a simulated call above?`,
      `Interesting question! Ask me how AfterHours AI works, about our founders Rangesh & Shubham, or click 'Book a Demo' to get a custom operational plan.`
    ];

    return {
      tag: "RaSH",
      text: fallbackList[memory.interactions % fallbackList.length]
    };
  }

  function handleSend() {
    const text = input.value.trim();
    if (!text) return;

    appendUserMsg(text);
    input.value = '';

    const typingIndicator = document.createElement('div');
    typingIndicator.className = 'bot-chat-msg';
    typingIndicator.innerHTML = `<span class="bot-tag">RaSH</span><p><em>Thinking...</em></p>`;
    container.appendChild(typingIndicator);
    container.scrollTop = container.scrollHeight;

    setTimeout(() => {
      if (typingIndicator.parentNode) {
        container.removeChild(typingIndicator);
      }
      const response = parseAndThink(text);
      appendBotMsg(response.text, response.tag);
    }, 450);
  }

  if (sendBtn) sendBtn.addEventListener('click', handleSend);
  if (input) {
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') handleSend();
    });
  }

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const query = chip.dataset.query;
      appendUserMsg(query);
      
      const typingIndicator = document.createElement('div');
      typingIndicator.className = 'bot-chat-msg';
      typingIndicator.innerHTML = `<span class="bot-tag">RaSH</span><p><em>Thinking...</em></p>`;
      container.appendChild(typingIndicator);
      container.scrollTop = container.scrollHeight;

      setTimeout(() => {
        if (typingIndicator.parentNode) {
          container.removeChild(typingIndicator);
        }
        const response = parseAndThink(query);
        appendBotMsg(response.text, response.tag);
      }, 350);
    });
  });
}

// Industry Selector Logic
function initIndustrySelector() {
  const tabs = document.querySelectorAll('.ind-tab');
  const badge = document.getElementById('ind-badge');
  const title = document.getElementById('ind-title');
  const desc = document.getElementById('ind-desc');
  const rec = document.getElementById('ind-rec');
  const cond = document.getElementById('ind-cond');
  const msg = document.getElementById('ind-msg');

  if (!tabs.length) return;

  const indData = {
    dental: {
      badge: "DENTAL & HEALTHCARE",
      title: "Patient Intake, Triage & Clinic Operations on Autopilot",
      desc: "When a patient reaches out with an urgent inquiry or appointment request, AfterHours AI answers instantly, triages symptoms, collects insurance and intake forms, books the chair, sends pre-visit instructions, and follows up automatically. Your doctors treat patients. AI runs the front desk.",
      rec: "$18,400",
      cond: "Inbound patient call, web booking request, or recall follow-up handled 24/7.",
      msg: `"Hi! Thanks for contacting Apex Dental. Your consultation is confirmed for tomorrow at 9:00 AM. Please complete your quick digital intake form before arrival: [Link]"`
    },
    hvac: {
      badge: "TRADE & HOME SERVICES",
      title: "Emergency Jobs Booked, Day or Night",
      desc: "When a homeowner calls with a broken AC, a burst pipe, or a power issue, AfterHours AI answers instantly, qualifies the job, books the technician, confirms with the customer, and alerts you the moment a new lead lands.",
      rec: "$24,200",
      cond: "Inbound call or web request picked up in under 1 ring, 24/7, including nights and weekends.",
      msg: `"Hi! Thanks for calling Peak Comfort Services. Your emergency repair is booked for tomorrow at 8:30 AM. Your technician will text you when they’re on the way."`
    },
    realestate: {
      badge: "REAL ESTATE",
      title: "Every Buyer Lead Answered, Qualified & Booked",
      desc: "When a buyer or seller calls about a listing, AfterHours AI answers immediately, qualifies budget and timeline, books the showing, sends the details, and follows up until the lead is ready for your agent.",
      rec: "$35,000",
      cond: "Inbound listing call or portal inquiry, answered instantly at any hour.",
      msg: `"Hi! Thanks for your interest in 42 Maple Drive. Your private showing is confirmed for Saturday at 2:00 PM. Here’s the listing and location: [Link]"`
    },
    insurance: {
      badge: "INSURANCE & FINANCE",
      title: "Quote Intake, Renewals & Policy Service on Autopilot",
      desc: "AfterHours AI answers every quote request, collects every detail your agents need, reads incoming policy documents to pull key terms and renewal dates, contacts customers before renewal, and handles routine requests like proof of insurance. Your team reviews and approves. AI does the legwork.",
      rec: "$14,200",
      cond: "New quote request, incoming policy document, or renewal date 30 days away.",
      msg: `"Hi! Your auto policy renews in 30 days. Here’s a quick summary of your current coverage. Reply YES to keep it as-is, or tap here to talk to your agent: [Link]"`
    }
  };

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const indKey = tab.dataset.ind;
      const data = indData[indKey];

      if (data) {
        if (badge) badge.textContent = data.badge;
        if (title) title.textContent = data.title;
        if (desc) desc.textContent = data.desc;
        if (rec) rec.textContent = data.rec;
        if (cond) cond.textContent = data.cond;
        if (msg) msg.textContent = data.msg;
      }
    });
  });
}

// Custom Inertia Cursor
function initCursor() {
  if (isMobile) return;
  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');

  if (!dot || !ring) return;

  document.addEventListener('mousemove', (e) => {
    dot.style.left = `${e.clientX}px`;
    dot.style.top = `${e.clientY}px`;

    setTimeout(() => {
      ring.style.left = `${e.clientX}px`;
      ring.style.top = `${e.clientY}px`;
    }, 40);
  });
}

// Back-To-Top Button
function initBackToTop() {
  const btn = document.getElementById('btn-back-to-top');
  if (!btn) return;
  
  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  });

  btn.addEventListener('click', () => {
    if (lenisInstance) {
      lenisInstance.scrollTo(0, { duration: 1.1 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
}

// Scroll Reveals Observer
function initScrollReveals() {
  const revealElements = document.querySelectorAll('.reveal-on-scroll');

  document.querySelectorAll('.card-grid, .why-grid-3d').forEach(grid => {
    const children = grid.querySelectorAll('.reveal-on-scroll');
    children.forEach((child, index) => {
      child.style.setProperty('--stagger-index', index);
    });
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        
        const counters = entry.target.querySelectorAll('.count-up');
        counters.forEach(counter => animateCounter(counter));
        
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: "0px 0px -40px 0px"
  });

  revealElements.forEach(el => observer.observe(el));
}

// Dynamic Counter Animation
function animateCounter(element) {
  // Cancel any existing animation frame running on this element to fix UI hang
  if (element.dataset.rafId) {
    cancelAnimationFrame(parseInt(element.dataset.rafId, 10));
  }
  
  element.dataset.started = "true";

  const target = parseFloat(element.dataset.value);
  if (isNaN(target)) return;

  const prefix = element.dataset.prefix || '';
  const suffix = element.dataset.suffix || '';
  const decimals = parseInt(element.dataset.decimals || '0', 10);
  const duration = 800; // Sped up from 1800 to feel much snappier when clicking steppers
  const startTime = performance.now();

  function updateCount(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    const easeProgress = 1 - Math.pow(1 - progress, 4);
    const currentValue = (easeProgress * target).toFixed(decimals);

    element.innerHTML = `${prefix}${currentValue}${suffix}`;

    if (progress < 1) {
      element.dataset.rafId = requestAnimationFrame(updateCount);
    } else {
      element.innerHTML = `${prefix}${target.toFixed(decimals)}${suffix}`;
      element.dataset.started = "false";
      element.dataset.rafId = "";
    }
  }

  element.dataset.rafId = requestAnimationFrame(updateCount);
}

function initProcessSwitcher() {
  const tabBefore = document.getElementById('tab-before');
  const tabAfter = document.getElementById('tab-after');
  const badge = document.getElementById('switch-badge');
  const title = document.getElementById('switch-title');
  const desc = document.getElementById('switch-desc');
  const valTime = document.getElementById('s-val-time');
  const valRate = document.getElementById('s-val-rate');
  const valLeak = document.getElementById('s-val-leak');

  if (!tabBefore || !tabAfter) return;

  tabBefore.addEventListener('click', () => {
    tabBefore.classList.add('active');
    tabAfter.classList.remove('active');

    if (badge) badge.textContent = 'WITHOUT AFTERHOURS (MANUAL)';
    if (title) title.textContent = 'Missed Ringing Lines, Voicemail Drop-Off & Lost Jobs';
    if (desc) {
      desc.innerHTML = 'Customer calls after hours or during a busy rush <svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"></use></svg> Hits voicemail or rings out <svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"></use></svg> Caller hangs up and dials your competitor.';
    }
    if (valTime) {
      valTime.textContent = '4+ Hours';
      valTime.className = 's-val text-red';
    }
    if (valRate) {
      valRate.innerHTML = '35% Missed <span class="mobile-line-break">Calls</span>';
      valRate.className = 's-val text-red';
    }
    if (valLeak) {
      valLeak.textContent = 'High Loss';
      valLeak.className = 's-val text-red';
    }
  });

  tabAfter.addEventListener('click', () => {
    tabAfter.classList.add('active');
    tabBefore.classList.remove('active');

    if (badge) badge.textContent = 'WITH AFTERHOURS AI';
    if (title) title.textContent = 'Every Call Answered, Booked, and Saved Automatically';
    if (desc) {
      desc.innerHTML = 'Customer calls your number <svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"></use></svg> AfterHours AI picks up in under 1 second <svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"></use></svg> Books the appointment and sends a WhatsApp or SMS confirmation <svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"></use></svg> Saves full details to your CRM.';
    }
    if (valTime) {
      valTime.innerHTML = '&lt; 1s';
      valTime.className = 's-val text-cyan';
    }
    if (valRate) {
      valRate.innerHTML = 'Every Call <span class="mobile-line-break">Answered</span>';
      valRate.className = 's-val text-cyan';
    }
    if (valLeak) {
      valLeak.textContent = 'Zero Wait';
      valLeak.className = 's-val text-emerald';
    }
  });
}
// 3D Tilt Physics
function init3DTilt() {
  if (isMobile) return;
  const cards = document.querySelectorAll('.tilt-card');
  
  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      
      const tiltX = (y / (rect.height / 2)) * -8;
      const tiltY = (x / (rect.width / 2)) * 8;
      
      card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateZ(8px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)`;
    });
  });
}

// Stage Switcher
function setWorkflowStage(stageNum, autoScroll = false) {
  targetStage = stageNum;

  const fill = document.getElementById('rail-fill');
  if (fill) {
    fill.style.height = `${(stageNum / 5) * 100}%`;
  }

  const stepCards = document.querySelectorAll('.step-card');
  stepCards.forEach((c, idx) => {
    if (idx + 1 === stageNum) {
      c.classList.add('active');
    } else {
      c.classList.remove('active');
    }
  });

  if (autoScroll) {
    targetStage = stageNum;
  }
}

// Workflow Sequence Trigger
function initWorkflowAutoplay() {
  const workflowSection = document.getElementById('workflow');
  if (!workflowSection) return;

  let currentStep = 1;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !workflowStarted && !userInterrupted) {
        workflowStarted = true;
        workflowInterval = setInterval(() => {
          if (userInterrupted) return;
          currentStep = (currentStep % 5) + 1;
          setWorkflowStage(currentStep, false);
        }, 2800);
      } else if (!entry.isIntersecting && workflowInterval) {
        clearInterval(workflowInterval);
        workflowInterval = null;
        workflowStarted = false;
      }
    });
  }, { threshold: 0.3 });

  observer.observe(workflowSection);
}

function initLoginModal() {
  const openBtn = document.getElementById('btn-open-login');
  const closeBtn = document.getElementById('btn-close-modal');
  const modal = document.getElementById('login-modal');
  const loginForm = document.getElementById('login-form');
  const submitBtn = document.getElementById('btn-submit-login');
  const errorMsg = document.getElementById('login-error-msg');

  const viewSignin = document.getElementById('login-view-signin');
  const viewReset = document.getElementById('login-view-reset');
  const linkForgot = document.getElementById('link-forgot-password');
  const linkBackToLogin = document.getElementById('link-back-to-login');
  const forgotRequestForm = document.getElementById('forgot-request-form');
  const resetVerifyForm = document.getElementById('reset-verify-form');
  const resetEmailInput = document.getElementById('reset-email');
  const resetStatusMsg = document.getElementById('reset-status-msg');
  const resetSubtitle = document.getElementById('reset-subtitle-text');

  if (!modal || !openBtn) return;

  const getBaseUrl = () =>
    (typeof API_CONFIG !== 'undefined' && API_CONFIG.BASE_URL)
      ? API_CONFIG.BASE_URL
      : 'https://afterhours-backend-i9nc.onrender.com/api';

  const showSigninView = () => {
    if (viewSignin) viewSignin.classList.remove('hidden');
    if (viewReset) viewReset.classList.add('hidden');
    if (errorMsg) {
      errorMsg.textContent = '';
      errorMsg.classList.add('hidden');
    }
  };

  const showResetView = () => {
    if (viewSignin) viewSignin.classList.add('hidden');
    if (viewReset) viewReset.classList.remove('hidden');
    if (forgotRequestForm) forgotRequestForm.classList.remove('hidden');
    if (resetVerifyForm) resetVerifyForm.classList.add('hidden');
    if (resetStatusMsg) {
      resetStatusMsg.textContent = '';
      resetStatusMsg.classList.add('hidden');
    }
    if (resetSubtitle) {
      resetSubtitle.textContent = 'Enter your registered client email to receive a 6-digit verification code.';
    }
    const loginEmailVal = document.getElementById('login-email')?.value?.trim();
    if (resetEmailInput && loginEmailVal) {
      resetEmailInput.value = loginEmailVal;
    }
  };

  openBtn.addEventListener('click', (e) => {
    e.preventDefault();
    showSigninView();
    modal.classList.remove('hidden');
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      modal.classList.add('hidden');
    });
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });

  if (linkForgot) {
    linkForgot.addEventListener('click', (e) => {
      e.preventDefault();
      showResetView();
    });
  }

  if (linkBackToLogin) {
    linkBackToLogin.addEventListener('click', (e) => {
      e.preventDefault();
      showSigninView();
    });
  }

  if (forgotRequestForm) {
    forgotRequestForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const emailVal = (resetEmailInput?.value || '').toLowerCase().trim();
      const sendBtn = document.getElementById('btn-send-otp');

      if (!emailVal) return;

      if (resetStatusMsg) resetStatusMsg.classList.add('hidden');
      if (sendBtn) {
        sendBtn.textContent = 'Sending 6-Digit Code...';
        sendBtn.disabled = true;
      }

      try {
        const res = await fetch(`${getBaseUrl()}/auth/forgot-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: emailVal })
        });
        const data = await res.json();

        if (res.ok && data.success) {
          forgotRequestForm.classList.add('hidden');
          if (resetVerifyForm) resetVerifyForm.classList.remove('hidden');
          if (resetSubtitle) {
            resetSubtitle.textContent = `Enter the 6-digit code sent to ${emailVal} and choose your new password.`;
          }
          if (resetStatusMsg) {
            resetStatusMsg.style.color = '#10b981';
            resetStatusMsg.textContent = data.message || 'Verification code sent! Check your inbox.';
            resetStatusMsg.classList.remove('hidden');
          }
        } else if (resetStatusMsg) {
          resetStatusMsg.style.color = 'var(--red-accent)';
          resetStatusMsg.textContent = data.error || 'Could not send verification code.';
          resetStatusMsg.classList.remove('hidden');
        }
      } catch (err) {
        if (resetStatusMsg) {
          resetStatusMsg.style.color = 'var(--red-accent)';
          resetStatusMsg.textContent = 'Network error. Please try again.';
          resetStatusMsg.classList.remove('hidden');
        }
      } finally {
        if (sendBtn) {
          sendBtn.textContent = 'Send 6-Digit Code';
          sendBtn.disabled = false;
        }
      }
    });
  }

  if (resetVerifyForm) {
    resetVerifyForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const emailVal = (resetEmailInput?.value || '').toLowerCase().trim();
      const otpVal = (document.getElementById('reset-otp-code')?.value || '').trim();
      const newPass = (document.getElementById('reset-new-password')?.value || '').trim();
      const confirmPass = (document.getElementById('reset-confirm-password')?.value || '').trim();
      const verifyBtn = document.getElementById('btn-verify-reset');

      if (newPass !== confirmPass) {
        if (resetStatusMsg) {
          resetStatusMsg.style.color = 'var(--red-accent)';
          resetStatusMsg.textContent = 'Passwords do not match. Please re-check.';
          resetStatusMsg.classList.remove('hidden');
        }
        return;
      }

      if (verifyBtn) {
        verifyBtn.textContent = 'Verifying & Saving...';
        verifyBtn.disabled = true;
      }

      let isResetSuccess = false;

      try {
        const res = await fetch(`${getBaseUrl()}/auth/reset-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ email: emailVal, otp: otpVal, newPassword: newPass })
        });
        const data = await res.json();

        if (res.ok && data.success) {
          const userEmail = data.user?.email || emailVal;
          const realToken = data.token;

          if (realToken) localStorage.setItem('token', realToken);
          localStorage.setItem('userEmail', userEmail);
          localStorage.setItem('afterhours_session', JSON.stringify({
            email: userEmail,
            authenticated: true,
            token: realToken
          }));

          isResetSuccess = true;
          if (verifyBtn) verifyBtn.textContent = 'Launching Portal...';

          setTimeout(() => {
            window.location.assign('dashboard.html');
          }, 300);
          return;
        } else if (resetStatusMsg) {
          resetStatusMsg.style.color = 'var(--red-accent)';
          resetStatusMsg.textContent = data.error || 'Invalid code or password.';
          resetStatusMsg.classList.remove('hidden');
        }
      } catch (err) {
        if (resetStatusMsg) {
          resetStatusMsg.style.color = 'var(--red-accent)';
          resetStatusMsg.textContent = 'Connection error. Please try again.';
          resetStatusMsg.classList.remove('hidden');
        }
      } finally {
        if (verifyBtn && !isResetSuccess) {
          verifyBtn.textContent = 'Save Password & Sign In';
          verifyBtn.disabled = false;
        }
      }
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const emailInput = document.getElementById('login-email');
      const passwordInput = document.getElementById('login-password');
      const emailVal = (emailInput.value || '').toLowerCase().trim();
      const passwordVal = (passwordInput.value || '').trim();

      if (errorMsg) errorMsg.classList.add('hidden');
      if (submitBtn) {
        submitBtn.textContent = 'Signing In...';
        submitBtn.disabled = true;
      }

      let isSuccess = false;

      try {
        const res = await fetch(`${getBaseUrl()}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ email: emailVal, password: passwordVal })
        });

        const data = await res.json();
        const realToken = data.token || data.session?.token || data.access_token;

        if (res.ok) {
          const userEmail = data.user?.email || data.email || emailVal;

          if (realToken) localStorage.setItem('token', realToken);
          localStorage.setItem('userEmail', userEmail);
          localStorage.setItem('afterhours_session', JSON.stringify({
            email: userEmail,
            authenticated: true,
            token: realToken
          }));

          isSuccess = true;
          submitBtn.textContent = 'Connecting Securely...';

          setTimeout(() => {
            window.location.assign('dashboard.html');
          }, 300);
          return;
        } else if (errorMsg) {
          errorMsg.textContent = data.message || data.error || 'Invalid email or password.';
          errorMsg.classList.remove('hidden');
        }
      } catch (err) {
        if (errorMsg) {
          errorMsg.textContent = 'Unable to connect to authentication server. Please try again.';
          errorMsg.classList.remove('hidden');
        }
      } finally {
        if (submitBtn && !isSuccess) {
          submitBtn.textContent = 'Sign In to Portal';
          submitBtn.disabled = false;
        }
      }
    });
  }
}
async function initLiveDashboard() {
  const isDashboard = window.location.pathname.includes('dashboard.html');
  if (!isDashboard) return;

  const sanitize = (str) => {
    if (str === null || str === undefined) return '';
    return String(str).replace(/[&<>'"]/g, tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag]));
  };

  const formatSimpleAction = (rawAction) => {
    const act = String(rawAction || '').toUpperCase();
    if (act.includes('VOICE')) return 'Phone Call Answered';
    if (act.includes('WHATSAPP')) return 'WhatsApp Booking Sent';
    if (act.includes('ADVANCE')) return 'Booking Deposit Link Sent';
    return sanitize(rawAction || 'AI Task Completed');
  };

  const session = JSON.parse(localStorage.getItem('afterhours_session') || '{}');
  const userEmail = localStorage.getItem('userEmail') || session.email || '';

  try {
    const baseUrl = (typeof API_CONFIG !== 'undefined' && API_CONFIG.BASE_URL) 
      ? API_CONFIG.BASE_URL 
      : 'https://afterhours-backend-i9nc.onrender.com/api';

    const token = localStorage.getItem('token') || session.token;

    const response = await fetch(`${baseUrl}/dashboard/data`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token || ''}`,
        'Content-Type': 'application/json',
        'x-user-email': userEmail
      },
      credentials: 'include'
    });
    if (!response.ok) return;
    const data = await response.json();

    if (data) {
      const founderNavTab = document.getElementById('nav-founder-onboard');
      const onboardForm = document.getElementById('founder-onboard-form');

     if (data.isFounder && founderNavTab) {
        founderNavTab.style.display = 'flex';

        if (onboardForm && !onboardForm.dataset.bound) {
          onboardForm.dataset.bound = 'true';

          const planSelect = document.getElementById('onboard-plan');
          const cycleSelect = document.getElementById('onboard-cycle');
          const customMonthsWrap = document.getElementById('custom-months-wrap');
          const customMonthsInput = document.getElementById('onboard-custom-months');
          const creditsInput = document.getElementById('onboard-credits');
          const daysInput = document.getElementById('onboard-days');

          const syncCycleDays = () => {
            if (!cycleSelect || !daysInput) return;
            const val = cycleSelect.value;
            if (val === 'Monthly Recurring') {
              if (customMonthsWrap) customMonthsWrap.style.display = 'none';
              daysInput.value = 30;
            } else if (val === 'Annually Recurring') {
              if (customMonthsWrap) customMonthsWrap.style.display = 'none';
              daysInput.value = 365;
            } else if (val === 'Custom Recurring') {
              if (customMonthsWrap) customMonthsWrap.style.display = 'block';
              const months = Math.max(1, parseInt(customMonthsInput?.value, 10) || 1);
              daysInput.value = months * 30;
            }
          };

          if (planSelect) {
            planSelect.addEventListener('change', () => {
              const p = planSelect.value;
              if (p === 'Starter Plan' && creditsInput) creditsInput.value = 5000;
              else if (p === 'Growth Plan' && creditsInput) creditsInput.value = 10000;
              else if (p === 'Enterprise Plan' && creditsInput) creditsInput.value = 20000;
              else if (p === 'Custom Plan' && cycleSelect) {
                cycleSelect.value = 'Custom Recurring';
                syncCycleDays();
              }
            });
          }

          if (cycleSelect) cycleSelect.addEventListener('change', syncCycleDays);
          if (customMonthsInput) customMonthsInput.addEventListener('input', syncCycleDays);

          onboardForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitOnboardBtn = document.getElementById('btn-submit-onboard');
            const statusSpan = document.getElementById('onboard-status-msg');

            const rawCycle = document.getElementById('onboard-cycle')?.value || 'Monthly Recurring';
            const customMonths = Math.max(1, parseInt(document.getElementById('onboard-custom-months')?.value, 10) || 1);
            const finalBillingCycle = rawCycle === 'Custom Recurring'
              ? `Custom Recurring (${customMonths} ${customMonths === 1 ? 'Month' : 'Months'})`
              : rawCycle;

            const payload = {
              clientEmail: document.getElementById('onboard-email')?.value,
              companyName: document.getElementById('onboard-company')?.value,
              planName: document.getElementById('onboard-plan')?.value,
              billingCycle: finalBillingCycle,
              creditsBalance: document.getElementById('onboard-credits')?.value,
              daysRemaining: document.getElementById('onboard-days')?.value,
              voiceSheet: document.getElementById('onboard-voice-sheet')?.value,
              whatsappSheet: document.getElementById('onboard-whatsapp-sheet')?.value,
              emailSheet: document.getElementById('onboard-email-sheet')?.value
            };
            if (submitOnboardBtn) {
              submitOnboardBtn.textContent = 'Provisioning Client Account...';
              submitOnboardBtn.disabled = true;
            }
            if (statusSpan) {
              statusSpan.style.color = '#8c5319';
              statusSpan.textContent = 'Creating database records & sending invite...';
            }

            try {
              const onboardRes = await fetch(`${baseUrl}/dashboard/admin/onboard`, {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${token || ''}`,
                  'Content-Type': 'application/json',
                  'x-user-email': userEmail
                },
                credentials: 'include',
                body: JSON.stringify(payload)
              });

              const onboardData = await onboardRes.json();
              if (onboardRes.ok && onboardData.success) {
                if (statusSpan) {
                  statusSpan.style.color = '#059669';
                  statusSpan.textContent = onboardData.message;
                }
                onboardForm.reset();
              } else if (statusSpan) {
                statusSpan.style.color = '#dc2626';
                statusSpan.textContent = onboardData.error || 'Failed to onboard client.';
              }
            } catch (err) {
              if (statusSpan) {
                statusSpan.style.color = '#dc2626';
                statusSpan.textContent = 'Network error while onboarding client.';
              }
            } finally {
              if (submitOnboardBtn) {
                submitOnboardBtn.textContent = 'Create Client & Send Welcome Invite';
                submitOnboardBtn.disabled = false;
              }
            }
          });
        }
      }

      if (data.subscription) {
        const planEl = document.getElementById('sub-plan');
        const cycleEl = document.getElementById('sub-cycle');
        const daysEl = document.getElementById('sub-days');
        const renewalEl = document.getElementById('sub-renewal');
        const capacityEl = document.getElementById('sub-capacity');
        const sidebarBadgeEl = document.getElementById('sub-sidebar-badge');
        const sidebarDaysEl = document.getElementById('sub-sidebar-days');

        if (planEl) planEl.textContent = sanitize(data.subscription.plan_name);
        if (cycleEl) cycleEl.textContent = sanitize(data.subscription.billing_cycle);
        if (daysEl) daysEl.textContent = `${sanitize(data.subscription.days_remaining)} Days Left`;
        if (renewalEl) renewalEl.textContent = sanitize(String(data.subscription.renewal_date || '').split('T')[0]);
        if (capacityEl) capacityEl.textContent = sanitize(data.subscription.capacity);
        if (sidebarBadgeEl) sidebarBadgeEl.textContent = sanitize(data.subscription.plan_name);
        if (sidebarDaysEl) sidebarDaysEl.textContent = `${sanitize(data.subscription.days_remaining)} Days Left`;
      }

      const creditVal = data.creditsBalance ?? (data.subscription ? data.subscription.credits_balance : 0);
      const navCreditEl = document.getElementById('nav-credit-balance');
      const metricCreditEl = document.getElementById('metric-credit-balance');

      if (navCreditEl) navCreditEl.textContent = Number(creditVal).toLocaleString();
      if (metricCreditEl) metricCreditEl.textContent = Number(creditVal).toLocaleString();

      const interceptsList = (Array.isArray(data.recentIntercepts) && data.recentIntercepts.length > 0)
        ? data.recentIntercepts
        : (Array.isArray(data.logs) && data.logs.length > 0 ? data.logs : []);

      const voiceRows = Array.isArray(data.sheets?.voice) && data.sheets.voice.length > 1 ? data.sheets.voice.length - 1 : 0;
      const whatsappRows = Array.isArray(data.sheets?.whatsapp) && data.sheets.whatsapp.length > 1 ? data.sheets.whatsapp.length - 1 : 0;

      const totalLeadsCount = data.totalLeads ?? (Array.isArray(data.leads) ? data.leads.length : (interceptsList.length || (voiceRows + whatsappRows) || 0));
      const activeCallsCount = data.inquiriesIntercepted ?? (interceptsList.length || voiceRows || data.activeIntercepts || 0);
      const whatsappCount = data.whatsappDispatched ?? whatsappRows;
      const livePipelineValue = data.pipelineValue ?? (totalLeadsCount * 250);

      const leadsEl = document.getElementById('metric-leads-recovered');
      const inquiriesEl = document.getElementById('metric-inquiries-intercepted');
      const whatsappEl = document.getElementById('metric-whatsapp-dispatched');
      const pipelineEl = document.getElementById('metric-pipeline-value');

      if (leadsEl) leadsEl.textContent = Number(totalLeadsCount).toLocaleString();
      if (inquiriesEl) inquiriesEl.textContent = Number(activeCallsCount).toLocaleString();
      if (whatsappEl) whatsappEl.textContent = Number(whatsappCount).toLocaleString();
      if (pipelineEl) pipelineEl.textContent = `$${Number(livePipelineValue).toLocaleString()}`;

      const dispatchRate = activeCallsCount > 0 ? Math.min(100, Math.round((whatsappCount / activeCallsCount) * 100)) : (whatsappCount > 0 ? 100 : 0);

      const yieldBadge = document.getElementById('monthly-yield-badge');
      if (yieldBadge) {
        yieldBadge.textContent = totalLeadsCount > 0 ? `All Leads Captured Automatically` : `Waiting for First Call`;
      }

      const responseBadge = document.getElementById('response-rate-badge');
      if (responseBadge) {
        responseBadge.textContent = `Answered Under 1 Second`;
      }

      const engagementBadge = document.getElementById('engagement-rate-badge');
      if (engagementBadge) {
        engagementBadge.textContent = `${dispatchRate}% Follow-Up Texts Delivered`;
      }

      const logTbody = document.getElementById('intercept-log-tbody');
      if (logTbody) {
        if (interceptsList.length > 0) {
          logTbody.innerHTML = interceptsList.map(log => {
            let pillClass = 'state-secured-luxury';
            const outcome = (log.outcome || log.status || 'COMPLETED').toUpperCase();
            if (outcome.includes('BOOKING') || outcome.includes('SENT')) pillClass = 'state-sent-luxury';
            if (outcome.includes('PROCESS') || outcome.includes('ACTIVE')) pillClass = 'state-active-luxury';

            const timeDisplay = log.created_at 
              ? new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
              : (log.intercept_time || 'Just now');

            return `
              <tr>
                <td><strong>${sanitize(log.contact || log.lead_contact || log.user_email || 'Customer Call')}</strong></td>
                <td>${sanitize(timeDisplay)}</td>
                <td>${sanitize(log.channels || 'Answered Call + Sent Text')}</td>
                <td><span class="status-pill ${sanitize(pillClass)}">${sanitize(outcome)}</span></td>
              </tr>
            `;
          }).join('');
        } else {
          logTbody.innerHTML = `
            <tr>
              <td colspan="4" style="text-align: center; color: #64748b; padding: 20px;">
                <em>No customer calls recorded yet for this account.</em>
              </td>
            </tr>
          `;
        }
      }

      const ledgerTbody = document.getElementById('credits-ledger-tbody');
      if (ledgerTbody) {
        const transList = Array.isArray(data.creditTransactions) ? data.creditTransactions : [];
        if (transList.length > 0) {
          ledgerTbody.innerHTML = transList.map(tx => {
            const timeStr = tx.created_at 
              ? new Date(tx.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) 
              : 'Recent';

            return `
              <tr>
                <td>${sanitize(timeStr)}</td>
                <td><strong>${formatSimpleAction(tx.action_type)}</strong></td>
                <td>${sanitize(tx.description || 'Handled customer call and follow-up')}</td>
                <td><strong style="color: #0284c7;">${sanitize(tx.amount)} Credits</strong></td>
              </tr>
            `;
          }).join('');
        } else {
          ledgerTbody.innerHTML = `
            <tr>
              <td colspan="4" style="text-align: center; color: #64748b; padding: 20px;">
                <em>No credits used yet during this billing cycle.</em>
              </td>
            </tr>
          `;
        }
      }

      const voiceTbody = document.getElementById('voice-logs-tbody');
      if (voiceTbody) {
        if (Array.isArray(data.sheets?.voice) && data.sheets.voice.length > 1) {
          const rows = data.sheets.voice.slice(1);
          voiceTbody.innerHTML = rows.map(r => `
            <tr>
              <td><strong>${sanitize(r[0] || 'Customer Call')}</strong></td>
              <td>${sanitize(r[1] || '1m 00s')}</td>
              <td>${sanitize(r[2] || 'Call answered and customer details saved')}</td>
              <td>${sanitize(r[3] || 'Recently')}</td>
              <td><span class="status-pill state-secured-luxury">${sanitize(r[4] || 'COMPLETED')}</span></td>
            </tr>
          `).join('');
        } else {
          voiceTbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: #64748b; padding: 20px;"><em>No phone calls recorded yet.</em></td></tr>`;
        }
      }

      const waTbody = document.getElementById('whatsapp-logs-tbody');
      if (waTbody) {
        if (Array.isArray(data.sheets?.whatsapp) && data.sheets.whatsapp.length > 1) {
          const rows = data.sheets.whatsapp.slice(1);
          waTbody.innerHTML = rows.map(r => `
            <tr>
              <td><strong>${sanitize(r[0] || 'Customer Phone')}</strong></td>
              <td>${sanitize(r[1] || 'Booking Confirmation & Location Pin')}</td>
              <td>${sanitize(r[2] || 'Just now')}</td>
              <td>${sanitize(r[3] || 'Recently')}</td>
            </tr>
          `).join('');
        } else {
          waTbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: #64748b; padding: 20px;"><em>No WhatsApp or SMS messages sent yet.</em></td></tr>`;
        }
      }

      const emailTbody = document.getElementById('email-logs-tbody');
      if (emailTbody) {
        if (Array.isArray(data.sheets?.email) && data.sheets.email.length > 1) {
          const rows = data.sheets.email.slice(1);
          emailTbody.innerHTML = rows.map(r => `
            <tr>
              <td><strong>${sanitize(r[0] || 'Customer Email')}</strong></td>
              <td>${sanitize(r[1] || 'Appointment Confirmation')}</td>
              <td><span class="status-pill state-secured-luxury">${sanitize(r[2] || 'Confirmation Email')}</span></td>
              <td>${sanitize(r[3] || 'Just now')}</td>
            </tr>
          `).join('');
        } else {
          emailTbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: #64748b; padding: 20px;"><em>No automated emails sent yet.</em></td></tr>`;
        }
      }
    }
  } catch (err) {
    console.error('[LIVE DASHBOARD ERROR]', err);
  }
}
function initShaderBackground() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const canvas = document.getElementById('shader-canvas');
  if (!canvas) return;

  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true })
    || canvas.getContext('experimental-webgl', { alpha: true, antialias: false });
  if (!gl) return;

  const vertexSrc = `
    attribute vec2 a_position;
    varying vec2 vUv;
    void main() {
      vUv = a_position * 0.5 + 0.5;
      gl_Position = vec4(a_position, 0.0, 1.0);
    }
  `;

  const fragmentSrc = `
    precision highp float;
    varying vec2 vUv;
    uniform vec2 u_resolution;
    uniform float u_time;
    uniform vec2 u_mouse;
    uniform float u_scroll;

    float hash(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      float a = hash(i);
      float b = hash(i + vec2(1.0, 0.0));
      float c = hash(i + vec2(0.0, 1.0));
      float d = hash(i + vec2(1.0, 1.0));
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
    }

    float fbm(vec2 p) {
      float value = 0.0;
      float amp = 0.5;
      for (int i = 0; i < 4; i++) {
        value += amp * noise(p);
        p *= 2.0;
        amp *= 0.5;
      }
      return value;
    }

    void main() {
      vec2 uv = vUv;
      float aspect = u_resolution.x / u_resolution.y;
      
      // Center the noise field so it stays anchored perfectly on wide screens
      vec2 p = vec2((uv.x - 0.5) * aspect + 0.5, uv.y) * 2.4;
      p.y += u_scroll;
      float t = u_time * 0.08;

      vec2 mouseP = vec2((u_mouse.x - 0.5) * aspect + 0.5, u_mouse.y) * 2.4;
      float mouseDist = distance(p, mouseP);
      float mousePull = exp(-mouseDist * mouseDist * 1.1);
      p += normalize(p - mouseP + 0.0001) * mousePull * 0.18;

      vec2 q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) + t));
      vec2 r = vec2(fbm(p + 3.2 * q + vec2(1.7, 9.2) + t * 0.6), fbm(p + 3.2 * q + vec2(8.3, 2.8) + t * 0.5));
      float f = fbm(p + 3.2 * r);

      vec3 deepColor = vec3(0.006, 0.01, 0.022);
      vec3 midBlue = vec3(0.231, 0.51, 0.965);
      vec3 brightBlue = vec3(0.376, 0.647, 0.98);
      float toneMix = clamp(0.5 + 0.5 * sin(r.x * 3.0 + t * 0.6), 0.0, 1.0);
      vec3 vividColor = mix(midBlue, brightBlue, toneMix);

      vec3 color = mix(deepColor, vividColor * 0.4, clamp(f * 1.1, 0.0, 1.0));
      color = mix(color, vividColor, clamp(pow(f, 4.6) * 1.8, 0.0, 1.0));
      color = mix(color, vec3(1.0), clamp(pow(f, 8.5) * 1.4, 0.0, 1.0));
      color += mix(vec3(1.0), midBlue, 0.5) * mousePull * 0.14;

      float edgeFade = 1.0;
      float vFade = smoothstep(0.0, 0.3, uv.y) * smoothstep(0.0, 0.5, 1.0 - uv.y);

      float alpha = 0.5 * edgeFade * vFade;

      gl_FragColor = vec4(color * alpha, alpha);
    }
  `;

  function compileShader(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.warn('[shader-background] compile error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  try {
    const vs = compileShader(gl.VERTEX_SHADER, vertexSrc);
    const fs = compileShader(gl.FRAGMENT_SHADER, fragmentSrc);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn('[shader-background] link error:', gl.getProgramInfoLog(program));
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    const positionLoc = gl.getAttribLocation(program, 'a_position');
    const resolutionLoc = gl.getUniformLocation(program, 'u_resolution');
    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const mouseLoc = gl.getUniformLocation(program, 'u_mouse');
    const scrollLoc = gl.getUniformLocation(program, 'u_scroll');

    gl.useProgram(program);
    gl.enableVertexAttribArray(positionLoc);
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.25);

    function resize() {
      const width = Math.floor(window.innerWidth * pixelRatio);
      const height = Math.floor(window.innerHeight * pixelRatio);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    resize();
    window.addEventListener('resize', resize);

    let mouseTargetX = 0.5;
    let mouseTargetY = 0.5;
    let mouseX = 0.5;
    let mouseY = 0.5;
    window.addEventListener('pointermove', (e) => {
      mouseTargetX = e.clientX / window.innerWidth;
      mouseTargetY = 1 - e.clientY / window.innerHeight;
    }, { passive: true });

    let scrollY = window.scrollY;
    window.addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });

    let rafId = null;
    let startTime = performance.now();
    let pausedAt = 0;

    function frame(now) {
      const elapsed = (now - startTime - pausedAt) * 0.001;
      mouseX += (mouseTargetX - mouseX) * 0.06;
      mouseY += (mouseTargetY - mouseY) * 0.06;
      gl.uniform2f(resolutionLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, elapsed);
      gl.uniform2f(mouseLoc, mouseX, mouseY);
      gl.uniform1f(scrollLoc, scrollY * 0.0006);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      rafId = requestAnimationFrame(frame);
    }

    let hiddenSince = 0;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
        hiddenSince = performance.now();
      } else if (!rafId) {
        pausedAt += performance.now() - hiddenSince;
        rafId = requestAnimationFrame(frame);
      }
    });

    rafId = requestAnimationFrame(frame);
    document.body.classList.add('shader-active');
  } catch (err) {
    console.warn('[shader-background] setup failed:', err);
  }
}
// Hero headline word-reveal — a calm, staggered per-word entrance rather
// than the whole line just fading in as one block. Pure CSS animation
// driven by a --word-index custom property per word; deliberately NOT
// GSAP, and deliberately NOT touching .hero-content's own opacity/
// transform — the existing IntersectionObserver reveal system already
// owns that element, and a JS animation library writing inline styles
// onto it is exactly what made the whole hero vanish on load earlier
// this project. This only wraps text into <span class="word-reveal">
// units; the CSS rule that actually animates them is gated on
// .hero-content.is-visible, which the existing system already sets.
function initHeroWordReveal() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const h1 = document.querySelector('.hero h1');
  if (!h1) return;

  let wordIndex = 0;
  Array.from(h1.childNodes).forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const parts = node.textContent.split(/(\s+)/);
      const frag = document.createDocumentFragment();
      parts.forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(part));
          return;
        }
        const span = document.createElement('span');
        span.className = 'word-reveal';
        span.textContent = part;
        span.style.setProperty('--word-index', wordIndex++);
        frag.appendChild(span);
      });
      h1.replaceChild(frag, node);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      // Treat an existing inline element (e.g. the gradient-text CTA
      // phrase) as one reveal unit rather than recursing into it — that
      // span relies on background-clip: text for its own gradient, and
      // wrapping its words in further child spans would break the clip.
      node.classList.add('word-reveal');
      node.style.setProperty('--word-index', wordIndex++);
    }
  });
}

// Text-decode reveal for section headings — a quick, purposeful "high-tech"
// touch (character scramble resolving left-to-right) rather than a plain
// fade. Deliberately scoped to just the section-title headings (the
// pre-existing .shimmer-text class already marks exactly those, and never
// the hero h1, which has its own word-reveal above) so it reads as one
// considered signature rather than noise repeated on every element.
function initTextScramble() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const targets = document.querySelectorAll('h2.shimmer-text, h3.shimmer-text');
  if (!targets.length) return;

  const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const DURATION = 480;

  function scramble(el) {
    const finalText = el.textContent;
    const len = finalText.length;
    const startTime = performance.now();

    function frame(now) {
      const progress = Math.min((now - startTime) / DURATION, 1);
      const revealCount = Math.floor(progress * len);
      let out = '';
      for (let i = 0; i < len; i++) {
        const ch = finalText[i];
        out += (i < revealCount || ch === ' ' || progress >= 1)
          ? ch
          : SCRAMBLE_CHARS[(Math.random() * SCRAMBLE_CHARS.length) | 0];
      }
      el.textContent = out;
      if (progress < 1) {
        requestAnimationFrame(frame);
      }
    }
    requestAnimationFrame(frame);
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        scramble(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  targets.forEach((el) => observer.observe(el));
}

// Application Initializer
// Buttery-smooth inertial scrolling — desktop only. Skipped under
// reduced-motion, on touch devices (inertial JS scroll fights native
// momentum scroll on phones and was a real source of the "slow/hectic"
// feel reported after the first pass), or if Lenis failed to load, so
// plain native scroll always remains the safe fallback.
let lenisInstance = null;

function initSmoothScroll() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia('(pointer: coarse)').matches) return;
  if (typeof Lenis === 'undefined') return;

  lenisInstance = new Lenis({
    duration: 0.9,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.15
  });

  const raf = (time) => {
    lenisInstance.raf(time);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);

  // Lenis doesn't own anchor links, so give #hash nav links (and the
  // back-to-top button) a smooth scroll of their own instead of an
  // instant native jump.
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const navOffset = document.querySelector('.navbar')?.offsetHeight || 90;
      lenisInstance.scrollTo(target, { offset: -navOffset, duration: 1.1 });
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initCursor();
  initBackToTop();
  initShaderBackground();
  initHeroWordReveal();
  initTextScramble();
  initScrollReveals();
  init3DTilt();
  initSmoothScroll();
  initLoginModal();
  initMailtoFallback();
  initActivityRibbon();
  initSpeechToCRMSimulator();
  initExitIntentModal();
  initFAQAccordion();
  initCurrencySelector();
  initCalculator();
  initRevenueAuditExporter();
  initAudioVoicePlayer();
  initSpeedGame();
  initRaSHChatbot();
  initProcessSwitcher();
  initTimeBanner();
  initIndustrySelector();
  initWorkflowAutoplay();
  initCommandCenter();

  const stepCards = document.querySelectorAll('.step-card');
  stepCards.forEach(card => {
    card.addEventListener('click', () => {
      userInterrupted = true;
      if (workflowInterval) clearInterval(workflowInterval);
      const step = parseInt(card.dataset.step, 10);
      setWorkflowStage(step, false);
    });
  });

  window.addEventListener('wheel', () => {
    userInterrupted = true;
  }, { passive: true });

  
  initLiveDashboard();
});
/* ==========================================================================
   INTERACTIVE PRICING, MAGNETIC BUTTONS & RASH AI KNOWLEDGE ENGINE
   ========================================================================== */

/**
 * MAGNETIC MICRO-INTERACTION (DESKTOP ONLY)
 * Pulls buttons gently toward the cursor when nearby.
 */
function initMagneticButtons() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const magneticTargets = document.querySelectorAll('.btn-shimmer-trigger, .magnetic-btn');

  if (typeof gsap !== 'undefined') {
    magneticTargets.forEach(btn => {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3' });

      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        xTo(x * 0.25);
        yTo(y * 0.25);
      });

      btn.addEventListener('mouseleave', () => {
        xTo(0);
        yTo(0);
      });
    });
    return;
  }

  magneticTargets.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      btn.style.transform = `translate3d(${x * 0.15}px, ${y * 0.15}px, 0)`;
      btn.style.transition = 'transform 0.1s ease-out';
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate3d(0, 0, 0)';
      btn.style.transition = 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)';
    });
  });
}

/**
 * CARD SPOTLIGHT MOUSE-FOLLOW (HARDWARE-ACCELERATED)
 * Dynamically tracks cursor coordinates across glass borders.
 */
function initCardSpotlights() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const cards = document.querySelectorAll('.glass-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });
}

// Hook into DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  initMagneticButtons();
  initCardSpotlights();
});
