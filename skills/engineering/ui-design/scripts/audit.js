// Accessibility, horizontal-overflow, and padding audit for a rendered page.
// Loaded with a script tag, it appends the JSON result in <pre id="audit"> for --dump-dom.
// Passed to a browser automation evaluate call, it returns the same JSON string.
(() => {
  const tag = document.currentScript;
  const loadAxe = () => window.axe ? Promise.resolve() : new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/axe-core@4.10.2/axe.min.js';
    s.onload = resolve;
    s.onerror = () => reject(new Error('axe-core failed to load'));
    document.head.append(s);
  });
  // An element inside a container that scrolls or clips horizontally overflows on purpose.
  const insideScroller = el => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      if (/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX)) return true;
    }
    return false;
  };
  const describe = el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.classList.length ? '.' + [...el.classList].join('.') : '');

  // Finds boxes whose text or icon sits too close to the edge.
  // A control counts even when it paints nothing, because its hover, focus, or press style shows the box.
  const CONTROL = 'button, [role=button], [role=tab], [role=menuitem], [role=option]';
  const isControl = el => {
    if (el.matches(CONTROL)) return true;
    const s = getComputedStyle(el);
    return el.matches('a[href]') && s.display !== 'inline' && parseFloat(s.borderTopLeftRadius) > 0;
  };
  const isClear = colour => /^transparent$|[,/] 0\)$/.test(colour);
  const backdrop = el => {
    for (let p = el.parentElement; p; p = p.parentElement) {
      const colour = getComputedStyle(p).backgroundColor;
      if (!isClear(colour)) return colour;
    }
    return 'rgb(255, 255, 255)';
  };
  const SIDES = ['Left', 'Right', 'Top', 'Bottom'];
  const showsBox = el => {
    const s = getComputedStyle(el);
    const bordered = SIDES.every(side => parseFloat(s[`border${side}Width`]) > 0 && !isClear(s[`border${side}Color`]));
    if (bordered) return true;
    // A square inline fill is a text highlight.
    if (s.display === 'inline' && !parseFloat(s.borderTopLeftRadius)) return false;
    if (s.webkitBackgroundClip === 'text') return false;
    return s.backgroundImage !== 'none' || (!isClear(s.backgroundColor) && s.backgroundColor !== backdrop(el));
  };
  const innerRect = (el, withPadding) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const [left, right, top, bottom] = SIDES.map(side => parseFloat(s[`border${side}Width`]) + (withPadding ? parseFloat(s[`padding${side}`]) : 0));
    return { left: r.left + left, right: r.right - right, top: r.top + top, bottom: r.bottom - bottom };
  };
  // The box a text node or icon sits in, and the part of it that shows. An axis that scrolls is null.
  const placeContent = (node, rect) => {
    let x = [rect.left, rect.right];
    let y = [rect.top, rect.bottom];
    for (let el = node.parentElement; el && el !== document.body; el = el.parentElement) {
      const s = getComputedStyle(el);
      if (s.display === 'contents') continue;
      if (el.offsetWidth <= 1 || el.offsetHeight <= 1) return null;
      const isBox = isControl(el) || showsBox(el);
      // Faded content inside a visible box is an overlay, such as a tooltip.
      if (!isBox && s.opacity === '0') return null;
      // Truncated text stops at the content edge. Other clipped content stops at the padding edge.
      const inner = innerRect(el, s.textOverflow === 'ellipsis' || s.webkitLineClamp !== 'none');
      if (/auto|scroll/.test(s.overflowX) && el.scrollWidth > el.clientWidth + 1) x = null;
      else if (x && /hidden|clip/.test(s.overflowX)) x = [Math.max(x[0], inner.left), Math.min(x[1], inner.right)];
      if (/auto|scroll/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1) y = null;
      else if (y && /hidden|clip/.test(s.overflowY)) y = [Math.max(y[0], inner.top), Math.min(y[1], inner.bottom)];
      if (isBox) return { box: el, x, y };
    }
    return null;
  };
  const union = (a, b) => a && b ? [Math.min(a[0], b[0]), Math.max(a[1], b[1])] : a || b;
  const findCramped = () => {
    const boxes = new Map();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const isText = node.nodeType === Node.TEXT_NODE;
      if (isText ? !node.data.trim() || node.parentElement.closest('svg, script, style') : !node.matches('svg, img')) continue;
      const range = document.createRange();
      range.selectNode(node);
      const rect = (isText ? range : node).getBoundingClientRect();
      // An image above icon size is an illustration, thumbnail, or avatar, which may touch the edge.
      if (!rect.width || !rect.height || (!isText && rect.width > (node.matches('img') ? 24 : 32))) continue;
      if (getComputedStyle(isText ? node.parentElement : node).visibility !== 'visible') continue;
      const place = placeContent(node, rect);
      if (!place || (!isText && !isControl(place.box))) continue;
      const seen = boxes.get(place.box) || { x: null, y: null, hasText: false };
      seen.x = union(seen.x, place.x);
      seen.y = union(seen.y, place.y);
      seen.hasText ||= isText;
      boxes.set(place.box, seen);
    }
    const found = new Map();
    const report = (el, inset, min) => {
      const isShort = side => inset[side] < min[side === 'left' || side === 'right' ? 'x' : 'y'] - 0.5;
      if (!Object.keys(inset).some(isShort)) return;
      const text = (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 40);
      const rounded = Object.fromEntries(Object.entries(inset).map(([side, v]) => [side, Math.round(v * 10) / 10]));
      found.set(describe(el) + text, { element: describe(el), text, inset: rounded, min });
    };
    for (const [el, { x, y, hasText }] of boxes) {
      const edge = innerRect(el, false);
      const inset = {};
      if (x) Object.assign(inset, { left: x[0] - edge.left, right: edge.right - x[1] });
      if (y) Object.assign(inset, { top: y[0] - edge.top, bottom: edge.bottom - y[1] });
      const isBadge = edge.bottom - edge.top <= 32;
      report(el, inset, isControl(el) ? { x: hasText ? 8 : 4, y: 4 } : isBadge ? { x: 4, y: 1 } : { x: 8, y: 8 });
    }
    // A field's value is not in the DOM as text, so read its padding.
    for (const el of document.querySelectorAll('input, textarea')) {
      if (/^(hidden|checkbox|radio|range|color|file|image)$/.test(el.type) || el.clientWidth <= 1 || !el.checkVisibility({ visibilityProperty: true }) || !showsBox(el)) continue;
      const s = getComputedStyle(el);
      report(el, { left: parseFloat(s.paddingLeft), right: parseFloat(s.paddingRight) }, { x: 8 });
    }
    return [...found.values()];
  };

  const run = async () => {
    await loadAxe();
    const result = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] });
    const overflow = [...document.querySelectorAll('body *')]
      .filter(el => el.id !== 'audit' && el.getBoundingClientRect().right > innerWidth + 1 && !insideScroller(el))
      .map(describe);
    return JSON.stringify({
      width: innerWidth,
      pageScrollsSideways: document.documentElement.scrollWidth > innerWidth,
      overflow,
      cramped: findCramped(),
      violations: result.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map(n => n.target.join(' ')) })),
    });
  };
  const done = run().catch(e => JSON.stringify({ error: String(e) }));
  if (tag) {
    done.then(json => {
      const out = document.createElement('pre');
      out.id = 'audit';
      out.textContent = json;
      document.body.append(out);
    });
  }
  return done;
})();
