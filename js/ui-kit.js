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

function uiFormGroup(label, controlHtml, style = '') {
  return uiTag('div', { className: 'form-group', style: style || undefined }, [
    label ? uiTag('label', { className: 'form-label' }, escapeHtml(label)) : '',
    controlHtml
  ]);
}

function uiInput(attrs = {}) {
  return uiTag('input', { className: 'form-input', ...attrs });
}

function uiSelect({ options = [], value = '', ...attrs } = {}) {
  const optsHtml = options.map(opt => {
    const val = typeof opt === 'object' ? opt.value : opt;
    const lbl = typeof opt === 'object' ? opt.label : String(opt);
    return uiTag('option', { value: val, selected: String(val) === String(value) }, escapeHtml(lbl));
  });
  return uiTag('select', { className: 'form-select', ...attrs }, optsHtml);
}

function uiFormModal({
  id,
  title = '',
  headerHtml = '',
  onsubmit = '',
  preFormHtml = '',
  bodyHtml = '',
  maxWidth = '',
  cardStyle = ''
}) {
  const header = headerHtml || uiTag('div', { className: 'modal-header' }, [
    uiTag('h3', { className: 'modal-title' }, escapeHtml(title)),
    uiTag('button', { type: 'button', className: 'modal-close', onclick: `closeModal('${id}')` }, '✕')
  ]);
  const form = uiTag('form', { onsubmit }, bodyHtml);
  const styleStr = [maxWidth ? `max-width: ${maxWidth};` : '', cardStyle].filter(Boolean).join(' ');
  return uiTag('div', {
    className: 'modal-overlay',
    id,
    onclick: `closeModalOnOutsideClick(event, '${id}')`
  }, uiTag('div', { className: 'modal-card', style: styleStr || undefined }, [header, preFormHtml, form]));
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

function normalizeTaskPriority(priority) {
  const val = String(priority || '').toLowerCase();
  return (val === 'high' || val === 'medium' || val === 'low') ? val : 'medium';
}

function getTaskPriorityWeight(priority) {
  const p = normalizeTaskPriority(priority);
  if (p === 'high') return 0;
  if (p === 'medium') return 1;
  return 2;
}

function uiTaskPriorityBadge(priority) {
  const p = normalizeTaskPriority(priority);
  const cfg = p === 'high'
    ? { label: '🔴 High', bg: '#fef2f2', color: '#dc2626', border: '#fecaca' }
    : (p === 'low'
      ? { label: '🟢 Low', bg: '#ecfdf5', color: '#059669', border: '#a7f3d0' }
      : { label: '🟡 Medium', bg: '#fffbeb', color: '#b45309', border: '#fde68a' });
  return uiTag('span', {
    className: 'task-priority-badge',
    style: `display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:800;padding:2px 8px;border-radius:99px;background:${cfg.bg};color:${cfg.color};border:1px solid ${cfg.border};white-space:nowrap;`
  }, cfg.label);
}

function uiTaskPrioritySelect({ id = 'task-priority', name = 'priority', value = 'medium', style = '' } = {}) {
  const normalized = normalizeTaskPriority(value);
  return uiSelect({
    id,
    name,
    value: normalized,
    style: style || undefined,
    options: [
      { value: 'high', label: '🔴 High Priority' },
      { value: 'medium', label: '🟡 Medium Priority' },
      { value: 'low', label: '🟢 Low Priority' }
    ]
  });
}
