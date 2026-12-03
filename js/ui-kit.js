/**
 * Kids Study Tracker - Functional UI Kit
 * Composable, zero-build UI helper functions to minimize raw HTML embedding
 */

function uiJoin(content) {
  if (Array.isArray(content)) return content.filter(Boolean).join('');
  return content || '';
}

function uiAttrs(attrs = {}) {
  return Object.entries(attrs)
    .filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => {
      const attrName = k === 'className' ? 'class' : k;
      if (v === true) return attrName;
      return `${attrName}="${escapeHtml(String(v))}"`;
    })
    .join(' ');
}

function uiTag(tag, attrs = {}, content = '') {
  const attrStr = uiAttrs(attrs);
  const open = attrStr ? `<${tag} ${attrStr}>` : `<${tag}>`;
  if (tag === 'input' || tag === 'br' || tag === 'hr') return open;
  return `${open}${uiJoin(content)}</${tag}>`;
}

function uiBadge(text, tone = 'neutral', attrs = {}) {
  const cls = ['ui-badge', `ui-badge-${tone}`, attrs.className].filter(Boolean).join(' ');
  return uiTag('span', { ...attrs, className: cls }, escapeHtml(text));
}

function uiButton({
  label = '',
  html = '',
  onclick = '',
  variant = 'secondary',
  className = '',
  style = '',
  title = '',
  type = 'button'
} = {}) {
  const btnCls = ['btn', variant ? `btn-${variant}` : '', className].filter(Boolean).join(' ');
  return uiTag('button', {
    type,
    className: btnCls,
    onclick: onclick || undefined,
    style: style || undefined,
    title: title || undefined
  }, html || escapeHtml(label));
}

function uiEmptyState(message, style = '') {
  return uiTag('div', {
    className: 'ui-empty-state',
    style: style || undefined
  }, escapeHtml(message));
}

function uiCloseModal(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

function uiOpenModal({
  id,
  title = '',
  subtitle = '',
  bodyHtml = '',
  footerHtml = '',
  maxWidth = '520px',
  zIndex = 10040
}) {
  uiCloseModal(id);
  const overlay = document.createElement('div');
  overlay.id = id;
  overlay.className = 'ui-modal-overlay';
  overlay.style.zIndex = String(zIndex);
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };

  const titleBlock = uiTag('div', {}, [
    uiTag('h3', { className: 'ui-modal-title' }, escapeHtml(title)),
    subtitle ? uiTag('div', { className: 'ui-modal-subtitle' }, escapeHtml(subtitle)) : ''
  ]);

  const closeBtn = uiTag('button', {
    type: 'button',
    className: 'ui-modal-close',
    onclick: `uiCloseModal('${id}')`
  }, '✕');

  const cardChildren = [
    uiTag('div', { className: 'ui-modal-header' }, [titleBlock, closeBtn]),
    uiTag('div', { className: 'ui-modal-body' }, bodyHtml),
    footerHtml ? uiTag('div', { className: 'ui-modal-footer' }, footerHtml) : ''
  ];

  overlay.innerHTML = uiTag('div', {
    className: 'card ui-modal-card',
    style: `max-width:${maxWidth};`,
    onclick: 'event.stopPropagation()'
  }, cardChildren);

  document.body.appendChild(overlay);
  return overlay;
}
