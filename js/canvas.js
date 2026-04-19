/* ============================================================
   OCULAR AI — Canvas Rendering
   Detection Overlay + Vector Flow Visualization
   ============================================================ */

class DetectionOverlay {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.boxes = [];
    this.progress = 0;
    this.animationFrame = null;
    this.dpr = window.devicePixelRatio || 1;

    // Pre-defined detection targets - simulated crowd detections
    this.targets = [
      { x: 0.12, y: 0.25, w: 0.05, h: 0.12, conf: 0.94, id: 'OBJ-001' },
      { x: 0.28, y: 0.30, w: 0.045, h: 0.11, conf: 0.91, id: 'OBJ-002' },
      { x: 0.45, y: 0.22, w: 0.05, h: 0.13, conf: 0.97, id: 'OBJ-003' },
      { x: 0.62, y: 0.35, w: 0.048, h: 0.12, conf: 0.89, id: 'OBJ-004' },
      { x: 0.75, y: 0.28, w: 0.052, h: 0.11, conf: 0.93, id: 'OBJ-005' },
      { x: 0.20, y: 0.55, w: 0.046, h: 0.12, conf: 0.96, id: 'OBJ-006' },
      { x: 0.38, y: 0.50, w: 0.05, h: 0.13, conf: 0.88, id: 'OBJ-007' },
      { x: 0.55, y: 0.58, w: 0.048, h: 0.11, conf: 0.92, id: 'OBJ-008' },
      { x: 0.70, y: 0.52, w: 0.05, h: 0.12, conf: 0.95, id: 'OBJ-009' },
      { x: 0.85, y: 0.45, w: 0.045, h: 0.11, conf: 0.90, id: 'OBJ-010' },
      { x: 0.15, y: 0.72, w: 0.05, h: 0.12, conf: 0.87, id: 'OBJ-011' },
      { x: 0.50, y: 0.70, w: 0.048, h: 0.13, conf: 0.94, id: 'OBJ-012' },
      { x: 0.33, y: 0.68, w: 0.046, h: 0.11, conf: 0.91, id: 'OBJ-013' },
      { x: 0.82, y: 0.65, w: 0.05, h: 0.12, conf: 0.93, id: 'OBJ-014' },
    ];

    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = rect.width * this.dpr;
    this.canvas.height = rect.height * this.dpr;
    this.canvas.style.width = rect.width + 'px';
    this.canvas.style.height = rect.height + 'px';
    this.ctx.scale(this.dpr, this.dpr);
    this.width = rect.width;
    this.height = rect.height;
  }

  setProgress(p) {
    this.progress = Math.max(0, Math.min(1, p));
    this.draw();
  }

  draw() {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.width, this.height);

    // Phase 1: Grid lines (0.0 - 0.4)
    if (this.progress > 0) {
      this.drawGrid();
    }

    // Phase 2: Scanning lines (0.2 - 0.6)
    if (this.progress > 0.2) {
      this.drawScanlines();
    }

    // Phase 3: Bounding boxes (0.4 - 1.0)
    if (this.progress > 0.4) {
      this.drawBoxes();
    }

    // Phase 4: Tracking lines (0.6 - 1.0)
    if (this.progress > 0.6) {
      this.drawTrackingLines();
    }
  }

  drawGrid() {
    const opacity = Math.min(1, this.progress / 0.3) * 0.08;
    this.ctx.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
    this.ctx.lineWidth = 0.5;

    const gridSize = 60;
    const offsetX = (this.width % gridSize) / 2;
    const offsetY = (this.height % gridSize) / 2;

    // Vertical lines
    for (let x = offsetX; x < this.width; x += gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.height);
      this.ctx.stroke();
    }

    // Horizontal lines
    for (let y = offsetY; y < this.height; y += gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.width, y);
      this.ctx.stroke();
    }

    // Crosshair at center
    if (this.progress > 0.15) {
      const centerX = this.width / 2;
      const centerY = this.height / 2;
      const crossSize = 30;
      const crossOpacity = Math.min(1, (this.progress - 0.15) / 0.2) * 0.3;

      this.ctx.strokeStyle = `rgba(255, 255, 255, ${crossOpacity})`;
      this.ctx.lineWidth = 1;

      // Center crosshair
      this.ctx.beginPath();
      this.ctx.moveTo(centerX - crossSize, centerY);
      this.ctx.lineTo(centerX - 8, centerY);
      this.ctx.moveTo(centerX + 8, centerY);
      this.ctx.lineTo(centerX + crossSize, centerY);
      this.ctx.moveTo(centerX, centerY - crossSize);
      this.ctx.lineTo(centerX, centerY - 8);
      this.ctx.moveTo(centerX, centerY + 8);
      this.ctx.lineTo(centerX, centerY + crossSize);
      this.ctx.stroke();
    }
  }

  drawScanlines() {
    const scanProgress = (this.progress - 0.2) / 0.4;
    const scanY = scanProgress * this.height;

    // Horizontal scan line
    const gradient = this.ctx.createLinearGradient(0, scanY - 2, 0, scanY + 2);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0)');
    gradient.addColorStop(0.5, `rgba(255, 255, 255, ${0.2})`);
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, scanY - 20, this.width, 40);
  }

  drawBoxes() {
    const boxProgress = (this.progress - 0.4) / 0.6;
    const visibleCount = Math.floor(boxProgress * this.targets.length);

    for (let i = 0; i < visibleCount && i < this.targets.length; i++) {
      const t = this.targets[i];
      const x = t.x * this.width;
      const y = t.y * this.height;
      const w = t.w * this.width;
      const h = t.h * this.height;

      // Individual box animation
      const boxAge = (boxProgress * this.targets.length - i) / this.targets.length;
      const alpha = Math.min(1, boxAge * 5) * 0.8;

      // Detection box
      this.ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.7})`;
      this.ctx.lineWidth = 1;

      // Corner brackets instead of full rectangle for premium feel
      const cornerLen = Math.min(w, h) * 0.3;

      this.ctx.beginPath();
      // Top-left corner
      this.ctx.moveTo(x, y + cornerLen);
      this.ctx.lineTo(x, y);
      this.ctx.lineTo(x + cornerLen, y);
      // Top-right corner
      this.ctx.moveTo(x + w - cornerLen, y);
      this.ctx.lineTo(x + w, y);
      this.ctx.lineTo(x + w, y + cornerLen);
      // Bottom-right corner
      this.ctx.moveTo(x + w, y + h - cornerLen);
      this.ctx.lineTo(x + w, y + h);
      this.ctx.lineTo(x + w - cornerLen, y + h);
      // Bottom-left corner
      this.ctx.moveTo(x + cornerLen, y + h);
      this.ctx.lineTo(x, y + h);
      this.ctx.lineTo(x, y + h - cornerLen);
      this.ctx.stroke();

      // Confidence label
      if (alpha > 0.5) {
        this.ctx.fillStyle = `rgba(10, 10, 10, ${alpha * 0.8})`;
        const labelW = 70;
        const labelH = 14;
        this.ctx.fillRect(x, y - labelH - 2, labelW, labelH);

        this.ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.9})`;
        this.ctx.font = '9px "JetBrains Mono", monospace';
        this.ctx.fillText(`${t.id} ${(t.conf * 100).toFixed(0)}%`, x + 3, y - 4);
      }

      // Center dot
      this.ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.5})`;
      this.ctx.beginPath();
      this.ctx.arc(x + w / 2, y + h / 2, 2, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  drawTrackingLines() {
    const trackProgress = (this.progress - 0.6) / 0.4;
    const alpha = Math.min(1, trackProgress) * 0.15;

    this.ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
    this.ctx.lineWidth = 0.5;
    this.ctx.setLineDash([4, 8]);

    // Connect nearby detection targets
    for (let i = 0; i < this.targets.length; i++) {
      for (let j = i + 1; j < this.targets.length; j++) {
        const dx = this.targets[i].x - this.targets[j].x;
        const dy = this.targets[i].y - this.targets[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 0.25) {
          const x1 = (this.targets[i].x + this.targets[i].w / 2) * this.width;
          const y1 = (this.targets[i].y + this.targets[i].h / 2) * this.height;
          const x2 = (this.targets[j].x + this.targets[j].w / 2) * this.width;
          const y2 = (this.targets[j].y + this.targets[j].h / 2) * this.height;

          this.ctx.beginPath();
          this.ctx.moveTo(x1, y1);
          this.ctx.lineTo(x2, y2);
          this.ctx.stroke();
        }
      }
    }

    this.ctx.setLineDash([]);
  }
}


/* ============================================================
   VECTOR FLOW VISUALIZATION — Node-based crowd flow
   ============================================================ */

class VectorFlowViz {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.dpr = window.devicePixelRatio || 1;
    this.progress = 0;
    this.time = 0;
    this.animating = false;

    // Define nodes (crowd zones)
    this.nodes = [
      { x: 0.15, y: 0.3, r: 18, label: 'ZONE-A', pressure: 0.7, type: 'zone' },
      { x: 0.35, y: 0.2, r: 22, label: 'ZONE-B', pressure: 0.9, type: 'zone' },
      { x: 0.55, y: 0.35, r: 20, label: 'ZONE-C', pressure: 0.5, type: 'zone' },
      { x: 0.75, y: 0.25, r: 16, label: 'ZONE-D', pressure: 0.3, type: 'zone' },
      { x: 0.25, y: 0.6, r: 24, label: 'ZONE-E', pressure: 0.95, type: 'zone' },
      { x: 0.50, y: 0.65, r: 20, label: 'ZONE-F', pressure: 0.6, type: 'zone' },
      { x: 0.72, y: 0.6, r: 18, label: 'ZONE-G', pressure: 0.4, type: 'zone' },
      // Exit nodes
      { x: 0.05, y: 0.5, r: 12, label: 'EXIT-1', pressure: 0, type: 'exit' },
      { x: 0.95, y: 0.4, r: 12, label: 'EXIT-2', pressure: 0, type: 'exit' },
      { x: 0.50, y: 0.95, r: 12, label: 'EXIT-3', pressure: 0, type: 'exit' },
    ];

    // Define flow vectors (connections)
    this.flows = [
      { from: 0, to: 1, strength: 0.6 },
      { from: 1, to: 2, strength: 0.8 },
      { from: 2, to: 3, strength: 0.5 },
      { from: 0, to: 4, strength: 0.7 },
      { from: 4, to: 5, strength: 0.9 },
      { from: 5, to: 6, strength: 0.4 },
      { from: 3, to: 8, strength: 0.6 },  // to exit
      { from: 6, to: 8, strength: 0.5 },  // to exit
      { from: 0, to: 7, strength: 0.7 },  // to exit
      { from: 4, to: 7, strength: 0.8 },  // to exit
      { from: 5, to: 9, strength: 0.6 },  // to exit
      { from: 2, to: 5, strength: 0.3 },
      { from: 1, to: 4, strength: 0.4 },
    ];

    // Particles along flow paths
    this.particles = [];
    for (let i = 0; i < 60; i++) {
      const flow = this.flows[Math.floor(Math.random() * this.flows.length)];
      this.particles.push({
        flow: flow,
        t: Math.random(),
        speed: 0.002 + Math.random() * 0.003,
        size: 1 + Math.random() * 2,
      });
    }

    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width * this.dpr;
    this.canvas.height = rect.height * this.dpr;
    this.canvas.style.width = rect.width + 'px';
    this.canvas.style.height = rect.height + 'px';
    this.ctx.scale(this.dpr, this.dpr);
    this.width = rect.width;
    this.height = rect.height;
  }

  startAnimation() {
    if (this.animating) return;
    this.animating = true;
    this.animate();
  }

  stopAnimation() {
    this.animating = false;
  }

  animate() {
    if (!this.animating) return;
    this.time += 0.016;

    // Update particles
    for (const p of this.particles) {
      p.t += p.speed;
      if (p.t > 1) p.t = 0;
    }

    this.draw();
    requestAnimationFrame(() => this.animate());
  }

  setProgress(p) {
    this.progress = Math.max(0, Math.min(1, p));
    if (this.progress > 0.1 && !this.animating) {
      this.startAnimation();
    } else if (this.progress <= 0.1 && this.animating) {
      this.stopAnimation();
    }
  }

  draw() {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.width, this.height);

    const alpha = Math.min(1, this.progress / 0.3);
    if (alpha <= 0) return;

    // Draw flow lines
    this.drawFlows(alpha);

    // Draw particles
    this.drawParticles(alpha);

    // Draw nodes
    this.drawNodes(alpha);
  }

  drawFlows(alpha) {
    for (const flow of this.flows) {
      const fromNode = this.nodes[flow.from];
      const toNode = this.nodes[flow.to];

      const x1 = fromNode.x * this.width;
      const y1 = fromNode.y * this.height;
      const x2 = toNode.x * this.width;
      const y2 = toNode.y * this.height;

      // Curved flow line
      const cx = (x1 + x2) / 2 + (y2 - y1) * 0.2;
      const cy = (y1 + y2) / 2 - (x2 - x1) * 0.2;

      this.ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * flow.strength * 0.15})`;
      this.ctx.lineWidth = 1;
      this.ctx.beginPath();
      this.ctx.moveTo(x1, y1);
      this.ctx.quadraticCurveTo(cx, cy, x2, y2);
      this.ctx.stroke();

      // Arrow at midpoint
      if (alpha > 0.5) {
        const t = 0.6;
        const mx = (1-t)*(1-t)*x1 + 2*(1-t)*t*cx + t*t*x2;
        const my = (1-t)*(1-t)*y1 + 2*(1-t)*t*cy + t*t*y2;
        const dx = 2*(1-t)*(cx-x1) + 2*t*(x2-cx);
        const dy = 2*(1-t)*(cy-y1) + 2*t*(y2-cy);
        const angle = Math.atan2(dy, dx);
        const arrowSize = 5;

        this.ctx.fillStyle = `rgba(255, 255, 255, ${alpha * flow.strength * 0.3})`;
        this.ctx.beginPath();
        this.ctx.moveTo(mx + Math.cos(angle) * arrowSize, my + Math.sin(angle) * arrowSize);
        this.ctx.lineTo(mx + Math.cos(angle + 2.5) * arrowSize, my + Math.sin(angle + 2.5) * arrowSize);
        this.ctx.lineTo(mx + Math.cos(angle - 2.5) * arrowSize, my + Math.sin(angle - 2.5) * arrowSize);
        this.ctx.closePath();
        this.ctx.fill();
      }
    }
  }

  drawParticles(alpha) {
    for (const p of this.particles) {
      const fromNode = this.nodes[p.flow.from];
      const toNode = this.nodes[p.flow.to];

      const x1 = fromNode.x * this.width;
      const y1 = fromNode.y * this.height;
      const x2 = toNode.x * this.width;
      const y2 = toNode.y * this.height;

      const cx = (x1 + x2) / 2 + (y2 - y1) * 0.2;
      const cy = (y1 + y2) / 2 - (x2 - x1) * 0.2;

      const t = p.t;
      const px = (1-t)*(1-t)*x1 + 2*(1-t)*t*cx + t*t*x2;
      const py = (1-t)*(1-t)*y1 + 2*(1-t)*t*cy + t*t*y2;

      this.ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.6})`;
      this.ctx.beginPath();
      this.ctx.arc(px, py, p.size, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  drawNodes(alpha) {
    for (const node of this.nodes) {
      const x = node.x * this.width;
      const y = node.y * this.height;
      const r = node.r;

      if (node.type === 'exit') {
        // Exit nodes - hollow diamond shape
        this.ctx.strokeStyle = `rgba(51, 255, 136, ${alpha * 0.6})`;
        this.ctx.lineWidth = 1.5;
        this.ctx.beginPath();
        this.ctx.moveTo(x, y - r);
        this.ctx.lineTo(x + r, y);
        this.ctx.lineTo(x, y + r);
        this.ctx.lineTo(x - r, y);
        this.ctx.closePath();
        this.ctx.stroke();

        // Exit label
        this.ctx.fillStyle = `rgba(51, 255, 136, ${alpha * 0.7})`;
        this.ctx.font = '9px "JetBrains Mono", monospace';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(node.label, x, y + r + 14);
      } else {
        // Zone nodes - pressure-based circles
        const pressureColor = node.pressure > 0.8
          ? `rgba(255, 51, 51, ${alpha * 0.15})`
          : node.pressure > 0.5
            ? `rgba(255, 170, 0, ${alpha * 0.1})`
            : `rgba(255, 255, 255, ${alpha * 0.05})`;

        // Pressure ring
        this.ctx.fillStyle = pressureColor;
        this.ctx.beginPath();
        this.ctx.arc(x, y, r * 1.5, 0, Math.PI * 2);
        this.ctx.fill();

        // Node border
        const borderAlpha = node.pressure > 0.8 ? 0.6 : 0.3;
        this.ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * borderAlpha})`;
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.arc(x, y, r, 0, Math.PI * 2);
        this.ctx.stroke();

        // Center dot
        this.ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.5})`;
        this.ctx.beginPath();
        this.ctx.arc(x, y, 3, 0, Math.PI * 2);
        this.ctx.fill();

        // Label
        this.ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.6})`;
        this.ctx.font = '9px "JetBrains Mono", monospace';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(node.label, x, y - r - 8);

        // Pressure value
        if (alpha > 0.6) {
          this.ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.4})`;
          this.ctx.fillText(`σ ${(node.pressure * 100).toFixed(0)}%`, x, y + 4);
        }

        // Pulsing ring for high pressure
        if (node.pressure > 0.8) {
          const pulse = Math.sin(this.time * 3) * 0.5 + 0.5;
          this.ctx.strokeStyle = `rgba(255, 51, 51, ${alpha * pulse * 0.3})`;
          this.ctx.lineWidth = 1;
          this.ctx.beginPath();
          this.ctx.arc(x, y, r * (1.2 + pulse * 0.3), 0, Math.PI * 2);
          this.ctx.stroke();
        }
      }
    }

    this.ctx.textAlign = 'start'; // Reset
  }
}
