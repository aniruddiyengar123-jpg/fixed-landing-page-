/* ============================================================
   OCULAR AI — Main Animation Controller
   GSAP ScrollTrigger orchestration
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  // Register GSAP plugins
  gsap.registerPlugin(ScrollTrigger);

  // Initialize canvas renderers
  const detectionOverlay = new DetectionOverlay('hero-canvas');
  const vectorFlow = new VectorFlowViz('vector-canvas');

  // ──────────────────────────────────────────────
  // NAV — Background on scroll
  // ──────────────────────────────────────────────
  const nav = document.querySelector('.nav');
  ScrollTrigger.create({
    start: 'top -80px',
    onUpdate: (self) => {
      if (self.direction === 1 && window.scrollY > 80) {
        nav.classList.add('scrolled');
      } else if (window.scrollY <= 80) {
        nav.classList.remove('scrolled');
      }
    }
  });

  // ──────────────────────────────────────────────
  // SCROLL PROGRESS BAR
  // ──────────────────────────────────────────────
  const progressBar = document.querySelector('.scroll-progress');
  if (progressBar) {
    window.addEventListener('scroll', () => {
      const scrolled = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight);
      progressBar.style.width = (scrolled * 100) + '%';
    });
  }

  // ──────────────────────────────────────────────
  // HERO SECTION — Entry animations
  // ──────────────────────────────────────────────
  const heroTl = gsap.timeline({ delay: 0.3 });

  heroTl
    .to('.hero__label', {
      opacity: 1,
      duration: 0.8,
      ease: 'power2.out'
    })
    .to('.hero__title', {
      opacity: 1,
      duration: 1,
      ease: 'power2.out'
    }, '-=0.4')
    .to('.hero__subtitle', {
      opacity: 1,
      duration: 0.8,
      ease: 'power2.out'
    }, '-=0.4')
    .to('.hero__stats', {
      opacity: 1,
      duration: 0.8,
      ease: 'power2.out'
    }, '-=0.3')
    .to('.hero__status', {
      opacity: 1,
      duration: 0.6,
      ease: 'power2.out'
    }, '-=0.5');

  // ──────────────────────────────────────────────
  // HERO — Rotating status micro-lines
  // ──────────────────────────────────────────────
  const statusLines = document.querySelectorAll('.hero__status-line');
  if (statusLines.length > 0) {
    let currentLine = 0;
    setInterval(() => {
      statusLines[currentLine].classList.remove('active');
      currentLine = (currentLine + 1) % statusLines.length;
      statusLines[currentLine].classList.add('active');
    }, 3000);
  }

  // ──────────────────────────────────────────────
  // HERO — Scroll-driven overlay progression
  // ──────────────────────────────────────────────
  ScrollTrigger.create({
    trigger: '.hero',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 1,
    onUpdate: (self) => {
      const progress = self.progress;

      // Canvas detection overlay
      detectionOverlay.setProgress(progress);

      // Grid overlay fade in
      const gridEl = document.querySelector('.hero__grid-overlay');
      if (gridEl) {
        gridEl.style.opacity = Math.min(1, progress * 2);
      }

      // Scanline movement
      const scanline = document.querySelector('.hero__scanline');
      if (scanline) {
        const scanOpacity = progress > 0.1 && progress < 0.6 ? 0.8 : 0;
        scanline.style.opacity = scanOpacity;
        scanline.style.top = (progress * 100) + '%';
      }

      // HUD boxes
      const hudBoxes = document.querySelectorAll('.hero__hud');
      hudBoxes.forEach(box => {
        box.style.opacity = progress > 0.5 ? Math.min(1, (progress - 0.5) * 4) : 0;
      });

      // Video intensity
      const video = document.querySelector('.hero__video-wrap video');
      if (video) {
        const baseOpacity = 0.4;
        const additionalOpacity = progress * 0.15;
        video.style.opacity = baseOpacity + additionalOpacity;
      }

      // Fade hero text out as tech overlay comes in
      const heroContent = document.querySelector('.hero__content');
      if (heroContent) {
        // Keep text visible until 40% scroll, then fade out smoothly
        const textFade = progress < 0.4 ? 1 : Math.max(0, 1 - (progress - 0.4) * 3);
        heroContent.style.opacity = textFade;
      }
    }
  });

  // ──────────────────────────────────────────────
  // HUD COUNTERS — Animated values
  // ──────────────────────────────────────────────
  function animateCounter(element, target, duration = 2) {
    const obj = { val: 0 };
    gsap.to(obj, {
      val: target,
      duration: duration,
      ease: 'power1.out',
      onUpdate: () => {
        element.textContent = Math.floor(obj.val).toLocaleString();
      }
    });
  }

  // Trigger counters when HUD becomes visible
  let countersAnimated = false;
  ScrollTrigger.create({
    trigger: '.hero',
    start: '40% top',
    onEnter: () => {
      if (countersAnimated) return;
      countersAnimated = true;
      const objectCount = document.getElementById('hud-object-count');
      const latency = document.getElementById('hud-latency');
      const fps = document.getElementById('hud-fps');
      if (objectCount) animateCounter(objectCount, 1247, 2.5);
      if (latency) animateCounter(latency, 12, 1.5);
      if (fps) animateCounter(fps, 60, 1);
    }
  });

  // ──────────────────────────────────────────────
  // HERO STATS — Counter animation on load
  // ──────────────────────────────────────────────
  const statValues = document.querySelectorAll('.hero__stat-value[data-target]');
  statValues.forEach(el => {
    const target = parseFloat(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const obj = { val: 0 };

    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to(obj, {
          val: target,
          duration: 2,
          ease: 'power2.out',
          onUpdate: () => {
            if (target % 1 !== 0) {
              el.textContent = obj.val.toFixed(1) + suffix;
            } else {
              el.textContent = Math.floor(obj.val).toLocaleString() + suffix;
            }
          }
        });
      }
    });
  });

  // ──────────────────────────────────────────────
  // PIVOT SECTION — Comparison reveal
  // ──────────────────────────────────────────────

  // Heatmap strikethrough
  ScrollTrigger.create({
    trigger: '.pivot__heatmap',
    start: 'top 70%',
    once: true,
    onEnter: () => {
      document.querySelector('.pivot__heatmap').classList.add('struck');
    }
  });

  // Vector flow canvas
  ScrollTrigger.create({
    trigger: '.pivot__vector-canvas',
    start: 'top 80%',
    end: 'bottom 20%',
    scrub: 0.5,
    onUpdate: (self) => {
      vectorFlow.setProgress(self.progress);
    },
    onLeaveBack: () => {
      vectorFlow.setProgress(0);
    }
  });

  // ──────────────────────────────────────────────
  // GENERIC REVEAL ANIMATIONS
  // ──────────────────────────────────────────────
  const revealElements = document.querySelectorAll('.reveal');
  revealElements.forEach(el => {
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none reverse'
      }
    });
  });

  const revealLeft = document.querySelectorAll('.reveal--left');
  revealLeft.forEach(el => {
    gsap.to(el, {
      opacity: 1,
      x: 0,
      duration: 0.9,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none reverse'
      }
    });
  });

  const revealRight = document.querySelectorAll('.reveal--right');
  revealRight.forEach(el => {
    gsap.to(el, {
      opacity: 1,
      x: 0,
      duration: 0.9,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none reverse'
      }
    });
  });

  const revealScale = document.querySelectorAll('.reveal--scale');
  revealScale.forEach(el => {
    gsap.to(el, {
      opacity: 1,
      scale: 1,
      duration: 0.9,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none reverse'
      }
    });
  });

  // ──────────────────────────────────────────────
  // FOUNDER CARDS — Stagger entrance
  // ──────────────────────────────────────────────
  const founderCards = document.querySelectorAll('.founder-card');
  gsap.from(founderCards, {
    opacity: 0,
    y: 60,
    stagger: 0.12,
    duration: 0.8,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.founders__grid',
      start: 'top 80%',
      toggleActions: 'play none none reverse'
    }
  });

  // ──────────────────────────────────────────────
  // TECH STACK — Sequential reveal
  // ──────────────────────────────────────────────
  const stackItems = document.querySelectorAll('.tech-stack__item');
  gsap.from(stackItems, {
    opacity: 0,
    x: 30,
    stagger: 0.15,
    duration: 0.6,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.tech-stack',
      start: 'top 80%',
      toggleActions: 'play none none reverse'
    }
  });

  // ──────────────────────────────────────────────
  // PIVOT METRICS — Counter animation
  // ──────────────────────────────────────────────
  const metricValues = document.querySelectorAll('.pivot__metric-value[data-target]');
  metricValues.forEach(el => {
    const target = parseFloat(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const obj = { val: 0 };

    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to(obj, {
          val: target,
          duration: 2.5,
          ease: 'power2.out',
          onUpdate: () => {
            if (target % 1 !== 0) {
              el.textContent = prefix + obj.val.toFixed(1) + suffix;
            } else {
              el.textContent = prefix + Math.floor(obj.val) + suffix;
            }
          }
        });
      }
    });
  });

  // ──────────────────────────────────────────────
  // TERMINAL — Typewriter effect
  // ──────────────────────────────────────────────
  const terminalLines = document.querySelectorAll('.terminal__line');
  gsap.from(terminalLines, {
    opacity: 0,
    stagger: 0.1,
    duration: 0.3,
    ease: 'none',
    scrollTrigger: {
      trigger: '.tech-depth__terminal',
      start: 'top 80%',
      toggleActions: 'play none none reverse'
    }
  });

  // ──────────────────────────────────────────────
  // PARALLAX — Subtle depth on section headings
  // ──────────────────────────────────────────────
  const parallaxHeadings = document.querySelectorAll('.parallax-heading');
  parallaxHeadings.forEach(heading => {
    gsap.to(heading, {
      y: -40,
      ease: 'none',
      scrollTrigger: {
        trigger: heading,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });
  });

  // ──────────────────────────────────────────────
  // FOOTER CTA — Scale-in entrance
  // ──────────────────────────────────────────────
  gsap.from('.footer__cta-section', {
    opacity: 0,
    scale: 0.96,
    y: 40,
    duration: 1,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.footer__cta-section',
      start: 'top 85%',
      toggleActions: 'play none none reverse'
    }
  });

  // ──────────────────────────────────────────────
  // FLOW SECTION — Sequential node activation
  // ──────────────────────────────────────────────
  const flowNodes = document.querySelectorAll('.flow-node');
  const flowSvg = document.getElementById('flow-lines');
  const flowCanvas = document.getElementById('flow-canvas');

  if (flowNodes.length > 0 && flowSvg && flowCanvas) {

    // Draw SVG connection lines between adjacent nodes
    function drawFlowLines() {
      flowSvg.innerHTML = '';
      const pipelineRect = flowSvg.parentElement.getBoundingClientRect();

      for (let i = 0; i < flowNodes.length - 1; i++) {
        const a = flowNodes[i].getBoundingClientRect();
        const b = flowNodes[i + 1].getBoundingClientRect();

        const x1 = a.left + a.width / 2 - pipelineRect.left;
        const y1 = a.top + a.height * 0.35 - pipelineRect.top;
        const x2 = b.left + b.width / 2 - pipelineRect.left;
        const y2 = b.top + b.height * 0.35 - pipelineRect.top;

        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', x1);
        line.setAttribute('y1', y1);
        line.setAttribute('x2', x2);
        line.setAttribute('y2', y2);
        line.classList.add('flow-line');
        line.dataset.index = i;
        flowSvg.appendChild(line);
      }

      flowSvg.setAttribute('width', pipelineRect.width);
      flowSvg.setAttribute('height', pipelineRect.height);
    }

    // Particle system on canvas
    const flowCtx = flowCanvas.getContext('2d');
    const flowDpr = window.devicePixelRatio || 1;
    let flowParticles = [];
    let flowAnimating = false;

    function resizeFlowCanvas() {
      const rect = flowCanvas.parentElement.getBoundingClientRect();
      flowCanvas.width = rect.width * flowDpr;
      flowCanvas.height = rect.height * flowDpr;
      flowCanvas.style.width = rect.width + 'px';
      flowCanvas.style.height = rect.height + 'px';
      flowCtx.scale(flowDpr, flowDpr);
    }

    function getNodeCenters() {
      const pipelineRect = flowCanvas.parentElement.getBoundingClientRect();
      return Array.from(flowNodes).map(node => {
        const r = node.getBoundingClientRect();
        return {
          x: r.left + r.width / 2 - pipelineRect.left,
          y: r.top + r.height * 0.35 - pipelineRect.top
        };
      });
    }

    function initFlowParticles() {
      flowParticles = [];
      const centers = getNodeCenters();
      for (let i = 0; i < centers.length - 1; i++) {
        for (let p = 0; p < 4; p++) {
          flowParticles.push({
            segIndex: i,
            t: Math.random(),
            speed: 0.003 + Math.random() * 0.004,
            size: 1.5 + Math.random() * 1.5,
            opacity: 0
          });
        }
      }
    }

    function animateFlowParticles() {
      if (!flowAnimating) return;
      const pipelineRect = flowCanvas.parentElement.getBoundingClientRect();
      const w = pipelineRect.width;
      const h = pipelineRect.height;
      flowCtx.clearRect(0, 0, w, h);

      const centers = getNodeCenters();

      for (const p of flowParticles) {
        const from = centers[p.segIndex];
        const to = centers[p.segIndex + 1];
        if (!from || !to) continue;

        // Check if this segment's line is active
        const lineEl = flowSvg.querySelector(`.flow-line[data-index="${p.segIndex}"]`);
        const isActive = lineEl && lineEl.classList.contains('active');

        // Fade opacity target
        const targetOpacity = isActive ? 0.6 : 0;
        p.opacity += (targetOpacity - p.opacity) * 0.05;

        if (p.opacity < 0.01) continue;

        p.t += p.speed;
        if (p.t > 1) p.t = 0;

        const x = from.x + (to.x - from.x) * p.t;
        const y = from.y + (to.y - from.y) * p.t;

        flowCtx.beginPath();
        flowCtx.arc(x, y, p.size, 0, Math.PI * 2);
        flowCtx.fillStyle = `rgba(56, 189, 248, ${p.opacity})`;
        flowCtx.fill();
      }

      requestAnimationFrame(animateFlowParticles);
    }

    // Activate nodes sequentially on scroll
    let flowStep = -1;

    ScrollTrigger.create({
      trigger: '.flow-pipeline',
      start: 'top 85%',
      end: 'bottom 30%',
      scrub: false,
      onEnter: () => {
        flowAnimating = true;
        resizeFlowCanvas();
        drawFlowLines();
        initFlowParticles();
        animateFlowParticles();
        activateFlowStep(0);
      },
      onLeaveBack: () => {
        flowAnimating = false;
        flowStep = -1;
        flowNodes.forEach(n => n.classList.remove('active'));
        flowSvg.querySelectorAll('.flow-line').forEach(l => l.classList.remove('active'));
      }
    });

    function activateFlowStep(step) {
      if (step >= flowNodes.length || step <= flowStep) return;
      flowStep = step;

      // Activate node
      flowNodes[step].classList.add('active');
      gsap.fromTo(flowNodes[step],
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }
      );

      // Activate connection line to this node
      if (step > 0) {
        const line = flowSvg.querySelector(`.flow-line[data-index="${step - 1}"]`);
        if (line) line.classList.add('active');
      }

      // Schedule next step
      if (step < flowNodes.length - 1) {
        setTimeout(() => activateFlowStep(step + 1), 350);
      }
    }

    // Redraw lines on resize
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        if (flowAnimating) {
          drawFlowLines();
          resizeFlowCanvas();
        }
      }, 250);
    });
  }

  // ──────────────────────────────────────────────
  // SMOOTH SCROLLING FOR NAV LINKS
  // ──────────────────────────────────────────────
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        gsap.to(window, {
          duration: 1.2,
          scrollTo: { y: target, offsetY: 0 },
          ease: 'power2.inOut'
        });
      }
    });
  });

  // ──────────────────────────────────────────────
  // REFRESH ON RESIZE (debounced)
  // ──────────────────────────────────────────────
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 250);
  });
});
