// SVG diagram primitives and interactive diagram builders

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
  return el;
}

function createSVG(width, height, viewBox) {
  return svgEl('svg', {
    viewBox: viewBox || `0 0 ${width} ${height}`,
    width: '100%',
    preserveAspectRatio: 'xMidYMid meet'
  });
}

// ─── Primitive: Rounded rectangle node ───
function createNode(svg, x, y, w, h, label, opts = {}) {
  const g = svgEl('g', { class: opts.class || '' });

  const rect = svgEl('rect', {
    x, y, width: w, height: h,
    rx: opts.rx || 8,
    fill: opts.fill || '#1a1a26',
    stroke: opts.stroke || '#6c63ff',
    'stroke-width': opts.strokeWidth || 1.5
  });
  g.appendChild(rect);

  if (opts.icon) {
    const iconText = svgEl('text', {
      x: x + 12, y: y + h / 2 + 1,
      fill: opts.iconColor || '#9d9daa',
      'font-size': '14',
      'dominant-baseline': 'middle'
    });
    iconText.textContent = opts.icon;
    g.appendChild(iconText);
  }

  const text = svgEl('text', {
    x: x + w / 2 + (opts.icon ? 8 : 0),
    y: y + h / 2 + 1,
    fill: opts.textColor || '#e8e8ed',
    'font-size': opts.fontSize || '13',
    'font-weight': opts.fontWeight || '500',
    'font-family': "'Inter', sans-serif",
    'text-anchor': 'middle',
    'dominant-baseline': 'middle'
  });
  text.textContent = label;
  g.appendChild(text);

  svg.appendChild(g);
  return g;
}

// ─── Primitive: Arrow between two points ───
function createArrow(svg, x1, y1, x2, y2, opts = {}) {
  const markerId = `arrow-${Math.random().toString(36).slice(2, 8)}`;

  // Defs for arrowhead
  let defs = svg.querySelector('defs');
  if (!defs) {
    defs = svgEl('defs');
    svg.insertBefore(defs, svg.firstChild);
  }

  const marker = svgEl('marker', {
    id: markerId,
    viewBox: '0 0 10 10',
    refX: '9', refY: '5',
    markerWidth: '6', markerHeight: '6',
    orient: 'auto-start-reverse'
  });
  const markerPath = svgEl('path', {
    d: 'M 0 0 L 10 5 L 0 10 z',
    fill: opts.color || '#6c63ff'
  });
  marker.appendChild(markerPath);
  defs.appendChild(marker);

  const line = svgEl('line', {
    x1, y1, x2, y2,
    stroke: opts.color || '#6c63ff',
    'stroke-width': opts.width || 1.5,
    'marker-end': `url(#${markerId})`,
    'stroke-dasharray': opts.dashed ? '5,5' : 'none'
  });
  svg.appendChild(line);
  return line;
}

// ─── Primitive: Animated dot along a path ───
function createFlowDot(svg, pathD, opts = {}) {
  const pathId = `path-${Math.random().toString(36).slice(2, 8)}`;

  const path = svgEl('path', {
    id: pathId,
    d: pathD,
    fill: 'none',
    stroke: 'none'
  });
  svg.appendChild(path);

  const circle = svgEl('circle', {
    r: opts.r || 4,
    fill: opts.color || '#6c63ff'
  });

  const anim = svgEl('animateMotion', {
    dur: opts.duration || '2s',
    repeatCount: 'indefinite',
    begin: opts.delay || '0s'
  });
  const mpath = svgEl('mpath');
  mpath.setAttributeNS('http://www.w3.org/1999/xlink', 'href', `#${pathId}`);
  anim.appendChild(mpath);

  circle.appendChild(anim);
  svg.appendChild(circle);
  return circle;
}

// ─── Primitive: Label/caption text ───
function createLabel(svg, x, y, text, opts = {}) {
  const el = svgEl('text', {
    x, y,
    fill: opts.color || '#6b6b78',
    'font-size': opts.fontSize || '11',
    'font-family': "'Inter', sans-serif",
    'text-anchor': opts.anchor || 'middle',
    'dominant-baseline': 'middle'
  });
  el.textContent = text;
  svg.appendChild(el);
  return el;
}


// ═══════════════════════════════════════════
// DIAGRAM BUILDERS (module-specific)
// ═══════════════════════════════════════════

// Module 1: Single Server vs Distributed Architecture
export function singleVsDistributed(container, mode = 'single') {
  container.innerHTML = '';
  const svg = createSVG(700, 300);

  if (mode === 'single') {
    // Single server
    createLabel(svg, 350, 20, 'Single Server Architecture', { fontSize: '15', color: '#e8e8ed' });

    // Users
    for (let i = 0; i < 3; i++) {
      createNode(svg, 50, 70 + i * 70, 80, 40, 'User', { fill: '#12121a', stroke: '#4a42d4' });
      createArrow(svg, 130, 90 + i * 70, 280, 155, { color: '#4a42d4' });
    }

    // Server
    createNode(svg, 280, 120, 140, 60, 'Server', { fill: '#1a1a26', stroke: '#6c63ff', strokeWidth: 2 });

    // Database
    createArrow(svg, 420, 150, 520, 150, { color: '#34d399' });
    createNode(svg, 520, 120, 120, 60, 'Database', { fill: '#1a1a26', stroke: '#34d399' });

    // Flow dots
    for (let i = 0; i < 3; i++) {
      createFlowDot(svg, `M 130 ${90 + i * 70} L 280 155`, { color: '#6c63ff', delay: `${i * 0.5}s`, r: 3 });
    }
    createFlowDot(svg, 'M 420 150 L 520 150', { color: '#34d399', duration: '1.5s', r: 3 });

    // Warning label
    createLabel(svg, 350, 270, 'Single point of failure! If the server goes down, everything stops.', { color: '#f87171', fontSize: '12' });

  } else {
    // Distributed
    createLabel(svg, 350, 20, 'Distributed Architecture', { fontSize: '15', color: '#e8e8ed' });

    // Users
    for (let i = 0; i < 3; i++) {
      createNode(svg, 20, 70 + i * 70, 80, 40, 'User', { fill: '#12121a', stroke: '#4a42d4' });
      createArrow(svg, 100, 90 + i * 70, 180, 150, { color: '#4a42d4' });
    }

    // Load Balancer
    createNode(svg, 180, 120, 110, 60, 'Load\nBalancer', { fill: '#22222e', stroke: '#fbbf24', strokeWidth: 2 });

    // Servers
    for (let i = 0; i < 3; i++) {
      createArrow(svg, 290, 150, 360, 80 + i * 70, { color: '#6c63ff' });
      createNode(svg, 360, 60 + i * 70, 100, 40, `Server ${i + 1}`, { fill: '#1a1a26', stroke: '#6c63ff' });
      createArrow(svg, 460, 80 + i * 70, 530, 150, { color: '#34d399' });
    }

    // Database
    createNode(svg, 530, 120, 110, 60, 'Database', { fill: '#1a1a26', stroke: '#34d399' });

    // Flow dots
    for (let i = 0; i < 3; i++) {
      createFlowDot(svg, `M 290 150 L 360 ${80 + i * 70}`, { color: '#6c63ff', delay: `${i * 0.7}s`, r: 3 });
    }

    createLabel(svg, 350, 270, 'If one server fails, traffic routes to the others. No single point of failure!', { color: '#34d399', fontSize: '12' });
  }

  container.appendChild(svg);
}

// Module 1: Scalability — vertical vs horizontal
export function scalabilityDiagram(container, mode = 'vertical') {
  container.innerHTML = '';
  const svg = createSVG(700, 280);

  if (mode === 'vertical') {
    createLabel(svg, 350, 20, 'Vertical Scaling (Scale Up)', { fontSize: '15', color: '#e8e8ed' });

    // Small server
    createNode(svg, 100, 80, 100, 60, 'Server\n4 CPU\n8GB', { fill: '#1a1a26', stroke: '#6b6b78', fontSize: '11' });

    // Arrow
    createLabel(svg, 310, 110, '→ upgrade →', { fontSize: '20', color: '#fbbf24' });

    // Big server
    createNode(svg, 430, 60, 140, 100, 'Server\n32 CPU\n128GB', { fill: '#1a1a26', stroke: '#fbbf24', strokeWidth: 2, fontSize: '13' });

    createLabel(svg, 350, 220, 'Pros: Simple, no code changes. Cons: Expensive, has a ceiling.', { color: '#9d9daa', fontSize: '12' });

  } else {
    createLabel(svg, 350, 20, 'Horizontal Scaling (Scale Out)', { fontSize: '15', color: '#e8e8ed' });

    // Single server
    createNode(svg, 60, 90, 90, 50, 'Server\n4 CPU', { fill: '#1a1a26', stroke: '#6b6b78', fontSize: '11' });

    createLabel(svg, 220, 115, '→ add more →', { fontSize: '16', color: '#34d399' });

    // Multiple servers
    for (let i = 0; i < 4; i++) {
      createNode(svg, 330 + i * 95, 90, 80, 50, `S${i + 1}\n4 CPU`, { fill: '#1a1a26', stroke: '#34d399', fontSize: '11' });
    }

    createLabel(svg, 350, 220, 'Pros: No ceiling, fault tolerant. Cons: More complex, needs coordination.', { color: '#9d9daa', fontSize: '12' });
  }

  container.appendChild(svg);
}

// Module 1: The three pillars — reliability, scalability, maintainability
export function threeePillars(container) {
  container.innerHTML = '';
  const svg = createSVG(700, 250);

  createLabel(svg, 350, 25, 'The Three Pillars of System Design', { fontSize: '15', color: '#e8e8ed' });

  const pillars = [
    { x: 80, label: 'Reliability', desc: 'Works correctly,\neven when things\ngo wrong', color: '#34d399' },
    { x: 280, label: 'Scalability', desc: 'Handles growth\nin data, traffic,\nand complexity', color: '#60a5fa' },
    { x: 480, label: 'Maintainability', desc: 'Easy to operate,\nunderstand, and\nevolve over time', color: '#a78bfa' }
  ];

  pillars.forEach(p => {
    // Pillar box
    const rect = svgEl('rect', {
      x: p.x, y: 55, width: 140, height: 170,
      rx: 12,
      fill: 'none',
      stroke: p.color,
      'stroke-width': 1.5
    });
    svg.appendChild(rect);

    // Title
    const title = svgEl('text', {
      x: p.x + 70, y: 85,
      fill: p.color,
      'font-size': '14',
      'font-weight': '700',
      'font-family': "'Inter', sans-serif",
      'text-anchor': 'middle'
    });
    title.textContent = p.label;
    svg.appendChild(title);

    // Desc lines
    const lines = p.desc.split('\n');
    lines.forEach((line, i) => {
      const text = svgEl('text', {
        x: p.x + 70, y: 115 + i * 20,
        fill: '#9d9daa',
        'font-size': '12',
        'font-family': "'Inter', sans-serif",
        'text-anchor': 'middle'
      });
      text.textContent = line;
      svg.appendChild(text);
    });
  });

  container.appendChild(svg);
}

export { createSVG, createNode, createArrow, createFlowDot, createLabel, svgEl };
