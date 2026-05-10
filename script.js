/* ═══════════════════════════════════════════════════════
   NEXUS PORTFOLIO — script.js
   Author: Alex Mercer  |  2026
   ═══════════════════════════════════════════════════════ */

'use strict';

/* ── Utility helpers ─────────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const raf = requestAnimationFrame.bind(window);

/* ══════════════════════════════════════════════════════
   1. PRELOADER
══════════════════════════════════════════════════════ */
(function initPreloader() {
  const preloader = $('#preloader');
  const bar       = $('#preloader-progress');
  const text      = $('#preloader-text');

  const messages = [
    'LOADING ASSETS...',
    'INITIALIZING UI...',
    'CALIBRATING SYSTEMS...',
    'READY',
  ];

  let progress = 0;
  let msgIdx   = 0;

  const interval = setInterval(() => {
    progress += Math.random() * 22 + 5;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      setTimeout(() => {
        preloader.classList.add('hidden');
        document.body.style.overflow = '';
      }, 400);
    }
    bar.style.width = progress + '%';
    const newIdx = Math.floor((progress / 100) * messages.length);
    if (newIdx !== msgIdx && messages[newIdx]) {
      msgIdx = newIdx;
      text.textContent = messages[msgIdx];
    }
  }, 160);

  document.body.style.overflow = 'hidden';
})();


/* ══════════════════════════════════════════════════════
   2. CUSTOM CURSOR
══════════════════════════════════════════════════════ */
(function initCursor() {
  const cursor = $('#cursor');
  const trail  = $('#cursorTrail');
  if (!cursor || !trail) return;

  // Only show on non-touch devices
  if (window.matchMedia('(pointer: coarse)').matches) {
    cursor.style.display = trail.style.display = 'none';
    return;
  }

  let cx = 0, cy = 0, tx = 0, ty = 0;

  document.addEventListener('mousemove', e => {
    cx = e.clientX;
    cy = e.clientY;
    cursor.style.left = cx + 'px';
    cursor.style.top  = cy + 'px';
  });

  // Smooth trail
  (function animTrail() {
    tx += (cx - tx) * 0.18;
    ty += (cy - ty) * 0.18;
    trail.style.left = tx + 'px';
    trail.style.top  = ty + 'px';
    raf(animTrail);
  })();

  // Hover state on interactive elements
  const interactiveSelectors = 'a, button, input, select, textarea, .project-card, .skill-tab, .filter-btn';
  document.addEventListener('mouseover', e => {
    if (e.target.closest(interactiveSelectors)) {
      document.body.classList.add('cursor-hover');
    }
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(interactiveSelectors)) {
      document.body.classList.remove('cursor-hover');
    }
  });
})();


/* ══════════════════════════════════════════════════════
   3. NAVBAR — sticky + active links
══════════════════════════════════════════════════════ */
(function initNavbar() {
  const navbar    = $('#navbar');
  const hamburger = $('#hamburger');
  const navLinks  = $('#navLinks');
  const allLinks  = $$('.nav-link');

  // Sticky state
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  // Mobile toggle
  hamburger?.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close on link click
  allLinks.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger?.classList.remove('open');
      hamburger?.setAttribute('aria-expanded', false);
      document.body.style.overflow = '';
    });
  });

  // Active section highlight
  const sections = $$('section[id]');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        allLinks.forEach(l => l.classList.remove('active'));
        const active = $(`[href="#${entry.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -40% 0px' });

  sections.forEach(s => observer.observe(s));
})();


/* ══════════════════════════════════════════════════════
   4. SCROLL PROGRESS INDICATOR
══════════════════════════════════════════════════════ */
(function initScrollProgress() {
  const bar = $('#scrollProgress');
  window.addEventListener('scroll', () => {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = ((window.scrollY / total) * 100) + '%';
  }, { passive: true });
})();


/* ══════════════════════════════════════════════════════
   5. PARTICLE CANVAS (Hero background)
══════════════════════════════════════════════════════ */
(function initParticles() {
  const canvas = $('#particleCanvas');
  if (!canvas) return;
  const ctx    = canvas.getContext('2d');

  let W, H, particles;

  const PARTICLE_COUNT = window.innerWidth < 600 ? 40 : 80;
  const CONNECT_DIST   = 130;
  const SPEED          = 0.4;

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x  = Math.random() * W;
      this.y  = Math.random() * H;
      this.vx = (Math.random() - 0.5) * SPEED;
      this.vy = (Math.random() - 0.5) * SPEED;
      this.r  = Math.random() * 1.5 + 0.5;
      this.alpha = Math.random() * 0.5 + 0.2;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > W) this.vx *= -1;
      if (this.y < 0 || this.y > H) this.vy *= -1;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,229,255,${this.alpha})`;
      ctx.fill();
    }
  }

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    particles = Array.from({ length: PARTICLE_COUNT }, () => new Particle());
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < CONNECT_DIST) {
          const a = (1 - dist / CONNECT_DIST) * 0.3;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0,229,255,${a})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    raf(draw);
  }

  window.addEventListener('resize', resize, { passive: true });
  resize();
  draw();
})();


/* ══════════════════════════════════════════════════════
   6. TYPING TEXT ANIMATION
══════════════════════════════════════════════════════ */
(function initTyping() {
  const el = $('#typingText');
  if (!el) return;

  const phrases = [
    'Full Stack Developer',
    'Embedded Systems Engineer',
    'Graphic Designer',
    'IoT Architect',
    'UI/UX Craftsman',
  ];

  let phraseIdx = 0, charIdx = 0, deleting = false;
  const TYPING_SPEED   = 80;
  const DELETING_SPEED = 40;
  const PAUSE_END      = 2200;
  const PAUSE_START    = 400;

  function type() {
    const current = phrases[phraseIdx];
    if (deleting) {
      el.textContent = current.slice(0, --charIdx);
      if (charIdx === 0) {
        deleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        setTimeout(type, PAUSE_START);
        return;
      }
      setTimeout(type, DELETING_SPEED);
    } else {
      el.textContent = current.slice(0, ++charIdx);
      if (charIdx === current.length) {
        deleting = true;
        setTimeout(type, PAUSE_END);
        return;
      }
      setTimeout(type, TYPING_SPEED);
    }
  }

  setTimeout(type, 1200);
})();


/* ══════════════════════════════════════════════════════
   7. LIVE CLOCK
══════════════════════════════════════════════════════ */
(function initClock() {
  const el = $('#liveClock');
  if (!el) return;
  function tick() {
    const now = new Date();
    el.textContent = now.toLocaleTimeString('en-US', { hour12: false });
  }
  tick();
  setInterval(tick, 1000);
})();


/* ══════════════════════════════════════════════════════
   8. SCROLL REVEAL
══════════════════════════════════════════════════════ */
(function initReveal() {
  const revealEls = $$('.reveal-up, .reveal-left, .reveal-right, .reveal-fade');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -60px 0px', threshold: 0.1 });

  revealEls.forEach(el => observer.observe(el));
})();


/* ══════════════════════════════════════════════════════
   9. ANIMATED COUNTERS
══════════════════════════════════════════════════════ */
(function initCounters() {
  const cards = $$('.stat-card[data-count]');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const card    = entry.target;
      const target  = +card.dataset.count;
      const counter = card.querySelector('.counter');
      if (!counter || counter.dataset.animated) return;
      counter.dataset.animated = '1';
      observer.unobserve(card);

      let current = 0;
      const step = target / 60;
      const timer = setInterval(() => {
        current = Math.min(current + step, target);
        counter.textContent = Math.round(current);
        if (current >= target) clearInterval(timer);
      }, 25);
    });
  }, { threshold: 0.5 });

  cards.forEach(c => observer.observe(c));
})();


/* ══════════════════════════════════════════════════════
   10. SKILL BAR ANIMATIONS
══════════════════════════════════════════════════════ */
(function initSkillBars() {
  const fills = $$('.skill-fill');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  fills.forEach(f => observer.observe(f));
})();


/* ══════════════════════════════════════════════════════
   11. SKILLS TAB SWITCHER
══════════════════════════════════════════════════════ */
(function initSkillTabs() {
  const tabs   = $$('.skill-tab');
  const panels = $$('.skills-panel');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      const panel = $(`#tab-${tab.dataset.tab}`);
      panel?.classList.add('active');

      // Re-trigger skill bar animations for the new panel
      panel?.querySelectorAll('.skill-fill').forEach(f => {
        f.classList.remove('animate');
        void f.offsetWidth; // reflow
        f.classList.add('animate');
      });
    });
  });
})();


/* ══════════════════════════════════════════════════════
   12. PROJECT FILTERING
══════════════════════════════════════════════════════ */
(function initProjectFilter() {
  const filterBtns = $$('.filter-btn');
  const cards      = $$('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      cards.forEach(card => {
        const cats = card.dataset.category || '';
        const show = filter === 'all' || cats.split(' ').includes(filter);
        card.style.transition = 'opacity 0.3s, transform 0.3s';
        if (show) {
          card.classList.remove('hidden');
          card.style.opacity = '1';
          card.style.transform = '';
        } else {
          card.style.opacity = '0';
          card.style.transform = 'scale(0.95)';
          setTimeout(() => card.classList.add('hidden'), 300);
        }
      });
    });
  });
})();


/* ══════════════════════════════════════════════════════
   13. PROJECT MODAL
══════════════════════════════════════════════════════ */
(function initModal() {
  const overlay     = $('#projectModal');
  const closeBtn    = $('#modalClose');
  const modalContent = $('#modalContent');

  const projectData = [
    {
      title: 'NeuroDash Analytics',
      category: 'Full Stack · Web Application',
      desc: 'A real-time data analytics platform with AI-driven insights, WebSocket live updates, and multi-tenant architecture. Built to handle millions of events per day with sub-100ms query response times. Features include customizable dashboards, anomaly detection, CSV/PDF exports, and role-based access control.',
      tech: ['React 18', 'Node.js', 'MongoDB', 'WebSocket', 'Redis', 'AWS EC2', 'Recharts'],
      thumb: 'web-thumb-1',
    },
    {
      title: 'Forge E-Commerce',
      category: 'Full Stack · E-Commerce Platform',
      desc: 'High-performance headless e-commerce solution with custom CMS, Stripe payment processing, and real-time inventory management. Achieved a 98 Lighthouse performance score, reduced cart abandonment by 34% through UX optimization, and supports 10k+ SKUs.',
      tech: ['Next.js', 'Express', 'Stripe', 'PostgreSQL', 'Cloudinary', 'Vercel', 'Prisma'],
      thumb: 'web-thumb-2',
    },
    {
      title: 'CollabFlow PM',
      category: 'Full Stack · SaaS Platform',
      desc: 'Full-featured project management SaaS with real-time collaboration, Kanban boards, Gantt charts, time tracking, and team analytics. Currently serving 3,000+ active teams. Features include custom workflows, Slack integration, and detailed productivity insights.',
      tech: ['Vue.js', 'Socket.io', 'Redis', 'Docker', 'PostgreSQL', 'GitLab CI/CD'],
      thumb: 'web-thumb-3',
    },
    {
      title: 'DevPulse API Gateway',
      category: 'Backend · Infrastructure',
      desc: 'Enterprise-grade API gateway with intelligent rate limiting, JWT auth management, request routing, circuit breakers, and comprehensive logging via ELK stack. Handles 2M+ requests/day with 99.99% uptime SLA for a financial services client.',
      tech: ['Node.js', 'Express', 'JWT', 'Nginx', 'Elasticsearch', 'Redis', 'Prometheus'],
      thumb: 'web-thumb-4',
    },
    {
      title: 'SmartNest Controller',
      category: 'Embedded · IoT · Smart Home',
      desc: 'ESP32-based home automation hub controlling 12 climate zones with MQTT broker, over-the-air firmware updates, voice integration via Google Home API, and a responsive React dashboard. Deployed in 200+ households, achieving 60% reduction in energy consumption.',
      tech: ['ESP32', 'MQTT', 'C++', 'Node-RED', 'React', 'InfluxDB', 'FreeRTOS'],
      thumb: 'emb-thumb-1',
    },
    {
      title: 'AgroSense Network',
      category: 'Embedded · IoT · Agriculture',
      desc: 'Agricultural IoT sensor mesh spanning 500 acres using LoRa protocol for low-power, long-range communication. Monitors soil moisture, temperature, pH, and light intensity. Automated irrigation triggered by ML-predicted crop requirements. Reduced water usage by 40%.',
      tech: ['STM32', 'LoRa', 'MicroPython', 'InfluxDB', 'Grafana', 'MQTT', 'Edge ML'],
      thumb: 'emb-thumb-2',
    },
    {
      title: 'PrecisionBot Arm',
      category: 'Robotics · Embedded Systems',
      desc: '6-DOF robotic arm with inverse kinematics engine, PID joint control, and a Python-based visual teaching interface. Custom PCB designed in KiCad with integrated motor drivers and encoder feedback. Used in PCB assembly and quality inspection workflows.',
      tech: ['Arduino Mega', 'C++', 'KiCad', 'Python', 'OpenCV', 'ROS', 'Servo PWM'],
      thumb: 'emb-thumb-3',
    },
    {
      title: 'Axiom Brand Identity',
      category: 'Graphic Design · Branding',
      desc: 'Complete brand system for a Series A fintech startup — logomark, wordmark, motion logo, color palette, typography scale, icon set, illustration style, UI kit with 120+ components, and a 60-page brand guidelines document. Helped Axiom raise $12M through a compelling visual narrative.',
      tech: ['Adobe Illustrator', 'Figma', 'After Effects', 'Lottie', 'Brand Strategy'],
      thumb: 'des-thumb-1',
    },
    {
      title: 'Orbis UI Design System',
      category: 'Design Systems · UI/UX',
      desc: 'Enterprise design system with 200+ components, dark and light themes, full accessibility compliance (WCAG 2.1 AA), design token architecture, Storybook integration, and React implementation. Reduced cross-team design inconsistency by 80% and halved developer handoff time.',
      tech: ['Figma', 'Design Tokens', 'React', 'Storybook', 'WCAG 2.1', 'CSS Variables'],
      thumb: 'des-thumb-2',
    },
    {
      title: 'Neon Pulse Campaign',
      category: 'Graphic Design · Motion',
      desc: 'Full 360° motion branding campaign for a gaming peripherals product launch — key art, 30+ social media assets, packaging design, in-store displays, and a 60-second cinematic launch trailer. The campaign generated 4M impressions in the first week and a 22% conversion lift.',
      tech: ['Photoshop', 'After Effects', 'Cinema 4D', 'Premiere Pro', 'Midjourney'],
      thumb: 'des-thumb-3',
    },
  ];

  // Open modal
  document.addEventListener('click', e => {
    const btn = e.target.closest('.proj-modal-open');
    if (!btn) return;
    const idx  = +btn.dataset.project;
    const data = projectData[idx];
    if (!data) return;

    modalContent.innerHTML = `
      <div class="modal-thumb ${data.thumb}"></div>
      <h2>${data.title}</h2>
      <div class="modal-meta">${data.category}</div>
      <p>${data.desc}</p>
      <div class="modal-tech">
        ${data.tech.map(t => `<span>${t}</span>`).join('')}
      </div>
      <div style="display:flex;gap:0.75rem;flex-wrap:wrap;">
        <a href="#" class="btn btn-primary" style="font-size:0.75rem;padding:0.5rem 1rem;">⌥ View Code</a>
        <a href="#" class="btn btn-secondary" style="font-size:0.75rem;padding:0.5rem 1rem;">⊕ Live Demo</a>
      </div>
    `;
    overlay.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  });

  // Close handlers
  function closeModal() {
    overlay.setAttribute('hidden', '');
    document.body.style.overflow = '';
  }

  closeBtn?.addEventListener('click', closeModal);
  overlay?.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
})();


/* ══════════════════════════════════════════════════════
   14. TESTIMONIAL CAROUSEL
══════════════════════════════════════════════════════ */
(function initCarousel() {
  const carousel   = $('#testimonialCarousel');
  const prevBtn    = $('#carouselPrev');
  const nextBtn    = $('#carouselNext');
  const dotsWrap   = $('#carouselDots');
  if (!carousel) return;

  const cards  = $$('.testimonial-card', carousel);
  let current  = 0;
  let autoPlay;

  // Build dots
  cards.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Testimonial ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap?.appendChild(dot);
  });

  function goTo(idx) {
    current = (idx + cards.length) % cards.length;
    carousel.style.transform = `translateX(-${current * 100}%)`;
    $$('.carousel-dot', dotsWrap).forEach((d, i) => d.classList.toggle('active', i === current));
    resetAuto();
  }

  function resetAuto() {
    clearInterval(autoPlay);
    autoPlay = setInterval(() => goTo(current + 1), 5000);
  }

  prevBtn?.addEventListener('click', () => goTo(current - 1));
  nextBtn?.addEventListener('click', () => goTo(current + 1));

  // Touch/swipe support
  let touchStartX = 0;
  carousel.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  carousel.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) goTo(diff > 0 ? current + 1 : current - 1);
  }, { passive: true });

  resetAuto();
})();


/* ══════════════════════════════════════════════════════
   15. TERMINAL INTERACTION
══════════════════════════════════════════════════════ */
(function initTerminal() {
  const input = $('#termInput');
  const body  = $('#terminalBody');
  if (!input || !body) return;

  const commands = {
    help: () => `Available commands: <span class="term-info">about · skills · projects · contact · clear · github · status · date · matrix</span>`,
    about: () => `<span class="term-info">Alex Mercer</span> — Full Stack Dev · Embedded Engineer · Graphic Designer<br>Based in San Francisco · Open to remote worldwide`,
    skills: () => `<span class="term-info">Languages:</span> JS, C/C++, Python, SQL<br><span class="term-info">Frameworks:</span> React, Node.js, Express<br><span class="term-info">Hardware:</span> ESP32, STM32, Arduino, RPi<br><span class="term-info">Design:</span> Figma, Photoshop, Illustrator`,
    projects: () => `<span class="term-info">Featured:</span><br>→ NeuroDash Analytics (Web)<br>→ SmartNest Controller (IoT)<br>→ AgroSense Network (Embedded)<br>→ Axiom Brand Identity (Design)`,
    contact: () => `<span class="term-success">Email:</span> alex@nexusdev.io<br><span class="term-success">Phone:</span> +1 (415) 555-2671<br><span class="term-success">Location:</span> San Francisco, CA`,
    github: () => `Opening GitHub... <span class="term-success">→ github.com/alexmercer</span>`,
    status: () => `<span class="term-success">● ONLINE</span> — Available for freelance & full-time. Response time ~24h.`,
    date: () => new Date().toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'short' }),
    matrix: () => `<span style="color:#00ff9d;font-size:0.65rem">Wake up, Neo... The Matrix has you.<br>Follow the white rabbit. 🐇</span>`,
    clear: () => { clearTerminal(); return null; },
  };

  function clearTerminal() {
    $$('.term-line, .term-output', body).forEach(el => el.remove());
  }

  function appendOutput(html, type = 'output') {
    const div = document.createElement('div');
    div.className = `term-output${type === 'error' ? ' term-error' : ''}`;
    div.innerHTML = html;
    const inputRow = body.querySelector('.term-input-row');
    body.insertBefore(div, inputRow);
  }

  function appendCommand(cmd) {
    const div = document.createElement('div');
    div.className = 'term-line';
    div.innerHTML = `<span class="prompt">alex@nexus:~$</span> <span class="term-cmd">${escapeHTML(cmd)}</span>`;
    const inputRow = body.querySelector('.term-input-row');
    body.insertBefore(div, inputRow);
  }

  function escapeHTML(s) {
    return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  input.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const cmd = input.value.trim().toLowerCase();
    input.value = '';
    if (!cmd) return;

    appendCommand(cmd);

    if (commands[cmd]) {
      const result = commands[cmd]();
      if (result !== null) appendOutput(result);
    } else {
      appendOutput(`Command not found: <span class="term-error">${escapeHTML(cmd)}</span>. Type <span class="term-info">help</span> for available commands.`, 'error');
    }

    body.scrollTop = body.scrollHeight;
  });
})();


/* ══════════════════════════════════════════════════════
   16. CONTACT FORM
══════════════════════════════════════════════════════ */
(function initContactForm() {
  const form   = $('#contactForm');
  const status = $('#formStatus');
  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();

    const name    = $('#formName').value.trim();
    const email   = $('#formEmail').value.trim();
    const message = $('#formMessage').value.trim();

    if (!name || !email || !message) {
      status.textContent = '✗ Please fill in all required fields.';
      status.className = 'form-status error';
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      status.textContent = '✗ Please enter a valid email address.';
      status.className = 'form-status error';
      return;
    }

    const btn = form.querySelector('.form-submit');
    btn.disabled = true;
    btn.querySelector('span').textContent = 'Sending...';
    status.textContent = '';

    // Simulated async send (replace with real API endpoint)
    await new Promise(r => setTimeout(r, 1500));

    status.textContent = '✓ Message sent! I\'ll get back to you within 24 hours.';
    status.className = 'form-status success';
    form.reset();
    btn.disabled = false;
    btn.querySelector('span').textContent = 'Send Message';
  });
})();


/* ══════════════════════════════════════════════════════
   17. BACK TO TOP
══════════════════════════════════════════════════════ */
(function initBackToTop() {
  const btn = $('#backToTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 600);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();


/* ══════════════════════════════════════════════════════
   18. THEME TOGGLE (Dark / Light)
══════════════════════════════════════════════════════ */
(function initTheme() {
  const btn  = $('#themeToggle');
  const body = document.body;
  if (!btn) return;

  const stored = localStorage.getItem('nexus-theme') || 'dark';
  applyTheme(stored);

  btn.addEventListener('click', () => {
    const isDark = body.classList.contains('dark-mode');
    applyTheme(isDark ? 'light' : 'dark');
  });

  function applyTheme(theme) {
    body.classList.toggle('dark-mode',  theme === 'dark');
    body.classList.toggle('light-mode', theme === 'light');
    body.setAttribute('data-theme', theme);
    btn.querySelector('.theme-icon').textContent = theme === 'dark' ? '◑' : '◐';
    localStorage.setItem('nexus-theme', theme);
  }
})();


/* ══════════════════════════════════════════════════════
   19. SMOOTH ANCHOR SCROLL
══════════════════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = 80; // navbar height
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});


/* ══════════════════════════════════════════════════════
   20. HERO 3D TILT EFFECT (on mouse move)
══════════════════════════════════════════════════════ */
(function initHeroTilt() {
  const heroContent = document.querySelector('.hero-content');
  if (!heroContent || window.matchMedia('(pointer: coarse)').matches) return;

  document.querySelector('.hero')?.addEventListener('mousemove', e => {
    const { left, top, width, height } = heroContent.closest('.hero').getBoundingClientRect();
    const x = ((e.clientX - left) / width  - 0.5) * 8;
    const y = ((e.clientY - top)  / height - 0.5) * -8;
    heroContent.style.transform = `perspective(1000px) rotateY(${x}deg) rotateX(${y}deg) translateZ(0)`;
  });

  document.querySelector('.hero')?.addEventListener('mouseleave', () => {
    heroContent.style.transform = '';
    heroContent.style.transition = 'transform 0.6s ease';
    setTimeout(() => { heroContent.style.transition = ''; }, 600);
  });
})();


/* ══════════════════════════════════════════════════════
   21. GLASS CARD GLOW ON HOVER (mouse position)
══════════════════════════════════════════════════════ */
(function initCardGlow() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  document.querySelectorAll('.glass-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width)  * 100;
      const y = ((e.clientY - rect.top)  / rect.height) * 100;
      card.style.setProperty('--gx', x + '%');
      card.style.setProperty('--gy', y + '%');
      card.style.background = `
        radial-gradient(circle at ${x}% ${y}%, rgba(0,229,255,0.07), transparent 60%),
        var(--bg-glass)
      `;
    });
    card.addEventListener('mouseleave', () => {
      card.style.background = '';
    });
  });
})();


/* ══════════════════════════════════════════════════════
   22. LAZY LOAD placeholder images (IntersectionObserver)
══════════════════════════════════════════════════════ */
(function initLazyLoad() {
  const lazyImgs = document.querySelectorAll('img[loading="lazy"]');
  if (!lazyImgs.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        if (img.dataset.src) img.src = img.dataset.src;
        observer.unobserve(img);
      }
    });
  }, { rootMargin: '200px' });

  lazyImgs.forEach(img => observer.observe(img));
})();


/* ══════════════════════════════════════════════════════
   23. PERFORMANCE: throttle scroll events
══════════════════════════════════════════════════════ */
// (All scroll listeners use { passive: true } where possible — already applied above)


console.log(`
%c  NEXUS Portfolio  
%c  Built with precision — Alex Mercer © 2026  
`,
  'background: linear-gradient(90deg, #00e5ff, #a855f7); color: #000; font-family: monospace; font-size: 14px; font-weight: bold; padding: 6px 12px; border-radius: 4px 4px 0 0;',
  'background: #0d1320; color: #94a3b8; font-family: monospace; font-size: 11px; padding: 4px 12px; border-radius: 0 0 4px 4px;'
);
