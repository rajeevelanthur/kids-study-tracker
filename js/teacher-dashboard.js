/**
 * Kids Study Tracker - Modular Teacher & Classroom Hub
 * Plug-and-play module controlled by data/classroom-config.json
 */

var activeTeacherClassroomId = null;
var activeTeacherTab = 'overview'; // 'overview' | 'students' | 'tasks' | 'notices' | 'reports' | 'analytics' | 'classrooms'
var teacherClassroomsSubTab = 'active'; // 'active' | 'archived'
var teacherStudentSearch = '';
var teacherParentCardSearch = '';
var teacherParentCardStatusFilter = 'all'; // 'all' | 'awaiting' | 'signed'
var teacherTaskViewMode = 'grouped'; // 'grouped' | 'student'
var teacherTaskWeekScope = 'active_week'; // 'active_week' | 'due_today' | 'overdue' | 'completed_week' | 'all_history'
var teacherTaskStudentFilter = '';
var teacherTaskStatusFilter = 'all'; // 'all' | 'pending' | 'submitted' | 'completed'
var teacherActivityChartMode = 'this_week'; // 'this_week' | 'last_7_days'
var teacherActivitySelectedDay = '';
var teacherReportSubTab = 'tasks_log'; // 'tasks_log' | 'students' | 'assignments' | 'parent_cards'
var teacherReportDatePreset = 'this_month'; // 'this_week' | 'this_month' | 'all_time' | 'custom'
var teacherReportStartDate = '';
var teacherReportEndDate = '';
var teacherReportStudentFilter = '';
var teacherReportSubjectFilter = '';
var teacherReportStatusFilter = 'all';
var teacherReportSearch = '';
var teacherReportRowLimit = 25; // 25 | 50 | 0 (all)

function showClassroomDialog({
  icon = 'ℹ️',
  iconBg = '#eef2ff',
  title = 'Confirm',
  message = '',
  contextItems = [],
  bullets = [],
  inputLabel = '',
  inputPlaceholder = '',
  inputDefault = '',
  confirmText = 'Confirm',
  danger = false,
  showCancel = true,
  onConfirm = null
}) {
  const existing = document.getElementById('classroom-app-dialog');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'classroom-app-dialog';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.58);backdrop-filter:blur(3px);z-index:10050;display:flex;align-items:center;justify-content:center;padding:12px;';
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };

  overlay.innerHTML = `
    <div class="card" style="width:100%;max-width:410px;padding:0;border-radius:16px;background:var(--bg-surface);box-shadow:0 24px 48px rgba(15,23,42,0.26);border:1px solid var(--border-color);font-family:inherit;overflow:hidden;" onclick="event.stopPropagation()">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid var(--border-color);">
        <div style="display:flex;align-items:center;gap:9px;">
          <div style="width:32px;height:32px;border-radius:9px;background:${iconBg};display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0;">${icon}</div>
          <h3 style="margin:0;font-size:14.5px;font-weight:800;color:var(--text-main);">${escapeHtml(title)}</h3>
        </div>
        <button type="button" onclick="document.getElementById('classroom-app-dialog').remove()" style="width:28px;height:28px;border-radius:50%;border:1px solid var(--border-color);background:var(--bg-surface-alt);color:var(--text-muted);font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;">✕</button>
      </div>
      <div style="padding:14px 16px;display:flex;flex-direction:column;gap:10px;">
        ${contextItems.length > 0 ? `
          <div style="background:var(--bg-surface-alt);border:1px solid var(--border-color);border-radius:10px;padding:9px 12px;display:flex;flex-direction:column;gap:4px;">
            ${contextItems.map(item => `
              <div style="font-size:12.5px;color:var(--text-main);line-height:1.4;display:flex;gap:6px;align-items:baseline;">
                <span style="font-weight:700;color:var(--text-muted);flex-shrink:0;">${escapeHtml(item.label)}:</span>
                <span style="font-weight:800;color:var(--text-main);word-break:break-word;">${escapeHtml(item.value)}</span>
              </div>
            `).join('')}
          </div>
        ` : ''}
        ${message ? `<div style="font-size:13px;color:var(--text-main);line-height:1.45;">${escapeHtml(message)}</div>` : ''}
        ${bullets.length > 0 ? `
          <ul style="margin:0;padding-left:18px;font-size:12.5px;color:var(--text-muted);line-height:1.55;display:flex;flex-direction:column;gap:3px;">
            ${bullets.map(b => `<li>${escapeHtml(b)}</li>`).join('')}
          </ul>
        ` : ''}
        ${inputLabel ? `
          <div>
            <label style="font-size:11.5px;font-weight:700;color:var(--text-muted);display:block;margin-bottom:4px;">${escapeHtml(inputLabel)}</label>
            <input id="classroom-dialog-input" type="text" value="${escapeHtml(inputDefault)}" placeholder="${escapeHtml(inputPlaceholder)}" style="width:100%;height:36px;padding:0 10px;border:1px solid var(--border-color);border-radius:8px;font-size:13px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);box-sizing:border-box;">
          </div>
        ` : ''}
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;padding:10px 16px;background:var(--bg-surface-alt);border-top:1px solid var(--border-color);">
        ${showCancel ? `<button type="button" id="classroom-dialog-cancel" class="btn btn-secondary" style="height:35px;padding:0 14px;font-size:12.5px;">Cancel</button>` : ''}
        <button type="button" id="classroom-dialog-confirm" class="btn ${danger ? '' : 'btn-primary'}" style="height:35px;padding:0 16px;font-size:12.5px;font-weight:700;${danger ? 'background:#dc2626;color:#fff;border:none;' : ''}">${escapeHtml(confirmText)}</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  const cancelBtn = document.getElementById('classroom-dialog-cancel');
  if (cancelBtn) cancelBtn.onclick = () => overlay.remove();

  const confirmBtn = document.getElementById('classroom-dialog-confirm');
  if (confirmBtn) {
    confirmBtn.onclick = () => {
      const valEl = document.getElementById('classroom-dialog-input');
      const val = valEl ? valEl.value.trim() : '';
      overlay.remove();
      if (typeof onConfirm === 'function') onConfirm(val);
    };
  }
  const inp = document.getElementById('classroom-dialog-input');
  if (inp) setTimeout(() => inp.focus(), 50);
}

function isClassroomFeatureEnabled() {
  const cfg = (typeof MasterDataLoader !== 'undefined') ? MasterDataLoader.getClassroomConfig() : null;
  return !cfg || !cfg.featureFlags || cfg.featureFlags.enableClassrooms !== false;
}

function exitTeacherMode() {
  if (typeof isTeacherMode !== 'undefined') {
    isTeacherMode = false;
  }
  if (typeof renderApp === 'function') renderApp();
}

function selectTeacherClassroom(classroomId) {
  activeTeacherClassroomId = classroomId;
  renderApp();
}

function switchClassroomFromSheet(classroomId) {
  const modal = document.getElementById('classroom-switcher-sheet-modal');
  if (modal) modal.remove();
  selectTeacherClassroom(classroomId);
}

function openClassroomSwitcherSheet() {
  const currentUser = store.getCurrentUser();
  if (!currentUser) return;
  const classrooms = store.getTeacherClassrooms(currentUser.id);
  const existing = document.getElementById('classroom-switcher-sheet-modal');
  if (existing) existing.remove();

  const wrapper = document.createElement('div');
  wrapper.innerHTML = `
    <div class="modal-overlay sheet-overlay" id="classroom-switcher-sheet-modal" onclick="if(event.target===this)this.remove()">
      <div class="bottom-sheet-card" onclick="event.stopPropagation()">
        <div class="bottom-sheet-drag-handle"></div>

        <div class="bottom-sheet-header">
          <div class="bottom-sheet-header-left">
            <h3 class="bottom-sheet-title">Switch Classroom</h3>
            <p class="bottom-sheet-subtitle">Select a classroom to manage students, tasks, and reports</p>
          </div>
          <button type="button" class="bottom-sheet-close" onclick="document.getElementById('classroom-switcher-sheet-modal').remove()" title="Close">✕</button>
        </div>

        <div class="bottom-sheet-students-list">
          ${classrooms.map(c => {
            const isSelected = c.id === activeTeacherClassroomId;
            const stCount = store.getClassroomEnrollments(c.id, 'active').length;
            const pendingCount = store.getClassroomEnrollments(c.id, 'pending').length;
            const reviewCount = store.getTasksForClassroom(c.id).filter(t => t.status === 'submitted').length;
            const metaParts = [`👥 ${stCount} Student${stCount === 1 ? '' : 's'}`];
            if (pendingCount > 0) metaParts.push(`🚪 ${pendingCount} Join Request${pendingCount > 1 ? 's' : ''}`);
            if (reviewCount > 0) metaParts.push(`📥 ${reviewCount} Review${reviewCount > 1 ? 's' : ''}`);

            return `
              <div class="bottom-sheet-student-item ${isSelected ? 'active-item' : ''}" onclick="switchClassroomFromSheet('${escapeHtml(c.id)}')" role="button" tabindex="0" style="align-items:center;gap:10px;padding:12px 14px;">
                <div class="bottom-sheet-student-left" style="min-width:0;flex:1;align-items:center;gap:12px;">
                  <div class="bottom-sheet-student-avatar" style="flex-shrink:0;">🏫</div>
                  <div class="bottom-sheet-student-info" style="min-width:0;flex:1;display:flex;flex-direction:column;gap:4px;">
                    <div class="bottom-sheet-student-name-row" style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;">
                      <span class="bottom-sheet-student-name" style="line-height:1.25;word-break:break-word;">${escapeHtml(c.name)}</span>
                      <span class="bottom-sheet-grade-badge" style="white-space:nowrap;flex-shrink:0;">${escapeHtml(c.code)}</span>
                      ${c.grade && c.grade !== 'general' ? `<span class="bottom-sheet-board-badge" style="white-space:nowrap;flex-shrink:0;">Class ${escapeHtml(c.grade)}</span>` : ''}
                    </div>
                    <div class="bottom-sheet-student-meta" style="line-height:1.35;">${metaParts.join(' • ')}</div>
                  </div>
                </div>
                ${isSelected
                  ? `<span class="bottom-sheet-active-badge" style="white-space:nowrap;flex-shrink:0;">✓ Active</span>`
                  : `<span class="bottom-sheet-select-btn" style="white-space:nowrap;flex-shrink:0;">Select</span>`}
              </div>
            `;
          }).join('')}
        </div>

        <div class="bottom-sheet-footer">
          <button type="button" class="btn-sheet-add-child" onclick="document.getElementById('classroom-switcher-sheet-modal').remove(); openCreateClassroomModal();">
            <span>➕</span> <span>Create New Classroom</span>
          </button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(wrapper.firstElementChild);
}

function getTeacherPageHeading(tab) {
  switch (tab) {
    case 'classrooms': return '🏫 My Classrooms';
    case 'students': return 'Students Directory';
    case 'tasks': return 'Task Manager';
    case 'notices': return 'Notices & Materials';
    case 'reports': return 'Parent Progress Cards';
    case 'analytics': return 'Classroom Reports';
    case 'help': return 'Help & User Guide';
    case 'support': return 'Contact Support';
    default: return 'Dashboard & Widgets';
  }
}

function switchTeacherHubTab(tab) {
  activeTeacherTab = tab;
  if (typeof toggleMobileSidebar === 'function') {
    toggleMobileSidebar(false);
  }
  renderApp();
}

function animateCopyButtonSuccess(btn) {
  if (!btn || !btn.isConnected) return;
  if (!btn.dataset.origHtml) {
    btn.dataset.origHtml = btn.innerHTML;
    btn.dataset.origBg = btn.style.background || '';
    btn.dataset.origColor = btn.style.color || '';
    btn.dataset.origBorder = btn.style.borderColor || '';
  }
  if (btn._copyResetTimer) clearTimeout(btn._copyResetTimer);
  btn.style.transition = 'transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.2s ease, color 0.2s ease, border-color 0.2s ease';
  btn.style.background = '#10b981';
  btn.style.color = '#ffffff';
  btn.style.borderColor = '#059669';
  btn.style.transform = 'scale(1.08)';
  btn.innerHTML = '✓ Copied';
  setTimeout(() => {
    if (btn.isConnected) btn.style.transform = 'scale(1)';
  }, 150);
  btn._copyResetTimer = setTimeout(() => {
    if (!btn.isConnected) return;
    btn.innerHTML = btn.dataset.origHtml;
    btn.style.background = btn.dataset.origBg;
    btn.style.color = btn.dataset.origColor;
    btn.style.borderColor = btn.dataset.origBorder;
    btn.style.transform = '';
    delete btn.dataset.origHtml;
  }, 1800);
}

function copyTextWithFallback(text, successMsg, dialogOpts, triggerBtn = null) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      if (triggerBtn) animateCopyButtonSuccess(triggerBtn);
      if (typeof showToast === 'function') showToast(successMsg, 'success');
    }).catch(() => showClassroomDialog(dialogOpts));
  } else {
    showClassroomDialog(dialogOpts);
  }
}

function copyClassroomCode(code, triggerBtn = null) {
  copyTextWithFallback(
    code,
    `📋 Class code ${code} copied!`,
    {
      icon: '🏷️',
      title: 'Copy Class Code',
      message: 'Share this Class Code with your students or parents:',
      inputLabel: 'Class Code',
      inputDefault: code,
      confirmText: 'Done',
      showCancel: false
    },
    triggerBtn
  );
}

function copyClassroomJoinLink(code, triggerBtn = null) {
  const baseUrl = window.location.origin + window.location.pathname;
  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  const envSuffix = (isLocalhost && typeof CURRENT_ENV_KEY !== 'undefined' && CURRENT_ENV_KEY === 'demo') ? '&env=demo' : '';
  const joinUrl = `${baseUrl}?join=${encodeURIComponent(code)}${envSuffix}`;
  copyTextWithFallback(
    joinUrl,
    `🔗 Join link copied! Share code ${code} with your students.`,
    {
      icon: '🔗',
      title: 'Share Classroom Join Link',
      message: `Share this link or Class Code (${code}) with your students:`,
      inputLabel: 'Join Link',
      inputDefault: joinUrl,
      confirmText: 'Done',
      showCancel: false
    },
    triggerBtn
  );
}

function isAllowedAttachmentDomain(url) {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const cfg = (typeof MasterDataLoader !== 'undefined') ? MasterDataLoader.getClassroomConfig() : null;
    const allowed = (cfg && cfg.attachments && Array.isArray(cfg.attachments.allowedDomains))
      ? cfg.attachments.allowedDomains
      : [];
    if (allowed.length === 0) return true;
    const host = parsed.hostname.toLowerCase();
    return allowed.some(d => host === d || host.endsWith('.' + d));
  } catch (e) {
    return false;
  }
}

const FALLBACK_SUBJECT_ICONS = {
  'All Subjects / General': '📚',
  'Mathematics': '📐',
  'Science': '🔬',
  'English': '📖',
  'Malayalam': '🌴',
  'Hindi': '🇮🇳',
  'Social Science': '🌍',
  'Physics': '⚡',
  'Chemistry': '🧪',
  'Biology': '🧬',
  'Computer Science / IT': '💻'
};

function getClassroomSubjectItemsForSelection(syllabus, grade) {
  const base = [{ name: 'All Subjects / General', icon: '📚' }];
  if (!grade || grade === 'general') {
    return [
      ...base,
      ...['Mathematics', 'Science', 'English', 'Malayalam', 'Hindi', 'Social Science', 'Physics', 'Chemistry', 'Biology', 'Computer Science / IT']
        .map(name => ({ name, icon: FALLBACK_SUBJECT_ICONS[name] || '📚' }))
    ];
  }
  const master = (typeof MasterDataLoader !== 'undefined' && MasterDataLoader.getSyllabus)
    ? MasterDataLoader.getSyllabus()
    : null;
  const sylKey = (syllabus || '').toLowerCase().includes('cbse') ? 'cbse' : 'kerala';
  const gradeSubjects = master && master[sylKey] && Array.isArray(master[sylKey][String(grade)])
    ? master[sylKey][String(grade)].filter(s => s && s.name).map(s => ({ name: s.name, icon: s.icon || FALLBACK_SUBJECT_ICONS[s.name] || '📚' }))
    : [];
  if (gradeSubjects.length > 0) {
    return [...base, ...gradeSubjects];
  }
  return [
    ...base,
    ...['Mathematics', 'Science', 'English', 'Malayalam', 'Hindi', 'Social Science']
      .map(name => ({ name, icon: FALLBACK_SUBJECT_ICONS[name] || '📚' }))
  ];
}

function getClassroomSubjectsForSelection(syllabus, grade) {
  return getClassroomSubjectItemsForSelection(syllabus, grade).map(s => s.name);
}

function updateCreateClassroomSubjects() {
  const sylEl = document.getElementById('cls-syllabus');
  const gradeEl = document.getElementById('cls-grade');
  const subjEl = document.getElementById('cls-subject');
  if (!sylEl || !gradeEl || !subjEl) return;
  const items = getClassroomSubjectItemsForSelection(sylEl.value, gradeEl.value);
  const prev = subjEl.value;
  subjEl.innerHTML = items.map(s => `<option value="${escapeHtml(s.name)}">${s.icon} ${escapeHtml(s.name)}</option>`).join('');
  if (items.some(s => s.name === prev)) subjEl.value = prev;
}

function openCreateClassroomModal(editClassroomId = null) {
  const cfg = (typeof MasterDataLoader !== 'undefined') ? MasterDataLoader.getClassroomConfig() : {};
  const syllabusOpts = (cfg.syllabusOptions && cfg.syllabusOptions.length)
    ? cfg.syllabusOptions
    : ['Kerala State Syllabus', 'CBSE', 'ICSE', 'Custom / Tuition'];
  const currentUser = store.getCurrentUser();
  const currentFamily = store.getCurrentFamily();
  const editCls = editClassroomId ? store.getClassroomById(editClassroomId) : null;
  const defaultInstitution = (editCls && editCls.institution) ||
    (currentUser && currentUser.institution) ||
    (currentFamily && (currentFamily.institution || (currentFamily.type === 'teacher' ? currentFamily.name : ''))) || '';

  const selSyllabus = (editCls && editCls.syllabus) || syllabusOpts[0];
  const selGrade = (editCls && editCls.grade) ? String(editCls.grade) : 'general';
  const initialSubjectItems = getClassroomSubjectItemsForSelection(selSyllabus, selGrade);
  const selSubject = (editCls && editCls.subject && initialSubjectItems.some(s => s.name === editCls.subject))
    ? editCls.subject
    : initialSubjectItems[0].name;

  const modal = document.createElement('div');
  modal.id = 'classroom-create-modal';
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.55);backdrop-filter:blur(3px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:10px;';
  modal.innerHTML = `
    <div class="card" style="width:100%;max-width:440px;padding:0;border-radius:16px;background:var(--bg-surface);max-height:94vh;overflow-y:auto;box-shadow:0 24px 48px rgba(15,23,42,0.24);border:1px solid var(--border-color);">
      <!-- Crisp SaaS Header -->
      <div style="display:flex;justify-content:space-between;align-items:center;padding:11px 16px;border-bottom:1px solid var(--border-color);background:var(--bg-surface);border-radius:16px 16px 0 0;">
        <div style="display:flex;align-items:center;gap:9px;min-width:0;">
          <div style="width:30px;height:30px;border-radius:8px;background:#ecfdf5;display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0;">${editCls ? '✏️' : '🏫'}</div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0;">
            <h3 style="margin:0;font-size:14.5px;font-weight:800;color:var(--text-main);">${editCls ? 'Edit Classroom' : 'Create Classroom'}</h3>
            ${editCls ? `<span style="font-size:10.5px;font-weight:700;color:#059669;background:#ecfdf5;padding:1px 7px;border-radius:99px;">${escapeHtml(editCls.code)}</span>` : ''}
          </div>
        </div>
        <button type="button" onclick="document.getElementById('classroom-create-modal').remove()" style="width:28px;height:28px;border-radius:50%;border:1px solid var(--border-color);background:var(--bg-surface-alt);color:var(--text-muted);font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;">✕</button>
      </div>

      <!-- Compact Zero-Scroll Form Body -->
      <form onsubmit="handleCreateClassroomSubmit(event)" style="display:flex;flex-direction:column;font-family:inherit;margin:0;">
        <input type="hidden" id="cls-edit-id" value="${editCls ? escapeHtml(editCls.id) : ''}">
        <div style="padding:12px 16px;display:flex;flex-direction:column;gap:8px;">
          <div>
            <label style="font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.3px;display:block;margin-bottom:3px;">Classroom Name <span style="color:#dc2626;">*</span></label>
            <input id="cls-name" required value="${editCls ? escapeHtml(editCls.name) : ''}" placeholder="e.g. Class 8 Maths - Batch A" style="width:100%;height:36px;padding:0 10px;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);box-sizing:border-box;">
          </div>

          <div>
            <label style="font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.3px;display:block;margin-bottom:3px;">Institution / School / Centre <span style="color:#dc2626;">*</span> ${defaultInstitution ? '<span style="color:#059669;text-transform:none;font-weight:600;">(Auto-filled)</span>' : ''}</label>
            <input id="cls-inst" required value="${escapeHtml(defaultInstitution)}" placeholder="e.g. Bright Minds Academy (or Teacher Name)" style="width:100%;height:36px;padding:0 10px;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);box-sizing:border-box;">
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <div>
              <label style="font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.3px;display:block;margin-bottom:3px;">Syllabus <span style="color:#dc2626;">*</span></label>
              <select id="cls-syllabus" onchange="updateCreateClassroomSubjects()" style="width:100%;min-height:36px;padding:7px 10px;line-height:1.35;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);box-sizing:border-box;">
                ${syllabusOpts.map(s => `<option value="${escapeHtml(s)}" ${s === selSyllabus ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label style="font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.3px;display:block;margin-bottom:3px;">Class / Standard <span style="color:#dc2626;">*</span></label>
              <select id="cls-grade" onchange="updateCreateClassroomSubjects()" style="width:100%;min-height:36px;padding:7px 10px;line-height:1.35;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);box-sizing:border-box;">
                <option value="general" ${selGrade === 'general' ? 'selected' : ''}>General / All</option>
                ${[1,2,3,4,5,6,7,8,9,10,11,12].map(g => `<option value="${g}" ${selGrade === String(g) ? 'selected' : ''}>Class ${g}${g === 11 ? ' (+1)' : (g === 12 ? ' (+2)' : '')}</option>`).join('')}
              </select>
            </div>
          </div>

          <div>
            <label style="font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.3px;display:block;margin-bottom:3px;">Subject <span style="color:#dc2626;">*</span></label>
            <select id="cls-subject" style="width:100%;min-height:36px;padding:7px 10px;line-height:1.35;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);box-sizing:border-box;">
              ${initialSubjectItems.map(s => `<option value="${escapeHtml(s.name)}" ${s.name === selSubject ? 'selected' : ''}>${s.icon} ${escapeHtml(s.name)}</option>`).join('')}
            </select>
          </div>

          <div>
            <label style="font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.3px;display:block;margin-bottom:3px;">Description</label>
            <textarea id="cls-desc" rows="1" placeholder="Daily homework, problem sets, and test series..." style="width:100%;min-height:42px;padding:7px 10px;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);resize:vertical;box-sizing:border-box;line-height:1.35;">${editCls && editCls.description ? escapeHtml(editCls.description) : ''}</textarea>
          </div>

          <div>
            <input id="cls-attach" type="url" value="${editCls && editCls.attachmentUrl ? escapeHtml(editCls.attachmentUrl) : ''}" placeholder="🔗 Optional Google Drive / Docs resource link..." style="width:100%;height:34px;padding:0 10px;border:1px dashed var(--border-color);border-radius:8px;font-size:12px;font-family:inherit;background:var(--bg-surface-alt);color:var(--text-main);box-sizing:border-box;">
          </div>
        </div>

        <!-- Clean Footer Bar -->
        <div style="display:flex;justify-content:flex-end;gap:8px;padding:10px 16px;background:var(--bg-surface-alt);border-top:1px solid var(--border-color);border-radius:0 0 16px 16px;">
          <button type="button" onclick="document.getElementById('classroom-create-modal').remove()" class="btn btn-secondary" style="height:36px;padding:0 14px;font-size:12.5px;">Cancel</button>
          <button type="submit" class="btn btn-primary" style="height:36px;padding:0 16px;font-size:12.5px;font-weight:700;">${editCls ? 'Save Changes' : 'Create Classroom'}</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);
}

async function handleCreateClassroomSubmit(e) {
  e.preventDefault();
  const currentUser = store.getCurrentUser();
  if (!currentUser) return;

  const editId = document.getElementById('cls-edit-id') ? document.getElementById('cls-edit-id').value.trim() : '';
  const name = document.getElementById('cls-name').value.trim();
  const description = document.getElementById('cls-desc').value.trim();
  const rawInstitution = document.getElementById('cls-inst').value.trim();
  const syllabus = document.getElementById('cls-syllabus').value;
  const grade = document.getElementById('cls-grade') ? document.getElementById('cls-grade').value : 'general';
  const subject = document.getElementById('cls-subject') ? document.getElementById('cls-subject').value : 'All Subjects / General';
  const attachmentUrl = document.getElementById('cls-attach').value.trim();

  if (!name) return;
  if (!rawInstitution) {
    if (typeof showToast === 'function') showToast('Please enter an Institution / Centre Name (or your name).', 'warning');
    const instEl = document.getElementById('cls-inst');
    if (instEl) instEl.focus();
    return;
  }
  const institution = rawInstitution || currentUser.institution || currentUser.name || 'Classroom';
  if (attachmentUrl && !isAllowedAttachmentDomain(attachmentUrl)) {
    showToast('Please use a valid Google Drive, Docs, YouTube, Dropbox, or OneDrive URL.', 'warning');
    return;
  }

  const submitBtn = e.target.querySelector('button[type="submit"]');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = editId ? '⏳ Saving...' : '⏳ Creating & Syncing...';
  }

  if (editId) {
    const updated = store.updateClassroom(editId, {
      name,
      description,
      institution,
      syllabus,
      grade,
      subject,
      attachmentUrl
    });
    if (updated && typeof CloudSync !== 'undefined') {
      await Promise.race([
        CloudSync.setDoc('classrooms', editId, updated),
        new Promise(resolve => setTimeout(resolve, 4000))
      ]);
    }
    if (typeof showToast === 'function') {
      showToast(`✏️ Classroom "${name}" updated!`, 'success');
    }
    activeTeacherClassroomId = editId;
  } else {
    const created = store.createClassroom({
      teacherId: currentUser.id,
      teacherName: currentUser.name,
      name,
      description,
      institution,
      syllabus,
      grade,
      subject,
      attachmentUrl
    });

    let synced = false;
    if (typeof CloudSync !== 'undefined') {
      synced = await Promise.race([
        CloudSync.setDoc('classrooms', created.id, created),
        new Promise(resolve => setTimeout(() => resolve(false), 5000))
      ]);
    }
    if (!synced && typeof showToast === 'function') {
      showToast('⚠️ Saved locally, but cloud sync had a delay. Check your internet connection.', 'warning');
    } else if (synced && typeof showToast === 'function') {
      showToast(`☁️ Classroom "${created.name}" (${created.code}) synced to cloud!`, 'success');
    }

    activeTeacherClassroomId = created.id;
  }

  const modal = document.getElementById('classroom-create-modal');
  if (modal) modal.remove();
  renderApp();
}

function handleArchiveClassroom(classroomId) {
  const cls = store.getClassroomById(classroomId);
  if (!cls) return;
  showClassroomDialog({
    icon: '📦',
    iconBg: '#fffbeb',
    title: 'Archive Classroom?',
    message: `Archive "${cls.name}" (${cls.code})?`,
    bullets: [
      'It will be hidden from your active Teacher Hub dashboard.',
      'Students will no longer see it in their active classroom list.',
      'You can restore it anytime from the Archived section.'
    ],
    confirmText: 'Archive Classroom',
    onConfirm: () => {
      store.archiveClassroom(classroomId);
      if (activeTeacherClassroomId === classroomId) activeTeacherClassroomId = null;
      if (typeof showToast === 'function') showToast(`📦 "${cls.name}" moved to Archive.`, 'success');
      renderApp();
    }
  });
}

function handleRestoreClassroom(classroomId) {
  const cls = store.getClassroomById(classroomId);
  if (!cls) return;
  store.restoreClassroom(classroomId);
  activeTeacherClassroomId = classroomId;
  const modal = document.getElementById('archived-classrooms-modal');
  if (modal) modal.remove();
  if (typeof showToast === 'function') showToast(`♻️ "${cls.name}" restored to Active Classrooms!`, 'success');
  renderApp();
}

function handleDeleteClassroom(classroomId) {
  const cls = store.getClassroomById(classroomId);
  if (!cls) return;
  const enrollments = store.getClassroomEnrollments(classroomId);
  showClassroomDialog({
    icon: '🗑️',
    iconBg: '#fef2f2',
    title: 'Delete Classroom Permanently?',
    message: `Delete "${cls.name}" (${cls.code})? This action cannot be undone.`,
    bullets: [
      `${enrollments.length} enrolled/pending student(s) will be unlinked.`,
      'Unfinished homework tasks and notices will be removed.',
      'Completed student points and parent reports remain safe.'
    ],
    confirmText: 'Delete Permanently',
    danger: true,
    onConfirm: () => {
      store.deleteClassroom(classroomId);
      if (activeTeacherClassroomId === classroomId) activeTeacherClassroomId = null;
      const archModal = document.getElementById('archived-classrooms-modal');
      if (archModal) archModal.remove();
      if (typeof showToast === 'function') showToast(`🗑️ "${cls.name}" deleted and students unlinked.`, 'success');
      renderApp();
    }
  });
}

function openArchivedClassroomsModal() {
  const currentUser = store.getCurrentUser();
  if (!currentUser) return;
  const archived = (typeof store.getTeacherArchivedClassrooms === 'function')
    ? store.getTeacherArchivedClassrooms(currentUser.id)
    : [];

  const existing = document.getElementById('archived-classrooms-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'archived-classrooms-modal';
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;';
  modal.innerHTML = `
    <div class="card" style="width:100%;max-width:540px;padding:20px;border-radius:16px;background:var(--bg-surface);max-height:85vh;overflow-y:auto;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <h3 style="margin:0;font-size:16px;font-weight:800;">📦 Archived Classrooms (${archived.length})</h3>
        <button onclick="document.getElementById('archived-classrooms-modal').remove()" class="btn btn-secondary" style="padding:4px 10px;">✕</button>
      </div>
      ${archived.length === 0 ? `
        <div style="text-align:center;padding:28px;color:var(--text-muted);font-size:13px;">No archived classrooms.</div>
      ` : `
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${archived.map(c => {
            const stCount = store.getClassroomEnrollments(c.id, 'active').length;
            return `
              <div style="border:1px solid var(--border-color);background:var(--bg-surface-alt);border-radius:12px;padding:12px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
                <div>
                  <div style="font-size:14px;font-weight:800;">${escapeHtml(c.name)} <span style="font-size:11px;color:var(--text-muted);">(${escapeHtml(c.code)})</span></div>
                  <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">
                    ${escapeHtml(c.syllabus || 'General')}${c.grade && c.grade !== 'general' ? ` • Class ${escapeHtml(c.grade)}` : ''}${c.subject ? ` • ${escapeHtml(c.subject)}` : ''} • ${stCount} Student(s)
                  </div>
                </div>
                <div style="display:flex;gap:6px;">
                  <button onclick="handleRestoreClassroom('${escapeHtml(c.id)}')" class="btn btn-primary" style="font-size:11.5px;padding:6px 10px;">♻️ Restore</button>
                  <button onclick="handleDeleteClassroom('${escapeHtml(c.id)}')" class="btn btn-secondary" style="font-size:11.5px;padding:6px 10px;color:#e11d48;">🗑️ Delete</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    </div>
  `;
  document.body.appendChild(modal);
}

function handleClassroomTaskCategoryChange(selectElem) {
  if (!selectElem) return;
  const opt = selectElem.options[selectElem.selectedIndex];
  const ptsInput = document.getElementById('ctask-points');
  if (opt && opt.dataset && opt.dataset.pts && ptsInput) {
    ptsInput.value = opt.dataset.pts;
  }
}

function toggleClassroomAssignTarget(mode) {
  const box = document.getElementById('ctask-students-wrapper');
  if (!box) return;
  box.style.display = mode === 'specific' ? 'flex' : 'none';
}

function filterAssignTaskStudents(query) {
  const q = (query || '').trim().toLowerCase();
  document.querySelectorAll('.ctask-student-row').forEach(row => {
    const name = (row.dataset.name || '').toLowerCase();
    row.style.display = !q || name.includes(q) ? 'flex' : 'none';
  });
}

function updateSelectedTaskStudentsCount() {
  const countEl = document.getElementById('ctask-selected-count');
  if (!countEl) return;
  const count = document.querySelectorAll('.ctask-student-cb:checked').length;
  countEl.textContent = `${count} selected`;
}

function setAllAssignTaskStudents(checked) {
  document.querySelectorAll('.ctask-student-row').forEach(row => {
    if (row.style.display !== 'none') {
      const cb = row.querySelector('.ctask-student-cb');
      if (cb) cb.checked = checked;
    }
  });
  updateSelectedTaskStudentsCount();
}

function openAssignClassroomTaskModal(preselectedStudentId = null) {
  const cls = store.getClassroomById(activeTeacherClassroomId);
  if (!cls) return;
  const activeStudents = store.getClassroomEnrollments(cls.id, 'active');
  if (activeStudents.length === 0) {
    showClassroomDialog({
      icon: '🎓',
      title: 'No Enrolled Students Yet',
      message: 'Approve student join requests first before assigning a task.',
      confirmText: 'Got It',
      showCancel: false
    });
    return;
  }

  const categories = (typeof store.getCategories === 'function') ? store.getCategories() : [
    { id: 'homework', label: 'Homework / Writing Exercise', icon: '✍️', defaultPoints: 10 }
  ];
  const defaultCat = categories.find(c => c.id === 'homework') || categories[0];
  const defaultPts = (defaultCat && defaultCat.defaultPoints) ? defaultCat.defaultPoints : 10;

  const subjectItems = getClassroomSubjectItemsForSelection(cls.syllabus, cls.grade);
  if (cls.subject && !subjectItems.some(s => s.name === cls.subject)) {
    subjectItems.unshift({ name: cls.subject, icon: FALLBACK_SUBJECT_ICONS[cls.subject] || '📚' });
  }
  const defaultSubject = (cls.subject && cls.subject !== 'All Subjects / General') ? cls.subject : subjectItems[0].name;
  const fixedStudent = preselectedStudentId ? activeStudents.find(s => s.studentId === preselectedStudentId) : null;
  const fixedMeta = fixedStudent ? getEnrollmentDisplayMeta(fixedStudent) : null;

  const modal = document.createElement('div');
  modal.id = 'classroom-task-modal';
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.55);backdrop-filter:blur(3px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:10px;';
  modal.innerHTML = `
    <div class="card" style="width:100%;max-width:440px;padding:0;border-radius:16px;background:var(--bg-surface);max-height:94vh;overflow-y:auto;box-shadow:0 24px 48px rgba(15,23,42,0.24);border:1px solid var(--border-color);">
      <!-- Crisp SaaS Header -->
      <div style="display:flex;justify-content:space-between;align-items:center;padding:11px 16px;border-bottom:1px solid var(--border-color);background:var(--bg-surface);border-radius:16px 16px 0 0;">
        <div style="display:flex;align-items:center;gap:9px;min-width:0;">
          <div style="width:30px;height:30px;border-radius:8px;background:#eef2ff;display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0;">📝</div>
          <div style="min-width:0;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <h3 style="margin:0;font-size:14.5px;font-weight:800;color:var(--text-main);">Assign Task</h3>
              <span style="font-size:10.5px;font-weight:700;color:#4f46e5;background:#eef2ff;padding:1px 7px;border-radius:99px;white-space:nowrap;">${escapeHtml(cls.name)}</span>
            </div>
          </div>
        </div>
        <button type="button" onclick="document.getElementById('classroom-task-modal').remove()" style="width:28px;height:28px;border-radius:50%;border:1px solid var(--border-color);background:var(--bg-surface-alt);color:var(--text-muted);font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;">✕</button>
      </div>

      <!-- Compact Zero-Scroll Form Body -->
      <form onsubmit="handleAssignClassroomTaskSubmit(event)" style="display:flex;flex-direction:column;font-family:inherit;margin:0;">
        <div style="padding:12px 16px;display:flex;flex-direction:column;gap:8px;">
          <div>
            <label style="font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.3px;display:block;margin-bottom:3px;">Subject <span style="color:#dc2626;">*</span></label>
            <select id="ctask-subject" required style="width:100%;min-height:36px;padding:7px 10px;line-height:1.35;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);box-sizing:border-box;">
              ${subjectItems.map(s => `<option value="${escapeHtml(s.name)}" data-icon="${escapeHtml(s.icon)}" ${s.name === defaultSubject ? 'selected' : ''}>${s.icon} ${escapeHtml(s.name)}</option>`).join('')}
            </select>
          </div>

          <div>
            <label style="font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.3px;display:block;margin-bottom:3px;">Task Category <span style="color:#dc2626;">*</span></label>
            <select id="ctask-category" required onchange="handleClassroomTaskCategoryChange(this)" style="width:100%;min-height:36px;padding:7px 10px;line-height:1.35;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);box-sizing:border-box;">
              ${categories.map(c => `
                <option value="${escapeHtml(c.id)}" data-pts="${c.defaultPoints || 10}" ${c.id === defaultCat.id ? 'selected' : ''}>
                  ${c.icon || '🏷️'} ${escapeHtml(c.label)}
                </option>
              `).join('')}
            </select>
          </div>

          <div>
            <label style="font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.3px;display:block;margin-bottom:3px;">Task Title <span style="color:#dc2626;">*</span></label>
            <input id="ctask-title" required placeholder="e.g. Chapter 4 Reading &amp; Summary" style="width:100%;height:36px;padding:0 10px;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);box-sizing:border-box;">
          </div>

          <div>
            <label style="font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.3px;display:block;margin-bottom:3px;">Description / Instructions</label>
            <textarea id="ctask-desc" rows="1" placeholder="Clear instructions or page numbers..." style="width:100%;min-height:42px;padding:7px 10px;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);resize:vertical;box-sizing:border-box;line-height:1.35;"></textarea>
          </div>

          <div style="display:grid;grid-template-columns:1fr 88px;gap:8px;">
            <div>
              <label style="font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.3px;display:block;margin-bottom:3px;">Due Date</label>
              <input id="ctask-date" type="date" value="${TODAY_STR}" style="width:100%;height:36px;padding:0 9px;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);box-sizing:border-box;">
            </div>
            <div>
              <label style="font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.3px;display:block;margin-bottom:3px;">Points</label>
              <input id="ctask-points" type="number" min="1" max="100" value="${defaultPts}" style="width:100%;height:36px;padding:0 8px;border:1px solid var(--border-color);border-radius:8px;font-size:13px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);box-sizing:border-box;text-align:center;font-weight:800;">
            </div>
          </div>

          <div>
            <input id="ctask-attach" type="url" placeholder="🔗 Optional Google Drive / YouTube worksheet link..." style="width:100%;height:34px;padding:0 10px;border:1px dashed var(--border-color);border-radius:8px;font-size:12px;font-family:inherit;background:var(--bg-surface-alt);color:var(--text-main);box-sizing:border-box;">
          </div>

          ${fixedStudent ? `
            <input type="hidden" id="ctask-fixed-student-id" value="${escapeHtml(fixedStudent.studentId)}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:9px;background:#eef2ff;border:1px solid #c7d2fe;">
              <div style="display:flex;align-items:center;gap:7px;">
                <span style="font-size:15px;">${fixedMeta.avatar}</span>
                <div style="font-size:12px;font-weight:700;color:#3730a3;">
                  Assigning to: <strong>${escapeHtml(fixedStudent.studentName)}</strong>
                  ${fixedMeta.gradeLabel ? `<span style="font-weight:600;color:#4f46e5;"> • ${escapeHtml(fixedMeta.gradeLabel)}</span>` : ''}
                </div>
              </div>
              <span style="font-size:10.5px;font-weight:700;color:#4f46e5;background:#fff;padding:2px 7px;border-radius:99px;">🎯 Individual</span>
            </div>
          ` : `
            <div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;background:var(--bg-surface-alt);padding:3px;border-radius:9px;border:1px solid var(--border-color);">
                <label style="display:flex;align-items:center;justify-content:center;gap:5px;height:30px;border-radius:7px;font-size:12px;font-weight:700;cursor:pointer;text-align:center;">
                  <input type="radio" name="ctaskTargetMode" value="all" checked onchange="toggleClassroomAssignTarget('all')">
                  <span>👥 All Students (${activeStudents.length})</span>
                </label>
                <label style="display:flex;align-items:center;justify-content:center;gap:5px;height:30px;border-radius:7px;font-size:12px;font-weight:700;cursor:pointer;text-align:center;">
                  <input type="radio" name="ctaskTargetMode" value="specific" onchange="toggleClassroomAssignTarget('specific')">
                  <span>🎯 Specific</span>
                </label>
              </div>
              <div id="ctask-students-wrapper" style="display:none;flex-direction:column;gap:5px;border:1px solid var(--border-color);border-radius:9px;padding:7px;margin-top:6px;background:var(--bg-surface-alt);">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                  <input type="text" oninput="filterAssignTaskStudents(this.value)" placeholder="🔍 Search student..." style="flex:1;min-width:100px;height:28px;padding:0 8px;border:1px solid var(--border-color);border-radius:6px;font-size:11.5px;font-family:inherit;background:var(--bg-surface);">
                  <div style="display:flex;align-items:center;gap:5px;font-size:11px;white-space:nowrap;">
                    <span id="ctask-selected-count" style="font-weight:700;color:var(--primary);">${activeStudents.length} sel</span>
                    <button type="button" onclick="setAllAssignTaskStudents(true)" style="background:none;border:none;color:var(--primary);font-weight:700;cursor:pointer;padding:2px;">All</button>
                    <button type="button" onclick="setAllAssignTaskStudents(false)" style="background:none;border:none;color:var(--text-muted);font-weight:700;cursor:pointer;padding:2px;">Clear</button>
                  </div>
                </div>
                <div style="max-height:105px;overflow-y:auto;display:flex;flex-direction:column;gap:3px;">
                  ${activeStudents.map(s => `
                    <label class="ctask-student-row" data-name="${escapeHtml(s.studentName)} ${escapeHtml(s.parentName)}" style="display:flex;align-items:center;gap:7px;font-size:12px;cursor:pointer;padding:4px 7px;border-radius:6px;background:var(--bg-surface);border:1px solid var(--border-color);">
                      <input type="checkbox" class="ctask-student-cb" value="${escapeHtml(s.studentId)}" checked onchange="updateSelectedTaskStudentsCount()">
                      <span>${escapeHtml(s.studentName)} <span style="font-size:10.5px;color:var(--text-muted);">(${escapeHtml(s.parentName)})</span></span>
                    </label>
                  `).join('')}
                </div>
              </div>
            </div>
          `}
        </div>

        <!-- Clean Footer Bar -->
        <div style="display:flex;justify-content:flex-end;gap:8px;padding:10px 16px;background:var(--bg-surface-alt);border-top:1px solid var(--border-color);border-radius:0 0 16px 16px;">
          <button type="button" onclick="document.getElementById('classroom-task-modal').remove()" class="btn btn-secondary" style="height:36px;padding:0 14px;font-size:12.5px;">Cancel</button>
          <button type="submit" class="btn btn-primary" style="height:36px;padding:0 16px;font-size:12.5px;font-weight:700;">${fixedStudent ? `Assign to ${escapeHtml(fixedStudent.studentName)}` : 'Assign Task'}</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);
}

function handleAssignClassroomTaskSubmit(e) {
  e.preventDefault();
  const currentUser = store.getCurrentUser();
  const cls = store.getClassroomById(activeTeacherClassroomId);
  if (!currentUser || !cls) return;

  const title = document.getElementById('ctask-title').value.trim();
  const description = document.getElementById('ctask-desc') ? document.getElementById('ctask-desc').value.trim() : '';
  const subjSelect = document.getElementById('ctask-subject');
  const subjectName = (subjSelect && subjSelect.value) ? subjSelect.value : 'General';
  const subjectIcon = (subjSelect && subjSelect.options[subjSelect.selectedIndex] && subjSelect.options[subjSelect.selectedIndex].dataset.icon)
    ? subjSelect.options[subjSelect.selectedIndex].dataset.icon
    : '📚';
  const categoryId = document.getElementById('ctask-category') ? document.getElementById('ctask-category').value : 'homework';
  const categories = (typeof store.getCategories === 'function') ? store.getCategories() : [];
  const catObj = categories.find(c => c.id === categoryId) || { id: categoryId, label: 'Homework / Writing Exercise' };
  const date = document.getElementById('ctask-date').value || TODAY_STR;
  const points = parseInt(document.getElementById('ctask-points').value, 10) || 10;
  const attachmentUrl = document.getElementById('ctask-attach').value.trim();

  if (!title) return;
  if (attachmentUrl && !isAllowedAttachmentDomain(attachmentUrl)) {
    showToast('Please use a valid Google Drive, Docs, YouTube, Dropbox, or OneDrive URL.', 'warning');
    return;
  }

  const enrollments = store.getClassroomEnrollments(cls.id, 'active');
  const fixedStudentEl = document.getElementById('ctask-fixed-student-id');
  const fixedStudentId = fixedStudentEl ? fixedStudentEl.value.trim() : '';
  const targetRadio = document.querySelector('input[name="ctaskTargetMode"]:checked');
  const targetMode = fixedStudentId ? 'individual' : (targetRadio ? targetRadio.value : 'all');
  const selectedIds = fixedStudentId
    ? [fixedStudentId]
    : (targetMode === 'all'
        ? enrollments.map(s => s.studentId)
        : Array.from(document.querySelectorAll('.ctask-student-cb:checked')).map(cb => cb.value));

  if (selectedIds.length === 0) {
    showToast('Please select at least one student.', 'warning');
    return;
  }

  const batchId = `batch_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const targetScope = fixedStudentId ? 'individual' : (targetMode === 'all' ? 'all' : (selectedIds.length === 1 ? 'individual' : 'specific'));

  selectedIds.forEach((studentId, idx) => {
    const enr = enrollments.find(item => item.studentId === studentId);
    store.addTask({
      id: `task_cls_${Date.now()}_${idx}_${Math.floor(Math.random() * 1000)}`,
      batchId,
      targetScope,
      childId: studentId,
      familyId: enr ? enr.familyId : '',
      title,
      description,
      subjectName,
      subjectIcon,
      category: catObj.id,
      taskType: catObj.id,
      taskTypeName: catObj.label,
      date,
      points,
      status: 'pending',
      source: 'classroom',
      classroomId: cls.id,
      classroomName: cls.name,
      institutionName: cls.institution || currentUser.institution || currentUser.name,
      teacherId: currentUser.id,
      teacherName: currentUser.name,
      attachmentUrl,
      createdAt: new Date().toISOString()
    });
  });

  if (typeof showToast === 'function') {
    showToast(`📝 Task "${title}" assigned to ${selectedIds.length} student(s)!`, 'success');
  }
  const modal = document.getElementById('classroom-task-modal');
  if (modal) modal.remove();
  renderApp();
}

function handleTeacherApproveEnrollment(enrollmentId) {
  store.approveEnrollment(enrollmentId);
  renderApp();
}

function handleTeacherRemoveEnrollment(enrollmentId, studentName) {
  showClassroomDialog({
    icon: '🚪',
    iconBg: '#fef2f2',
    title: 'Remove Student?',
    message: `Remove ${studentName} from this classroom? They can request to join again later if needed.`,
    confirmText: 'Remove Student',
    danger: true,
    onConfirm: () => {
      store.rejectOrRemoveEnrollment(enrollmentId);
      if (typeof showToast === 'function') showToast(`Removed ${studentName} from classroom.`, 'success');
      renderApp();
    }
  });
}

function handleTeacherApproveTask(taskId) {
  const task = store.getTaskById(taskId);
  if (!task) return;
  const child = store.getUserById(task.childId) || { name: 'Student' };
  const stickers = (typeof ENCOURAGEMENT_STICKERS !== 'undefined' && Array.isArray(ENCOURAGEMENT_STICKERS))
    ? ENCOURAGEMENT_STICKERS
    : [
        { icon: '⭐', label: 'Star Student!' },
        { icon: '🏆', label: 'Awesome!' },
        { icon: '💯', label: '100% Effort!' },
        { icon: '🚀', label: 'Super Fast!' },
        { icon: '🧠', label: 'Smart Thinker!' },
        { icon: '👏', label: 'Well Done!' }
      ];
  const quickChips = (typeof QUICK_REMARK_TEMPLATES !== 'undefined' && Array.isArray(QUICK_REMARK_TEMPLATES))
    ? QUICK_REMARK_TEMPLATES
    : ['Excellent work!', 'Neat handwriting!', 'Great effort!', 'Keep it up!'];

  const existing = document.getElementById('teacher-approve-modal');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'teacher-approve-modal';
  overlay.className = 'modal-overlay';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.58);backdrop-filter:blur(3px);z-index:10050;display:flex;align-items:center;justify-content:center;padding:12px;';
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };

  overlay.innerHTML = `
    <div class="modal-card" style="max-width:480px;width:100%;padding:0;border-radius:16px;background:var(--bg-surface);max-height:92vh;overflow-y:auto;box-shadow:0 24px 48px rgba(15,23,42,0.26);border:1px solid var(--border-color);font-family:inherit;" onclick="event.stopPropagation()">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid var(--border-color);">
        <div style="display:flex;align-items:center;gap:9px;">
          <span style="font-size:24px;">⭐</span>
          <div>
            <h3 style="margin:0;font-size:15px;font-weight:800;color:var(--text-main);">Approve Task &amp; Send Sticker</h3>
            <span style="font-size:11.5px;color:var(--text-muted);font-weight:600;">For ${escapeHtml(child.name)}</span>
          </div>
        </div>
        <button type="button" onclick="document.getElementById('teacher-approve-modal').remove()" style="width:28px;height:28px;border-radius:50%;border:1px solid var(--border-color);background:var(--bg-surface-alt);color:var(--text-muted);font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;">✕</button>
      </div>

      <form onsubmit="handleSaveTeacherTaskApproval(event, '${escapeHtml(task.id)}')" style="margin:0;">
        <div style="padding:12px 16px;display:flex;flex-direction:column;gap:10px;">
          <!-- Task Summary Box -->
          <div style="background:var(--bg-surface-alt);border:1px solid var(--border-color);border-radius:10px;padding:10px 12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;">
              <span style="font-size:11.5px;font-weight:700;color:var(--primary);">${task.subjectIcon || '📚'} ${escapeHtml(task.subjectName || 'Classroom')}</span>
              <span class="task-points-pill" style="font-size:11.5px;font-weight:800;">+${task.points || 10} Points</span>
            </div>
            <div style="font-size:13.5px;font-weight:800;color:var(--text-main);">${escapeHtml(task.title)}</div>
          </div>

          <!-- 1. Choose Digital Sticker -->
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <span style="font-size:12px;font-weight:700;color:var(--text-main);">1. Choose a Reward Sticker 🎨</span>
              <span id="teacher-sticker-badge" style="font-size:11px;font-weight:700;color:#047857;background:#ecfdf5;border:1px solid #a7f3d0;padding:2px 8px;border-radius:99px;">
                ${stickers[0].icon} ${escapeHtml(stickers[0].label)}
              </span>
            </div>
            <input type="hidden" id="teacher-approve-sticker" value="${escapeHtml(stickers[0].icon)}" />
            <input type="hidden" id="teacher-approve-sticker-text" value="${escapeHtml(stickers[0].label)}" />
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
              ${stickers.map((s, idx) => `
                <div class="teacher-sticker-opt"
                     id="t-sticker-opt-${idx}"
                     onclick="selectTeacherApprovalSticker('${escapeHtml(s.icon)}', '${escapeHtml(s.label)}', ${idx})"
                     style="cursor:pointer;border:2px solid ${idx === 0 ? 'var(--primary)' : 'var(--border-color)'};background:${idx === 0 ? 'rgba(79,70,229,0.08)' : 'var(--bg-surface)'};border-radius:9px;padding:7px 4px;text-align:center;transition:all 0.15s;">
                  <div style="font-size:22px;line-height:1;margin-bottom:3px;">${s.icon}</div>
                  <div style="font-size:10.5px;font-weight:700;color:var(--text-main);line-height:1.15;">${escapeHtml(s.label)}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- 2. Teacher Remarks + Quick Chips -->
          <div>
            <label style="font-size:12px;font-weight:700;color:var(--text-main);display:block;margin-bottom:4px;">2. Teacher Remarks for ${escapeHtml(child.name)} 💬</label>
            <input type="text" id="teacher-approve-remark-input" value="Excellent work! Well done! ⭐" placeholder="e.g. Great effort! Neat work!" maxlength="150" style="width:100%;height:36px;padding:0 10px;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);box-sizing:border-box;" />
            <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:7px;">
              ${quickChips.map(tmpl => `
                <button type="button" onclick="document.getElementById('teacher-approve-remark-input').value='${escapeHtml(tmpl)}'" style="background:var(--bg-surface-alt);border:1px solid var(--border-color);border-radius:99px;padding:3px 9px;font-size:11px;color:var(--text-muted);cursor:pointer;font-family:inherit;">
                  + ${escapeHtml(tmpl)}
                </button>
              `).join('')}
            </div>
          </div>
        </div>

        <div style="display:flex;justify-content:flex-end;gap:8px;padding:10px 16px;background:var(--bg-surface-alt);border-top:1px solid var(--border-color);">
          <button type="button" onclick="document.getElementById('teacher-approve-modal').remove()" class="btn btn-secondary" style="height:36px;padding:0 14px;font-size:12.5px;">Cancel</button>
          <button type="submit" class="btn btn-primary" style="height:36px;padding:0 16px;font-size:12.5px;font-weight:700;">✓ Approve &amp; Award +${task.points || 10} Pts</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(overlay);
}

function selectTeacherApprovalSticker(icon, label, idx) {
  const iconEl = document.getElementById('teacher-approve-sticker');
  const textEl = document.getElementById('teacher-approve-sticker-text');
  const badgeEl = document.getElementById('teacher-sticker-badge');
  if (iconEl) iconEl.value = icon;
  if (textEl) textEl.value = label;
  if (badgeEl) badgeEl.textContent = `${icon} ${label}`;

  document.querySelectorAll('.teacher-sticker-opt').forEach((card, i) => {
    card.style.borderColor = i === idx ? 'var(--primary)' : 'var(--border-color)';
    card.style.background = i === idx ? 'rgba(79,70,229,0.08)' : 'var(--bg-surface)';
  });
}

function handleSaveTeacherTaskApproval(e, taskId) {
  e.preventDefault();
  const sticker = document.getElementById('teacher-approve-sticker')?.value || '⭐';
  const stickerText = document.getElementById('teacher-approve-sticker-text')?.value || 'Star Student!';
  const remarks = document.getElementById('teacher-approve-remark-input')?.value.trim() || 'Well done!';

  store.updateTask(taskId, {
    status: 'completed',
    teacherRemarks: remarks,
    praiseSticker: sticker,
    praiseStickerText: stickerText,
    praiseNote: remarks,
    approvedAt: new Date().toISOString()
  });

  const task = store.getTaskById(taskId);
  if (task && task.childId) {
    const child = store.getUserById(task.childId);
    if (child) {
      const pts = Number(task.points || 10);
      store.updateUser(child.id, {
        weeklyPoints: Number(child.weeklyPoints || 0) + pts,
        totalPoints: Number(child.totalPoints || 0) + pts
      });
    }
  }

  const modal = document.getElementById('teacher-approve-modal');
  if (modal) modal.remove();
  if (typeof showToast === 'function') showToast(`🎉 Task approved & ${sticker} sticker sent!`, 'success');
  renderApp();
}

function handleTeacherRevisionTask(taskId) {
  const task = store.getTaskById(taskId);
  const student = task ? store.getUserById(task.childId) : null;
  const contextItems = [];
  if (task && task.title) contextItems.push({ label: '📝 Task', value: task.title });
  if (student && student.name) contextItems.push({ label: '🎓 Student', value: student.name });

  showClassroomDialog({
    icon: '↩️',
    iconBg: '#fffbeb',
    title: 'Request Revision',
    contextItems,
    message: 'Send this task back to the student with a helpful note.',
    inputLabel: 'Revision Note *',
    inputPlaceholder: 'e.g. Please re-check question 3 and resubmit.',
    confirmText: 'Send for Revision',
    onConfirm: (remarks) => {
      if (!remarks) {
        showToast('Please enter a revision note for the student.', 'warning');
        return;
      }
      store.updateTask(taskId, {
        status: 'pending',
        revisionRequested: true,
        teacherRemarks: remarks
      });
      if (typeof showToast === 'function') showToast('↩️ Revision requested from student.', 'success');
      renderApp();
    }
  });
}

function handlePostTeacherNotice(e) {
  e.preventDefault();
  const currentUser = store.getCurrentUser();
  const cls = store.getClassroomById(activeTeacherClassroomId);
  if (!currentUser || !cls) return;

  const form = e.target;
  const msgInput = (form && form.querySelector('[name="noticeMessage"]')) || document.getElementById('teacher-quick-notice-msg');
  const linkInput = (form && form.querySelector('[name="noticeLink"]')) || document.getElementById('teacher-quick-notice-link');
  const message = msgInput ? msgInput.value.trim() : '';
  const attachmentUrl = linkInput ? linkInput.value.trim() : '';

  if (!message) return;
  if (attachmentUrl && !isAllowedAttachmentDomain(attachmentUrl)) {
    showToast('Please use a valid Google Drive, Docs, YouTube, Dropbox, or OneDrive URL.', 'warning');
    return;
  }

  store.addClassroomNotice({
    classroomId: cls.id,
    teacherId: currentUser.id,
    teacherName: currentUser.name,
    message,
    attachmentUrl
  });
  if (typeof showToast === 'function') {
    showToast('📢 Notice posted to classroom!', 'success');
  }
  renderApp();
}

function renderTeacherNoticesTab(notices) {
  const sortedNotices = [...(notices || [])].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  return `
    <div style="display:flex;flex-direction:column;gap:14px;">
      <!-- Create Notice Form -->
      <div style="border:1px solid #c7d2fe;background:#eef2ff;border-radius:14px;padding:14px 16px;">
        <div style="font-size:14px;font-weight:800;color:#3730a3;margin-bottom:8px;">✍️ Post New Notice / Study Material</div>
        <form onsubmit="handlePostTeacherNotice(event)" style="display:flex;flex-direction:column;gap:8px;">
          <textarea name="noticeMessage" required rows="3" placeholder="Write your notice or announcement here... (Any https:// link pasted here will automatically become clickable!)" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #c7d2fe;border-radius:10px;font-size:13px;font-family:inherit;background:#fff;color:var(--text-main);resize:vertical;line-height:1.45;"></textarea>
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
            <input name="noticeLink" type="url" placeholder="Optional Google Drive / YouTube / Study Material URL (https://...)" style="flex:1;min-width:220px;height:38px;box-sizing:border-box;padding:0 12px;border:1px solid #c7d2fe;border-radius:10px;font-size:12.5px;font-family:inherit;background:#fff;color:var(--text-main);">
            <button type="submit" class="btn btn-primary" style="height:38px;padding:0 18px;font-size:13px;font-weight:700;display:inline-flex;align-items:center;gap:6px;">📢 Post Notice</button>
          </div>
        </form>
      </div>

      <!-- Notices List -->
      <div style="display:flex;flex-direction:column;gap:10px;">
        <div style="font-size:13.5px;font-weight:800;color:var(--text-main);">📢 Classroom Notices (${sortedNotices.length})</div>
        ${sortedNotices.length === 0 ? `
          <div style="font-size:13px;color:var(--text-muted);padding:16px;text-align:center;border:1px dashed var(--border-color);border-radius:12px;">No notices posted yet. Use the box above to post your first notice!</div>
        ` : sortedNotices.map((n, idx) => {
          const isLatest = idx === 0;
          const dateLabel = n.createdAt ? new Date(n.createdAt).toLocaleString() : 'Recently';
          return `
            <div style="border:${isLatest ? '2px solid #f59e0b' : '1px solid var(--border-color)'};background:${isLatest ? '#fffbeb' : 'var(--bg-surface-alt)'};border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:10px;">
              <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  ${isLatest ? `<span style="font-size:10.5px;font-weight:900;background:#f59e0b;color:#fff;padding:3px 9px;border-radius:99px;letter-spacing:0.4px;">🆕 LATEST</span>` : ''}
                  <span style="font-size:11.5px;font-weight:800;background:${isLatest ? '#fef3c7' : 'var(--bg-surface)'};color:${isLatest ? '#92400e' : 'var(--text-main)'};border:1px solid ${isLatest ? '#fde68a' : 'var(--border-color)'};padding:3px 9px;border-radius:8px;">📅 ${escapeHtml(dateLabel)}</span>
                </div>
                ${n.teacherName ? `<span style="font-size:11px;font-weight:700;color:var(--text-muted);">🧑‍🏫 ${escapeHtml(n.teacherName)}</span>` : ''}
              </div>

              <div style="background:#fff;border:1px solid ${isLatest ? '#fde68a' : 'var(--border-color)'};border-radius:10px;padding:11px 13px;font-size:13.5px;font-weight:600;color:var(--text-main);line-height:1.5;">
                ${linkifyNoticeText(n.message)}
              </div>

              ${n.attachmentUrl ? `
                <div>
                  <a href="${escapeHtml(n.attachmentUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:8px;background:#eef2ff;border:1px solid #c7d2fe;color:#4f46e5;font-size:12px;font-weight:800;text-decoration:none;">
                    📎 Open Study Material ↗
                  </a>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function toggleReportStudentDropdown() {
  const menu = document.getElementById('rep-student-dd-menu');
  if (!menu) return;
  const isOpen = menu.style.display === 'flex';
  menu.style.display = isOpen ? 'none' : 'flex';
  if (!isOpen) {
    const searchInput = document.getElementById('rep-student-dd-search');
    if (searchInput) {
      searchInput.value = '';
      filterReportStudentDropdown('');
      setTimeout(() => searchInput.focus(), 30);
    }
  }
}

function filterReportStudentDropdown(query) {
  const q = (query || '').trim().toLowerCase();
  document.querySelectorAll('.rep-student-dd-item').forEach(el => {
    const label = (el.dataset.label || '').toLowerCase();
    el.style.display = !q || label.includes(q) ? 'flex' : 'none';
  });
}

function selectReportStudentFromDropdown(studentId, displayLabel) {
  const hiddenInput = document.getElementById('rep-student');
  const btnLabel = document.getElementById('rep-student-dd-label');
  const menu = document.getElementById('rep-student-dd-menu');
  if (hiddenInput) hiddenInput.value = studentId;
  if (btnLabel) btnLabel.textContent = displayLabel;
  if (menu) menu.style.display = 'none';
  document.querySelectorAll('.rep-student-dd-item').forEach(el => {
    const isSel = el.dataset.studentId === studentId;
    el.style.background = isSel ? '#eef2ff' : 'transparent';
    el.style.color = isSel ? '#4f46e5' : 'var(--text-main)';
    el.style.fontWeight = isSel ? '800' : '600';
    const chk = el.querySelector('.rep-student-dd-check');
    if (chk) chk.style.display = isSel ? 'inline' : 'none';
  });
}

function openSendProgressReportModal(studentId = null, editReportId = null) {
  const cls = store.getClassroomById(activeTeacherClassroomId);
  if (!cls) return;
  const students = store.getClassroomEnrollments(cls.id, 'active');
  const existingReport = editReportId
    ? store.getAllProgressReports().find(r => r.id === editReportId)
    : null;
  if (existingReport && existingReport.acknowledgedByParent) {
    if (typeof showToast === 'function') showToast('Signed-off reports cannot be edited.', 'warning');
    return;
  }
  if (!existingReport && students.length === 0) {
    showClassroomDialog({
      icon: '📄',
      title: 'No Enrolled Students',
      message: 'There are no enrolled students in this classroom to generate a report for.',
      confirmText: 'Got It',
      showCancel: false
    });
    return;
  }

  const existingModal = document.getElementById('classroom-report-modal');
  if (existingModal) existingModal.remove();

  const targetStudentId = existingReport ? existingReport.studentId : (studentId || (students[0] && students[0].studentId) || '');
  const selectedStudent = students.find(s => s.studentId === targetStudentId) || students[0] || null;
  const selectedLabel = selectedStudent
    ? `🎓 ${selectedStudent.studentName} (${selectedStudent.parentName || 'Parent'})`
    : (existingReport ? `🎓 ${existingReport.studentName}` : 'Select Student');
  const defaultPeriod = existingReport
    ? (existingReport.periodLabel || '')
    : new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' });
  const defaultRemarks = existingReport ? (existingReport.remarks || '') : '';
  const quickReportRemarks = [
    'Consistent effort and great progress!',
    'Good improvement, keep practicing daily.',
    'Active participation and neat homework.',
    'Needs more focus on timely submissions.'
  ];

  const modal = document.createElement('div');
  modal.id = 'classroom-report-modal';
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.58);backdrop-filter:blur(3px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:14px;';
  modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
  modal.innerHTML = `
    <div class="card" style="width:100%;max-width:470px;padding:0;border-radius:16px;background:var(--bg-surface);box-shadow:0 24px 48px rgba(15,23,42,0.26);border:1px solid var(--border-color);font-family:inherit;overflow:visible;" onclick="event.stopPropagation()">
      <!-- Header -->
      <div style="display:flex;justify-content:space-between;align-items:center;padding:14px 18px;border-bottom:1px solid var(--border-color);border-radius:16px 16px 0 0;background:var(--bg-surface);">
        <div style="display:flex;align-items:center;gap:10px;">
          <div style="width:36px;height:36px;border-radius:10px;background:#eef2ff;border:1px solid #c7d2fe;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;">${existingReport ? '✏️' : '📄'}</div>
          <div>
            <h3 style="margin:0;font-size:15.5px;font-weight:800;color:var(--text-main);">${existingReport ? 'Edit Progress Report' : 'Publish Progress Report'}</h3>
            <div style="font-size:11.5px;color:var(--text-muted);font-weight:600;">${escapeHtml(cls.name)} • Parent Card</div>
          </div>
        </div>
        <button type="button" onclick="document.getElementById('classroom-report-modal').remove()" style="width:30px;height:30px;border-radius:50%;border:1px solid var(--border-color);background:var(--bg-surface-alt);color:var(--text-muted);font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;">✕</button>
      </div>

      <!-- Form Body -->
      <form onsubmit="handlePublishReportSubmit(event, '${existingReport ? escapeHtml(existingReport.id) : ''}')" style="margin:0;">
        <div style="padding:16px 18px;display:flex;flex-direction:column;gap:14px;">
          <div>
            <label style="font-size:11px;font-weight:800;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.4px;display:block;margin-bottom:5px;">${existingReport ? 'Student' : 'Select Student *'}</label>
            <input type="hidden" id="rep-student" value="${escapeHtml(targetStudentId)}" />
            ${existingReport ? `
              <div style="height:38px;padding:0 12px;border:1px solid var(--border-color);border-radius:10px;background:var(--bg-surface-alt);display:flex;align-items:center;font-size:13px;font-weight:700;color:var(--text-main);">
                ${escapeHtml(selectedLabel)}
              </div>
            ` : `
              <div style="position:relative;">
                <button type="button" id="rep-student-dd-btn" onclick="toggleReportStudentDropdown()" style="width:100%;height:38px;padding:0 12px;border:1px solid var(--border-color);border-radius:10px;font-size:13px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);display:flex;align-items:center;justify-content:space-between;cursor:pointer;font-weight:700;box-sizing:border-box;">
                  <span id="rep-student-dd-label" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(selectedLabel)}</span>
                  <span style="font-size:11px;color:var(--text-muted);flex-shrink:0;margin-left:8px;">▾</span>
                </button>
                <div id="rep-student-dd-menu" style="display:none;position:absolute;top:42px;left:0;right:0;z-index:60;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:12px;box-shadow:0 16px 32px rgba(15,23,42,0.18);padding:8px;flex-direction:column;gap:6px;">
                  <input id="rep-student-dd-search" type="text" oninput="filterReportStudentDropdown(this.value)" placeholder="🔍 Search student or parent name..." style="width:100%;height:34px;padding:0 10px;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-family:inherit;background:var(--bg-surface-alt);color:var(--text-main);box-sizing:border-box;">
                  <div style="max-height:175px;overflow-y:auto;display:flex;flex-direction:column;gap:2px;">
                    ${students.map(s => {
                      const isSel = s.studentId === targetStudentId;
                      const lbl = `🎓 ${s.studentName} (${s.parentName || 'Parent'})`;
                      return `
                        <button type="button" class="rep-student-dd-item" data-student-id="${escapeHtml(s.studentId)}" data-label="${escapeHtml(s.studentName)} ${escapeHtml(s.parentName || '')}" onclick="selectReportStudentFromDropdown('${escapeHtml(s.studentId)}', '${escapeHtml(lbl)}')" style="width:100%;text-align:left;padding:8px 10px;border:none;border-radius:8px;font-size:12.5px;font-family:inherit;cursor:pointer;display:flex;justify-content:space-between;align-items:center;background:${isSel ? '#eef2ff' : 'transparent'};color:${isSel ? '#4f46e5' : 'var(--text-main)'};font-weight:${isSel ? '800' : '600'};">
                          <span>🎓 ${escapeHtml(s.studentName)} <span style="font-size:11px;color:var(--text-muted);font-weight:500;">(${escapeHtml(s.parentName || 'Parent')})</span></span>
                          <span class="rep-student-dd-check" style="display:${isSel ? 'inline' : 'none'};">✓</span>
                        </button>
                      `;
                    }).join('')}
                  </div>
                </div>
              </div>
            `}
          </div>

          <div>
            <label style="font-size:11px;font-weight:800;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.4px;display:block;margin-bottom:5px;">Report Period *</label>
            <input id="rep-period" required value="${escapeHtml(defaultPeriod)}" style="width:100%;height:38px;box-sizing:border-box;padding:0 12px;border:1px solid var(--border-color);border-radius:10px;font-size:13px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);">
          </div>

          <div>
            <label style="font-size:11px;font-weight:800;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.4px;display:block;margin-bottom:5px;">Teacher's Remarks *</label>
            <textarea id="rep-remarks" required rows="3" placeholder="Write student performance evaluation and next steps for parent..." style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid var(--border-color);border-radius:10px;font-size:13px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);resize:vertical;line-height:1.45;">${escapeHtml(defaultRemarks)}</textarea>
            <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;">
              ${quickReportRemarks.map(txt => `
                <button type="button" onclick="document.getElementById('rep-remarks').value='${escapeHtml(txt)}';" style="padding:3px 9px;border-radius:99px;border:1px solid var(--border-color);background:var(--bg-surface-alt);color:var(--text-muted);font-size:11px;font-weight:600;cursor:pointer;font-family:inherit;">+ ${escapeHtml(txt)}</button>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div style="display:flex;justify-content:flex-end;gap:8px;padding:12px 18px;background:var(--bg-surface-alt);border-top:1px solid var(--border-color);border-radius:0 0 16px 16px;">
          <button type="button" onclick="document.getElementById('classroom-report-modal').remove()" class="btn btn-secondary" style="height:36px;padding:0 14px;font-size:12.5px;">Cancel</button>
          <button type="submit" class="btn btn-primary" style="height:36px;padding:0 16px;font-size:12.5px;font-weight:700;">${existingReport ? '💾 Save Changes' : '📤 Send to Parent'}</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);
}

function handlePublishReportSubmit(e, editReportId = '') {
  e.preventDefault();
  const currentUser = store.getCurrentUser();
  const cls = store.getClassroomById(activeTeacherClassroomId);
  if (!currentUser || !cls) return;

  const periodLabel = document.getElementById('rep-period').value.trim() || 'Monthly Report';
  const remarks = document.getElementById('rep-remarks').value.trim();

  if (editReportId) {
    const updated = store.updateProgressReport(editReportId, { periodLabel, remarks });
    const modal = document.getElementById('classroom-report-modal');
    if (modal) modal.remove();
    if (updated && typeof showToast === 'function') {
      showToast('✏️ Progress Report updated!', 'success');
    }
    renderApp();
    return;
  }

  const studentId = document.getElementById('rep-student').value;
  const enr = store.getClassroomEnrollments(cls.id, 'active').find(s => s.studentId === studentId);
  if (!enr) return;

  const studentTasks = store.getTasksForClassroom(cls.id).filter(t => t.childId === studentId);
  const completedTasks = studentTasks.filter(t => t.status === 'completed');
  const earnedPoints = completedTasks.reduce((sum, t) => sum + Number(t.points || 0), 0);

  store.saveProgressReport({
    classroomId: cls.id,
    classroomName: cls.name,
    teacherId: currentUser.id,
    teacherName: currentUser.name,
    studentId,
    studentName: enr.studentName,
    familyId: enr.familyId,
    periodLabel,
    stats: {
      totalTasks: studentTasks.length,
      completedTasks: completedTasks.length,
      completionPct: studentTasks.length > 0 ? Math.round((completedTasks.length / studentTasks.length) * 100) : 0,
      earnedPoints
    },
    remarks
  });

  const modal = document.getElementById('classroom-report-modal');
  if (modal) modal.remove();
  if (typeof showToast === 'function') {
    showToast(`📄 Progress Report published to ${enr.parentName}'s Parent Dashboard!`, 'success');
  }
  renderApp();
}

function handleDeleteProgressReport(reportId, studentName) {
  showClassroomDialog({
    icon: '🗑️',
    iconBg: '#fee2e2',
    title: 'Delete Progress Card?',
    message: `Are you sure you want to delete this unsigned progress card for ${studentName || 'this student'}?`,
    confirmText: 'Delete',
    danger: true,
    onConfirm: () => {
      const deleted = store.deleteProgressReport(reportId);
      if (deleted && typeof showToast === 'function') {
        showToast('🗑️ Progress card deleted.', 'success');
      }
      renderApp();
    }
  });
}

function exportClassroomCsv() {
  const cls = store.getClassroomById(activeTeacherClassroomId);
  if (!cls) return;
  const students = store.getClassroomEnrollments(cls.id, 'active');
  const tasks = store.getTasksForClassroom(cls.id);
  const rows = [['Student Name', 'Parent Name', 'Tasks Assigned', 'Tasks Completed', 'Completion %', 'Classroom Points']];

  students.forEach(s => {
    const stTasks = tasks.filter(t => t.childId === s.studentId);
    const done = stTasks.filter(t => t.status === 'completed');
    const pts = done.reduce((sum, t) => sum + Number(t.points || 0), 0);
    const pct = stTasks.length > 0 ? Math.round((done.length / stTasks.length) * 100) : 0;
    rows.push([s.studentName, s.parentName, stTasks.length, done.length, `${pct}%`, pts]);
  });

  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${cls.code || 'classroom'}_report.csv`;
  link.click();
}

// ==========================================
// PHASE 3: STUDENT JOIN CLASSROOM GATEWAY
// ==========================================
function capturePendingJoinCodeFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const joinCode = params.get('join');
    if (joinCode) {
      sessionStorage.setItem('kst_pending_join_code', joinCode.trim().toUpperCase());
    }
  } catch (e) {}
}
capturePendingJoinCodeFromUrl();

function checkAndOpenPendingJoinModal() {
  try {
    const code = sessionStorage.getItem('kst_pending_join_code');
    const user = store.getCurrentUser();
    if (code && user && (user.role === 'child' || user.role === 'parent') && isClassroomFeatureEnabled()) {
      sessionStorage.removeItem('kst_pending_join_code');
      setTimeout(() => openJoinClassroomModal(code), 150);
    }
  } catch (e) {}
}

function openJoinClassroomModal(prefillCode = '') {
  const currentUser = store.getCurrentUser();
  if (!currentUser) return;
  const children = currentUser.role === 'parent' ? store.getChildren() : [currentUser];
  if (children.length === 0) {
    showClassroomDialog({
      icon: '🧒',
      title: 'Add a Child Profile First',
      message: 'Please add a child profile in your Parent Dashboard before joining a classroom.',
      confirmText: 'Got It',
      showCancel: false
    });
    return;
  }

  const existing = document.getElementById('join-classroom-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'join-classroom-modal';
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;';
  modal.innerHTML = `
    <div class="card" style="width:100%;max-width:420px;padding:20px;border-radius:16px;background:var(--bg-surface);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h3 style="margin:0;font-size:16px;font-weight:800;">🏫 Join a Classroom</h3>
        <button onclick="document.getElementById('join-classroom-modal').remove()" class="btn btn-secondary" style="padding:4px 10px;">✕</button>
      </div>
      <form onsubmit="handleJoinClassroomSubmit(event)" style="display:flex;flex-direction:column;gap:12px;">
        ${currentUser.role === 'parent' ? `
          <div>
            <label style="font-size:12px;font-weight:700;display:block;margin-bottom:4px;">Select Student</label>
            <select id="join-student-id" style="width:100%;padding:9px 12px;border:1px solid var(--border-color);border-radius:10px;font-size:13px;">
              ${children.map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`).join('')}
            </select>
          </div>
        ` : `<input type="hidden" id="join-student-id" value="${escapeHtml(currentUser.id)}">`}
        <div>
          <label style="font-size:12px;font-weight:700;display:block;margin-bottom:4px;">Classroom Code *</label>
          <input id="join-cls-code" required value="${escapeHtml(prefillCode)}" placeholder="e.g. CLS-701" style="width:100%;padding:10px 12px;border:1px solid var(--border-color);border-radius:10px;font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:1px;">
        </div>
        <div style="font-size:11.5px;color:var(--text-muted);line-height:1.4;">
          🔒 Your join request will be sent to the teacher. Classroom tasks will appear once the teacher approves your request.
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px;">
          <button type="button" onclick="document.getElementById('join-classroom-modal').remove()" class="btn btn-secondary">Cancel</button>
          <button type="submit" class="btn btn-primary">Send Join Request</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);
}

async function handleJoinClassroomSubmit(e) {
  e.preventDefault();
  const code = (document.getElementById('join-cls-code').value || '').trim();
  const studentId = document.getElementById('join-student-id').value;
  const cls = (typeof store.fetchClassroomByCodeFromCloud === 'function')
    ? await store.fetchClassroomByCodeFromCloud(code)
    : store.getClassroomByCode(code);
  if (!cls) {
    showClassroomDialog({
      icon: '🔍',
      iconBg: '#fef2f2',
      title: 'Classroom Not Found',
      message: `No classroom found with code "${code}". Please check the code with your teacher and try again.`,
      confirmText: 'Try Again',
      showCancel: false
    });
    return;
  }

  const student = store.getUserById(studentId);
  const family = student && student.familyId ? store.getFamilyById(student.familyId) : store.getCurrentFamily();
  const parentUser = family ? store.getUsersForFamily(family.id).find(u => u.role === 'parent') : null;

  const enr = store.requestToJoinClassroom({
    classroomId: cls.id,
    studentId,
    studentName: student ? student.name : 'Student',
    studentGrade: student && student.grade ? String(student.grade) : '',
    studentSyllabus: student && student.syllabus ? student.syllabus : '',
    studentAvatar: (student && student.avatar) || '🧒',
    familyId: family ? family.id : '',
    familyName: family ? family.name : '',
    familyCode: family ? family.code : '',
    parentName: parentUser ? parentUser.name : (family ? family.name : 'Parent'),
    parentEmail: (family && family.parentEmail) || (parentUser && parentUser.email) || ''
  });

  const modal = document.getElementById('join-classroom-modal');
  if (modal) modal.remove();

  if (enr.status === 'active') {
    showClassroomDialog({
      icon: '🎉',
      iconBg: '#ecfdf5',
      title: 'Enrolled Successfully!',
      message: `Welcome! You are now enrolled in "${cls.name}".`,
      confirmText: 'Go to Dashboard',
      showCancel: false,
      onConfirm: () => renderApp()
    });
  } else {
    showClassroomDialog({
      icon: '⏳',
      iconBg: '#fffbeb',
      title: 'Join Request Sent!',
      message: `Your request has been sent to ${cls.teacherName} for "${cls.name}". You will be admitted once the teacher approves.`,
      confirmText: 'Got It',
      showCancel: false,
      onConfirm: () => renderApp()
    });
  }
}

function getEnrollmentDisplayMeta(req) {
  const st = req.studentId ? store.getUserById(req.studentId) : null;
  const fam = req.familyId ? store.getFamilyById(req.familyId) : null;
  const gradeRaw = req.studentGrade || (st && st.grade) || '';
  const gradeLabel = gradeRaw ? (typeof getGradeLabel === 'function' ? getGradeLabel(gradeRaw) : `Class ${gradeRaw}`) : '';
  const syllabusRaw = req.studentSyllabus || (st && st.syllabus) || '';
  const syllabusShort = syllabusRaw.includes('CBSE') ? 'CBSE' : (syllabusRaw.includes('Kerala') ? 'Kerala State' : syllabusRaw);
  return {
    avatar: req.studentAvatar || (st && st.avatar) || '🧒',
    gradeLabel,
    syllabusFull: syllabusRaw,
    syllabusShort,
    familyName: req.familyName || (fam && fam.name) || '',
    familyCode: req.familyCode || (fam && fam.code) || '',
    parentName: req.parentName || 'Parent',
    parentEmail: req.parentEmail || (fam && fam.parentEmail) || ''
  };
}

function openJoinRequestDetailsModal(enrollmentId) {
  const req = store.getAllEnrollments().find(e => e.id === enrollmentId);
  if (!req) return;
  const isApproved = req.status === 'active' || req.status === 'approved';
  const meta = getEnrollmentDisplayMeta(req);
  const existing = document.getElementById('join-req-details-modal');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'join-req-details-modal';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.58);backdrop-filter:blur(3px);z-index:10050;display:flex;align-items:center;justify-content:center;padding:12px;';
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
  overlay.innerHTML = `
    <div class="card" style="width:100%;max-width:410px;padding:0;border-radius:16px;background:var(--bg-surface);box-shadow:0 24px 48px rgba(15,23,42,0.26);border:1px solid var(--border-color);font-family:inherit;overflow:hidden;" onclick="event.stopPropagation()">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid var(--border-color);">
        <div style="display:flex;align-items:center;gap:9px;">
          <div style="width:34px;height:34px;border-radius:10px;background:#fffbeb;display:flex;align-items:center;justify-content:center;font-size:18px;">${meta.avatar}</div>
          <div>
            <h3 style="margin:0;font-size:14.5px;font-weight:800;color:var(--text-main);">${escapeHtml(req.studentName)}</h3>
            <div style="font-size:11px;color:var(--text-muted);font-weight:600;">${isApproved ? 'Enrolled Student Details' : 'Student Join Request Details'}</div>
          </div>
        </div>
        <button type="button" onclick="document.getElementById('join-req-details-modal').remove()" style="width:28px;height:28px;border-radius:50%;border:1px solid var(--border-color);background:var(--bg-surface-alt);color:var(--text-muted);font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;">✕</button>
      </div>
      <div style="padding:14px 16px;display:flex;flex-direction:column;gap:8px;font-size:12.5px;">
        <div style="display:flex;justify-content:space-between;padding:6px 10px;background:var(--bg-surface-alt);border-radius:8px;">
          <span style="color:var(--text-muted);font-weight:600;">Class / Standard</span>
          <strong style="color:var(--text-main);">${escapeHtml(meta.gradeLabel || 'Not specified')}</strong>
        </div>
        <div style="display:flex;justify-content:space-between;padding:6px 10px;background:var(--bg-surface-alt);border-radius:8px;">
          <span style="color:var(--text-muted);font-weight:600;">Syllabus</span>
          <strong style="color:var(--text-main);">${escapeHtml(meta.syllabusFull || 'Not specified')}</strong>
        </div>
        <div style="display:flex;justify-content:space-between;padding:6px 10px;background:var(--bg-surface-alt);border-radius:8px;">
          <span style="color:var(--text-muted);font-weight:600;">Family Name</span>
          <strong style="color:var(--text-main);">${escapeHtml(meta.familyName || 'Not specified')}${meta.familyCode ? ` (${escapeHtml(meta.familyCode)})` : ''}</strong>
        </div>
        <div style="display:flex;justify-content:space-between;padding:6px 10px;background:var(--bg-surface-alt);border-radius:8px;">
          <span style="color:var(--text-muted);font-weight:600;">Parent Name</span>
          <strong style="color:var(--text-main);">${escapeHtml(meta.parentName)}</strong>
        </div>
        ${meta.parentEmail ? `
          <div style="display:flex;justify-content:space-between;padding:6px 10px;background:var(--bg-surface-alt);border-radius:8px;">
            <span style="color:var(--text-muted);font-weight:600;">Parent Email</span>
            <strong style="color:var(--text-main);">${escapeHtml(meta.parentEmail)}</strong>
          </div>
        ` : ''}
        <div style="display:flex;justify-content:space-between;padding:6px 10px;background:var(--bg-surface-alt);border-radius:8px;">
          <span style="color:var(--text-muted);font-weight:600;">${isApproved ? 'Enrolled On' : 'Requested On'}</span>
          <strong style="color:var(--text-main);">${(isApproved ? (req.approvedAt || req.createdAt) : req.createdAt) ? new Date(isApproved ? (req.approvedAt || req.createdAt) : req.createdAt).toLocaleString() : 'Recently'}</strong>
        </div>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;padding:10px 16px;background:var(--bg-surface-alt);border-top:1px solid var(--border-color);">
        ${isApproved ? `
          <button type="button" onclick="document.getElementById('join-req-details-modal').remove()" class="btn btn-primary" style="height:35px;padding:0 18px;font-size:12.5px;font-weight:700;">Close</button>
        ` : `
          <button type="button" onclick="document.getElementById('join-req-details-modal').remove(); handleTeacherRemoveEnrollment('${escapeHtml(req.id)}','${escapeHtml(req.studentName)}');" class="btn btn-secondary" style="height:35px;padding:0 14px;font-size:12.5px;color:#dc2626;">✕ Decline</button>
          <button type="button" onclick="document.getElementById('join-req-details-modal').remove(); handleTeacherApproveEnrollment('${escapeHtml(req.id)}');" class="btn btn-primary" style="height:35px;padding:0 16px;font-size:12.5px;font-weight:700;">✓ Approve Student</button>
        `}
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
}

function getClassroomDueBadgeHtml(t) {
  if (!t) return '';
  if (t.status === 'completed') {
    return '<span style="font-size:10.5px;font-weight:800;background:#ecfdf5;color:#059669;padding:2px 7px;border-radius:99px;">✅ Completed</span>';
  }
  if (t.date && t.date < TODAY_STR) {
    return '<span style="font-size:10.5px;font-weight:800;background:#fee2e2;color:#b91c1c;padding:2px 7px;border-radius:99px;">🔴 Overdue</span>';
  }
  if (t.date === TODAY_STR) {
    return '<span style="font-size:10.5px;font-weight:800;background:#fef3c7;color:#b45309;padding:2px 7px;border-radius:99px;">🟡 Due Today</span>';
  }
  if (t.date) {
    return '<span style="font-size:10.5px;font-weight:700;background:#eef2ff;color:#4f46e5;padding:2px 7px;border-radius:99px;">🟢 Upcoming</span>';
  }
  return '';
}

function getClassroomTaskBatchKey(t) {
  return t.batchId || `${t.title || ''}|${t.date || ''}|${t.subjectName || ''}`;
}

function getGroupedClassroomAssignments(scopedTasks, allClassroomTasks = null) {
  const sourceForCounts = Array.isArray(allClassroomTasks) ? allClassroomTasks : scopedTasks;
  const scopedKeys = new Set(scopedTasks.map(t => getClassroomTaskBatchKey(t)));
  const map = new Map();
  sourceForCounts.forEach(t => {
    const key = getClassroomTaskBatchKey(t);
    if (!scopedKeys.has(key)) return;
    if (!map.has(key)) {
      map.set(key, { key, sample: t, tasks: [] });
    }
    map.get(key).tasks.push(t);
  });
  return Array.from(map.values()).map(group => {
    const completed = group.tasks.filter(t => t.status === 'completed').length;
    const submitted = group.tasks.filter(t => t.status === 'submitted').length;
    const pending = group.tasks.filter(t => t.status !== 'completed' && t.status !== 'submitted').length;
    return { ...group, completed, submitted, pending, total: group.tasks.length };
  });
}

function openTaskBatchStudentsModal(batchKey) {
  const cls = store.getClassroomById(activeTeacherClassroomId);
  if (!cls) return;
  const clsTasks = store.getTasksForClassroom(cls.id);
  const batchTasks = clsTasks.filter(t => getClassroomTaskBatchKey(t) === batchKey);
  if (batchTasks.length === 0) return;

  const sample = batchTasks[0];
  const existing = document.getElementById('task-batch-students-modal');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'task-batch-students-modal';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.58);backdrop-filter:blur(3px);z-index:10040;display:flex;align-items:center;justify-content:center;padding:12px;';
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
  overlay.innerHTML = `
    <div class="card" style="width:100%;max-width:520px;padding:0;border-radius:16px;background:var(--bg-surface);max-height:88vh;display:flex;flex-direction:column;box-shadow:0 24px 48px rgba(15,23,42,0.26);border:1px solid var(--border-color);font-family:inherit;overflow:hidden;" onclick="event.stopPropagation()">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid var(--border-color);">
        <div>
          <h3 style="margin:0;font-size:14.5px;font-weight:800;color:var(--text-main);">${sample.subjectIcon || '📝'} ${escapeHtml(sample.title)}</h3>
          <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">
            ${escapeHtml(sample.subjectName || '')} • Due: ${escapeHtml(sample.date || '')} • ${batchTasks.length} Student(s)
          </div>
        </div>
        <button type="button" onclick="document.getElementById('task-batch-students-modal').remove()" style="width:28px;height:28px;border-radius:50%;border:1px solid var(--border-color);background:var(--bg-surface-alt);color:var(--text-muted);font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;">✕</button>
      </div>
      <div style="padding:12px 16px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;">
        ${batchTasks.map(t => {
          const st = store.getUserById(t.childId);
          const enr = store.getClassroomEnrollments(cls.id).find(e => e.studentId === t.childId);
          const stName = (st && st.name) || (enr && enr.studentName) || 'Student';
          const statusBadge = t.status === 'completed'
            ? '<span style="font-size:10.5px;font-weight:700;color:#059669;background:#ecfdf5;padding:2px 8px;border-radius:99px;">✅ Done</span>'
            : (t.status === 'submitted'
                ? '<span style="font-size:10.5px;font-weight:700;color:#6d28d9;background:#f5f3ff;padding:2px 8px;border-radius:99px;">🔔 Review</span>'
                : '<span style="font-size:10.5px;font-weight:700;color:#b45309;background:#fffbeb;padding:2px 8px;border-radius:99px;">⏳ Pending</span>');
          return `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;border-radius:10px;border:1px solid var(--border-color);background:var(--bg-surface-alt);">
              <div>
                <div style="font-size:13px;font-weight:700;color:var(--text-main);">${escapeHtml(stName)}</div>
                <div style="margin-top:2px;">${statusBadge}</div>
              </div>
              <div style="display:flex;gap:6px;align-items:center;">
                ${t.status === 'submitted' ? `
                  <button onclick="document.getElementById('task-batch-students-modal').remove(); handleTeacherApproveTask('${escapeHtml(t.id)}');" class="btn btn-primary" style="padding:4px 10px;font-size:11px;">✓ Approve</button>
                  <button onclick="document.getElementById('task-batch-students-modal').remove(); handleTeacherRevisionTask('${escapeHtml(t.id)}');" class="btn btn-secondary" style="padding:4px 8px;font-size:11px;">↩️</button>
                ` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
}

function handleDeleteTaskBatch(batchKey) {
  const cls = store.getClassroomById(activeTeacherClassroomId);
  if (!cls) return;
  const clsTasks = store.getTasksForClassroom(cls.id).filter(t => getClassroomTaskBatchKey(t) === batchKey);
  const unfinished = clsTasks.filter(t => t.status !== 'completed');
  if (unfinished.length === 0) {
    showToast('All tasks in this assignment are already completed.', 'info');
    return;
  }
  showClassroomDialog({
    icon: '🗑️',
    iconBg: '#fef2f2',
    title: 'Delete Unfinished Assignment?',
    message: `Remove ${unfinished.length} pending/submitted task(s) for "${clsTasks[0].title}"? Completed student points remain safe.`,
    confirmText: 'Delete Assignment',
    danger: true,
    onConfirm: () => {
      unfinished.forEach(t => store.deleteTask(t.id));
      if (typeof showToast === 'function') showToast(`🗑️ Removed ${unfinished.length} unfinished task(s).`, 'success');
      renderApp();
    }
  });
}

function handleDeleteSingleClassroomTask(taskId, title) {
  showClassroomDialog({
    icon: '🗑️',
    iconBg: '#fef2f2',
    title: 'Remove Task?',
    message: `Delete "${title}" for this student?`,
    confirmText: 'Delete Task',
    danger: true,
    onConfirm: () => {
      store.deleteTask(taskId);
      if (typeof showToast === 'function') showToast('🗑️ Task deleted.', 'success');
      renderApp();
    }
  });
}

function toggleTeacherStudentDropdown(forceState = null) {
  const menu = document.getElementById('teacher-student-dropdown-menu');
  if (!menu) return;
  const shouldOpen = forceState !== null ? forceState : menu.style.display === 'none';
  menu.style.display = shouldOpen ? 'flex' : 'none';
  if (shouldOpen) {
    const inp = document.getElementById('teacher-student-dropdown-search');
    if (inp) setTimeout(() => inp.focus(), 30);
  }
}

function filterTeacherStudentDropdown(query) {
  const q = (query || '').trim().toLowerCase();
  document.querySelectorAll('.teacher-student-dd-item').forEach(el => {
    const label = (el.dataset.label || '').toLowerCase();
    el.style.display = !q || label.includes(q) ? 'flex' : 'none';
  });
}

function filterTeacherStudentsList(query) {
  teacherStudentSearch = query || '';
  const q = teacherStudentSearch.trim().toLowerCase();
  let visibleCount = 0;
  document.querySelectorAll('.teacher-student-card').forEach(card => {
    const haystack = (card.dataset.search || '').toLowerCase();
    const show = !q || haystack.includes(q);
    card.style.display = show ? 'flex' : 'none';
    if (show) visibleCount++;
  });
  const emptyEl = document.getElementById('teacher-students-empty');
  if (emptyEl) {
    emptyEl.style.display = visibleCount === 0 ? 'block' : 'none';
  }
}

function filterTeacherParentCardsList(query) {
  if (query !== undefined) teacherParentCardSearch = query;
  const q = (teacherParentCardSearch || '').trim().toLowerCase();
  let visibleCount = 0;
  document.querySelectorAll('.teacher-parent-card-item').forEach(card => {
    const haystack = (card.dataset.search || '').toLowerCase();
    const cardStatus = card.dataset.status || 'awaiting';
    const matchesStatus = teacherParentCardStatusFilter === 'all' || cardStatus === teacherParentCardStatusFilter;
    const matchesSearch = !q || haystack.includes(q);
    const show = matchesStatus && matchesSearch;
    card.style.display = show ? 'flex' : 'none';
    if (show) visibleCount++;
  });
  const emptyEl = document.getElementById('teacher-parent-cards-empty');
  if (emptyEl) {
    emptyEl.style.display = visibleCount === 0 ? 'block' : 'none';
  }
}

function handleTeacherReportSearchInput(inputEl) {
  const pos = inputEl ? inputEl.selectionStart : null;
  teacherReportSearch = inputEl ? inputEl.value : '';
  renderApp();
  const nextInput = document.getElementById('teacher-report-search-input');
  if (nextInput) {
    nextInput.focus();
    if (pos !== null && typeof nextInput.setSelectionRange === 'function') {
      nextInput.setSelectionRange(pos, pos);
    }
  }
}

function selectTeacherStudentFromDropdown(studentId) {
  teacherTaskStudentFilter = studentId || '';
  const menu = document.getElementById('teacher-student-dropdown-menu');
  if (menu) menu.style.display = 'none';
  renderApp();
}

function filterClassroomTasksByReportDate(tasks) {
  if (!Array.isArray(tasks)) return [];
  const now = new Date();
  let startStr = '';
  let endStr = '';

  if (teacherReportDatePreset === 'this_week') {
    const day = now.getDay();
    const diffToMon = (day === 0 ? -6 : 1 - day);
    const mon = new Date(now);
    mon.setDate(now.getDate() + diffToMon);
    const sun = new Date(mon);
    sun.setDate(mon.getDate() + 6);
    startStr = getFormattedDate(mon);
    endStr = getFormattedDate(sun);
  } else if (teacherReportDatePreset === 'this_month') {
    const first = new Date(now.getFullYear(), now.getMonth(), 1);
    const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    startStr = getFormattedDate(first);
    endStr = getFormattedDate(last);
  } else if (teacherReportDatePreset === 'custom') {
    startStr = teacherReportStartDate || '';
    endStr = teacherReportEndDate || '';
  } else {
    return tasks;
  }

  return tasks.filter(t => {
    const d = t.date || (t.createdAt ? t.createdAt.slice(0, 10) : '');
    if (!d) return true;
    if (startStr && d < startStr) return false;
    if (endStr && d > endStr) return false;
    return true;
  });
}

function getFilteredClassroomReportTasks(tasks) {
  let list = filterClassroomTasksByReportDate(tasks);
  if (teacherReportStudentFilter) {
    list = list.filter(t => t.childId === teacherReportStudentFilter);
  }
  if (teacherReportSubjectFilter) {
    list = list.filter(t => (t.subjectName || 'General') === teacherReportSubjectFilter);
  }
  if (teacherReportStatusFilter === 'completed') {
    list = list.filter(t => t.status === 'completed');
  } else if (teacherReportStatusFilter === 'submitted') {
    list = list.filter(t => t.status === 'submitted');
  } else if (teacherReportStatusFilter === 'pending') {
    list = list.filter(t => t.status !== 'completed' && t.status !== 'submitted');
  }
  if (teacherReportSearch.trim()) {
    const q = teacherReportSearch.trim().toLowerCase();
    list = list.filter(t =>
      (t.title || '').toLowerCase().includes(q) ||
      (t.description || '').toLowerCase().includes(q) ||
      (t.subjectName || '').toLowerCase().includes(q)
    );
  }
  return list;
}

function downloadCsvRows(filename, rows) {
  const csv = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
}

function exportActiveClassroomReportCsv() {
  const cls = store.getClassroomById(activeTeacherClassroomId);
  if (!cls) return;
  const code = cls.code || 'classroom';
  const filteredTasks = getFilteredClassroomReportTasks(store.getTasksForClassroom(cls.id));

  if (teacherReportSubTab === 'tasks_log') {
    const rows = [['Due Date', 'Student', 'Subject', 'Task Title', 'Description', 'Category', 'Points', 'Status', 'Teacher Remarks']];
    filteredTasks.forEach(t => {
      const st = store.getUserById(t.childId);
      rows.push([
        t.date || '',
        st ? st.name : 'Student',
        t.subjectName || '',
        t.title || '',
        t.description || '',
        t.taskTypeName || t.category || '',
        t.points || 10,
        t.status || 'pending',
        t.teacherRemarks || ''
      ]);
    });
    downloadCsvRows(`${code}_detailed_tasks_log.csv`, rows);
    if (typeof showToast === 'function') showToast('⬇️ Detailed Tasks CSV exported!', 'success');
    return;
  }

  if (teacherReportSubTab === 'assignments') {
    exportClassroomTaskCsv();
    return;
  }

  if (teacherReportSubTab === 'parent_cards') {
    const reports = store.getClassroomReports(cls.id);
    const rows = [['Sent Date', 'Student', 'Period', 'Completed', 'Total', 'Completion %', 'Points', 'Teacher Remarks', 'Parent Sign-Off']];
    reports.forEach(r => {
      const st = r.stats || {};
      rows.push([
        r.createdAt ? r.createdAt.slice(0, 10) : '',
        r.studentName || '',
        r.periodLabel || '',
        st.completedTasks ?? '',
        st.totalTasks ?? '',
        st.completionPct !== undefined ? `${st.completionPct}%` : '',
        st.earnedPoints ?? 0,
        r.remarks || '',
        r.acknowledgedByParent ? 'Signed' : 'Awaiting Sign-Off'
      ]);
    });
    downloadCsvRows(`${code}_parent_cards_log.csv`, rows);
    if (typeof showToast === 'function') showToast('⬇️ Parent Cards CSV exported!', 'success');
    return;
  }

  exportClassroomCsv();
}

function exportClassroomTaskCsv() {
  const cls = store.getClassroomById(activeTeacherClassroomId);
  if (!cls) return;
  const tasks = filterClassroomTasksByReportDate(store.getTasksForClassroom(cls.id));
  const groups = getGroupedClassroomAssignments(tasks);
  const rows = [['Task Title', 'Subject', 'Category', 'Due Date', 'Points', 'Assigned', 'Completed', 'Review', 'Pending', 'Completion %']];

  groups.forEach(g => {
    const t = g.sample;
    const pct = g.total > 0 ? Math.round((g.completed / g.total) * 100) : 0;
    rows.push([
      t.title,
      t.subjectName || '',
      t.taskTypeName || t.category || '',
      t.date || '',
      t.points || 10,
      g.total,
      g.completed,
      g.submitted,
      g.pending,
      `${pct}%`
    ]);
  });

  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${cls.code || 'classroom'}_tasks_report.csv`;
  link.click();
  if (typeof showToast === 'function') showToast('⬇️ Task-wise CSV exported!', 'success');
}

function copyClassroomWhatsAppSummary() {
  const cls = store.getClassroomById(activeTeacherClassroomId);
  if (!cls) return;
  const students = store.getClassroomEnrollments(cls.id, 'active');
  const tasks = filterClassroomTasksByReportDate(store.getTasksForClassroom(cls.id));
  const doneCount = tasks.filter(t => t.status === 'completed').length;
  const pct = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;

  const lines = [
    `🏫 *${cls.name}* (${cls.code}) - Class Report`,
    `📅 Period: ${teacherReportDatePreset.replace('_', ' ').toUpperCase()}`,
    `👥 Students: ${students.length} | 📝 Tasks: ${tasks.length} | ✅ Completed: ${doneCount} (${pct}%)`,
    '',
    '*Top Student Progress:*'
  ];
  students.slice(0, 10).forEach((s, idx) => {
    const stTasks = tasks.filter(t => t.childId === s.studentId);
    const stDone = stTasks.filter(t => t.status === 'completed').length;
    const stPct = stTasks.length > 0 ? Math.round((stDone / stTasks.length) * 100) : 0;
    lines.push(`${idx + 1}. ${s.studentName}: ${stDone}/${stTasks.length} (${stPct}%)`);
  });

  const summary = lines.join('\n');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(summary).then(() => {
      if (typeof showToast === 'function') showToast('💬 WhatsApp Class Summary copied!', 'success');
    }).catch(() => {
      showClassroomDialog({
        icon: '💬',
        title: 'WhatsApp Class Summary',
        inputLabel: 'Copy Summary Text',
        inputDefault: summary,
        confirmText: 'Done',
        showCancel: false
      });
    });
  }
}

function renderClassroomReportsCenter(activeCls, activeStudents, clsTasks, reports) {
  const dateFilteredTasks = filterClassroomTasksByReportDate(clsTasks);
  const filteredTasks = getFilteredClassroomReportTasks(clsTasks);
  const doneTasks = filteredTasks.filter(t => t.status === 'completed');
  const reviewTasks = filteredTasks.filter(t => t.status === 'submitted');
  const pendingTasks = filteredTasks.filter(t => t.status !== 'completed' && t.status !== 'submitted');
  const periodPct = filteredTasks.length > 0 ? Math.round((doneTasks.length / filteredTasks.length) * 100) : 0;
  const totalEarnedPts = doneTasks.reduce((sum, t) => sum + Number(t.points || 0), 0);

  const uniqueSubjects = Array.from(new Set(dateFilteredTasks.map(t => t.subjectName || 'General'))).sort();
  const visibleTasks = teacherReportRowLimit > 0 ? filteredTasks.slice(0, teacherReportRowLimit) : filteredTasks;

  // Student-wise rows (respecting date range)
  const studentRows = activeStudents.map(s => {
    const stTasks = dateFilteredTasks.filter(t => t.childId === s.studentId);
    const stDone = stTasks.filter(t => t.status === 'completed');
    const stRev = stTasks.filter(t => t.status === 'submitted').length;
    const stPend = stTasks.filter(t => t.status !== 'completed' && t.status !== 'submitted').length;
    const pct = stTasks.length > 0 ? Math.round((stDone.length / stTasks.length) * 100) : 0;
    const pts = stDone.reduce((sum, t) => sum + Number(t.points || 0), 0);
    const meta = getEnrollmentDisplayMeta(s);
    return { ...s, meta, assigned: stTasks.length, done: stDone.length, review: stRev, pending: stPend, pct, pts };
  });

  // Assignment-wise rows
  const taskGroups = getGroupedClassroomAssignments(filteredTasks);

  const controlStyle = 'height:36px;min-height:36px;box-sizing:border-box;padding:6px 12px;line-height:1.35;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);vertical-align:middle;';
  const hasActiveFilter = Boolean(teacherReportStudentFilter || teacherReportSubjectFilter || teacherReportStatusFilter !== 'all' || teacherReportSearch.trim());

  return `
    <div style="display:flex;flex-direction:column;gap:16px;">
      <!-- Summary KPI Strip -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;">
        <div style="padding:14px 16px;border-radius:12px;border:1px solid var(--border-color);background:var(--bg-surface-alt);">
          <div style="font-size:10.5px;color:var(--text-muted);font-weight:800;letter-spacing:0.4px;">MATCHING TASKS</div>
          <div style="font-size:20px;font-weight:900;color:var(--text-main);margin-top:4px;">${filteredTasks.length}</div>
        </div>
        <div style="padding:14px 16px;border-radius:12px;border:1px solid #a7f3d0;background:#ecfdf5;">
          <div style="font-size:10.5px;color:#059669;font-weight:800;letter-spacing:0.4px;">COMPLETED</div>
          <div style="font-size:20px;font-weight:900;color:#059669;margin-top:4px;">${doneTasks.length} <span style="font-size:13px;font-weight:700;">(${periodPct}%)</span></div>
        </div>
        <div style="padding:14px 16px;border-radius:12px;border:1px solid #fde68a;background:#fffbeb;">
          <div style="font-size:10.5px;color:#b45309;font-weight:800;letter-spacing:0.4px;">PENDING / REVIEW</div>
          <div style="font-size:20px;font-weight:900;color:#b45309;margin-top:4px;">${pendingTasks.length + reviewTasks.length}</div>
        </div>
        <div style="padding:14px 16px;border-radius:12px;border:1px solid #c7d2fe;background:#eef2ff;">
          <div style="font-size:10.5px;color:#4f46e5;font-weight:800;letter-spacing:0.4px;">POINTS EARNED</div>
          <div style="font-size:20px;font-weight:900;color:#4f46e5;margin-top:4px;">⭐ ${totalEarnedPts}</div>
        </div>
      </div>

      <!-- Date Preset + Export Toolbar -->
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;background:var(--bg-surface-alt);padding:10px 14px;border-radius:12px;border:1px solid var(--border-color);">
        <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
          <div style="display:inline-flex;flex-wrap:wrap;background:var(--bg-surface);padding:3px;border-radius:9px;border:1px solid var(--border-color);gap:3px;">
            ${[
              { id: 'this_week', label: 'This Week' },
              { id: 'this_month', label: 'This Month' },
              { id: 'all_time', label: 'All Time' },
              { id: 'custom', label: 'Custom' }
            ].map(p => `
              <button type="button" onclick="teacherReportDatePreset='${p.id}';renderApp();" class="btn ${teacherReportDatePreset === p.id ? 'btn-primary' : 'btn-secondary'}" style="height:30px;padding:0 11px;font-size:11.5px;font-weight:700;display:inline-flex;align-items:center;">
                ${p.label}
              </button>
            `).join('')}
          </div>
          ${teacherReportDatePreset === 'custom' ? `
            <input type="date" value="${escapeHtml(teacherReportStartDate)}" onchange="teacherReportStartDate=this.value;renderApp();" style="${controlStyle}width:auto;">
            <span style="font-size:11.5px;font-weight:700;color:var(--text-muted);">to</span>
            <input type="date" value="${escapeHtml(teacherReportEndDate)}" onchange="teacherReportEndDate=this.value;renderApp();" style="${controlStyle}width:auto;">
          ` : ''}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
          <button type="button" onclick="exportActiveClassroomReportCsv()" class="btn btn-secondary" style="height:34px;padding:0 12px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:5px;">⬇️ Export CSV</button>
          <button type="button" onclick="window.print()" class="btn btn-secondary" style="height:34px;padding:0 12px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:5px;">🖨️ Print / PDF</button>
          <button type="button" onclick="copyClassroomWhatsAppSummary()" class="btn btn-secondary" style="height:34px;padding:0 12px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:5px;">💬 WhatsApp</button>
        </div>
      </div>

      <!-- 4 Tabular Report Sub-Tabs -->
      <div style="display:flex;flex-wrap:wrap;gap:6px;background:var(--bg-surface-alt);padding:5px;border-radius:12px;border:1px solid var(--border-color);">
        <button type="button" onclick="teacherReportSubTab='tasks_log';renderApp();" class="btn ${teacherReportSubTab === 'tasks_log' ? 'btn-primary' : 'btn-secondary'}" style="height:34px;padding:0 13px;font-size:12px;font-weight:700;white-space:nowrap;display:inline-flex;align-items:center;gap:5px;">📋 Detailed Tasks Log (${filteredTasks.length})</button>
        <button type="button" onclick="teacherReportSubTab='students';renderApp();" class="btn ${teacherReportSubTab === 'students' ? 'btn-primary' : 'btn-secondary'}" style="height:34px;padding:0 13px;font-size:12px;font-weight:700;white-space:nowrap;display:inline-flex;align-items:center;gap:5px;">🎓 Student-wise (${studentRows.length})</button>
        <button type="button" onclick="teacherReportSubTab='assignments';renderApp();" class="btn ${teacherReportSubTab === 'assignments' ? 'btn-primary' : 'btn-secondary'}" style="height:34px;padding:0 13px;font-size:12px;font-weight:700;white-space:nowrap;display:inline-flex;align-items:center;gap:5px;">📝 Assignment Summary (${taskGroups.length})</button>
        <button type="button" onclick="teacherReportSubTab='parent_cards';renderApp();" class="btn ${teacherReportSubTab === 'parent_cards' ? 'btn-primary' : 'btn-secondary'}" style="height:34px;padding:0 13px;font-size:12px;font-weight:700;white-space:nowrap;display:inline-flex;align-items:center;gap:5px;">👨‍👩‍👧 Parent Cards (${reports.length})</button>
      </div>

      ${(teacherReportSubTab === 'tasks_log' || teacherReportSubTab === 'assignments') ? `
        <!-- Quick Filters for Task Reports -->
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:var(--bg-surface-alt);padding:10px 12px;border-radius:12px;border:1px solid var(--border-color);">
          ${teacherReportSubTab === 'tasks_log' ? `
            <select onchange="teacherReportStudentFilter=this.value;renderApp();" style="${controlStyle}min-width:140px;">
              <option value="">All Students</option>
              ${activeStudents.map(s => `<option value="${escapeHtml(s.studentId)}" ${teacherReportStudentFilter === s.studentId ? 'selected' : ''}>${escapeHtml(s.studentName)}</option>`).join('')}
            </select>
          ` : ''}
          <select onchange="teacherReportSubjectFilter=this.value;renderApp();" style="${controlStyle}min-width:135px;">
            <option value="">All Subjects</option>
            ${uniqueSubjects.map(sub => `<option value="${escapeHtml(sub)}" ${teacherReportSubjectFilter === sub ? 'selected' : ''}>${escapeHtml(sub)}</option>`).join('')}
          </select>
          <select onchange="teacherReportStatusFilter=this.value;renderApp();" style="${controlStyle}min-width:135px;">
            <option value="all" ${teacherReportStatusFilter === 'all' ? 'selected' : ''}>All Statuses</option>
            <option value="pending" ${teacherReportStatusFilter === 'pending' ? 'selected' : ''}>⏳ Pending</option>
            <option value="submitted" ${teacherReportStatusFilter === 'submitted' ? 'selected' : ''}>🔔 Submitted</option>
            <option value="completed" ${teacherReportStatusFilter === 'completed' ? 'selected' : ''}>✅ Completed</option>
          </select>
          <input id="teacher-report-search-input" type="text" value="${escapeHtml(teacherReportSearch)}" oninput="handleTeacherReportSearchInput(this)" placeholder="🔍 Search title or description..." style="${controlStyle}flex:1;min-width:180px;">
          ${teacherReportSubTab === 'tasks_log' ? `
            <select onchange="teacherReportRowLimit=Number(this.value);renderApp();" style="${controlStyle}min-width:135px;">
              <option value="25" ${teacherReportRowLimit === 25 ? 'selected' : ''}>Show 25 rows</option>
              <option value="50" ${teacherReportRowLimit === 50 ? 'selected' : ''}>Show 50 rows</option>
              <option value="0" ${teacherReportRowLimit === 0 ? 'selected' : ''}>Show All (${filteredTasks.length})</option>
            </select>
          ` : ''}
          ${hasActiveFilter ? `
            <button type="button" onclick="teacherReportStudentFilter='';teacherReportSubjectFilter='';teacherReportStatusFilter='all';teacherReportSearch='';renderApp();" class="btn btn-secondary" style="height:36px;padding:0 12px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;">✕ Clear</button>
          ` : ''}
        </div>
      ` : ''}

      ${teacherReportSubTab === 'tasks_log' ? `
        <div class="report-table-wrapper">
          <table class="report-table">
            <thead>
              <tr>
                <th>Due Date</th>
                <th>Student</th>
                <th>Subject</th>
                <th>Task Title &amp; Description</th>
                <th>Category</th>
                <th>Points</th>
                <th>Status &amp; Remarks</th>
              </tr>
            </thead>
            <tbody>
              ${visibleTasks.length === 0 ? `
                <tr><td colspan="7" style="text-align:center;padding:20px;color:var(--text-muted);">No tasks found for the selected filters.</td></tr>
              ` : visibleTasks.map(t => {
                const st = store.getUserById(t.childId);
                const statusHtml = t.status === 'completed'
                  ? '<span style="color:#059669;font-weight:700;">✅ Completed</span>'
                  : (t.status === 'submitted'
                      ? '<span style="color:#6d28d9;font-weight:700;">🔔 Submitted</span>'
                      : '<span style="color:#b45309;font-weight:700;">⏳ Pending</span>');
                return `
                  <tr>
                    <td style="white-space:nowrap;">${escapeHtml(t.date || '')}</td>
                    <td><strong>${escapeHtml(st ? st.name : 'Student')}</strong></td>
                    <td style="white-space:nowrap;">${t.subjectIcon || '📚'} ${escapeHtml(t.subjectName || '')}</td>
                    <td style="min-width:200px;">
                      <div style="font-weight:700;color:var(--text-main);">${escapeHtml(t.title)}</div>
                      ${t.description ? `<div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">${escapeHtml(t.description)}</div>` : ''}
                    </td>
                    <td>${escapeHtml(t.taskTypeName || t.category || 'Task')}</td>
                    <td><strong>⭐ ${t.points || 10}</strong></td>
                    <td>
                      <div>${statusHtml}</div>
                      ${t.teacherRemarks ? `<div style="font-size:11px;color:var(--text-muted);margin-top:2px;">"${escapeHtml(t.teacherRemarks)}"</div>` : ''}
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
        ${teacherReportRowLimit > 0 && filteredTasks.length > teacherReportRowLimit ? `
          <div style="text-align:center;font-size:12px;color:var(--text-muted);">
            Showing ${visibleTasks.length} of ${filteredTasks.length} tasks.
            <button type="button" onclick="teacherReportRowLimit=0;renderApp();" style="background:none;border:none;color:var(--primary);font-weight:700;cursor:pointer;text-decoration:underline;">Show All</button>
          </div>
        ` : ''}
      ` : teacherReportSubTab === 'students' ? `
        <div class="report-table-wrapper">
          <table class="report-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Class &amp; Syllabus</th>
                <th>Family / Parent</th>
                <th>Assigned</th>
                <th>Completed</th>
                <th>Review</th>
                <th>Pending</th>
                <th>Completion %</th>
                <th>Points</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${studentRows.length === 0 ? `
                <tr><td colspan="10" style="text-align:center;padding:20px;color:var(--text-muted);">No enrolled students yet.</td></tr>
              ` : studentRows.map(s => {
                const badgeColor = s.pct >= 80 ? '#059669' : (s.pct >= 50 ? '#b45309' : '#dc2626');
                return `
                  <tr>
                    <td><strong>${s.meta.avatar} ${escapeHtml(s.studentName)}</strong></td>
                    <td>${escapeHtml(s.meta.gradeLabel || '-')}${s.meta.syllabusShort ? ` • ${escapeHtml(s.meta.syllabusShort)}` : ''}</td>
                    <td>${s.meta.familyName ? `${escapeHtml(s.meta.familyName)} • ` : ''}${escapeHtml(s.meta.parentName)}</td>
                    <td>${s.assigned}</td>
                    <td style="color:#059669;font-weight:700;">${s.done}</td>
                    <td style="color:#6d28d9;font-weight:700;">${s.review}</td>
                    <td style="color:#b45309;font-weight:700;">${s.pending}</td>
                    <td><strong style="color:${badgeColor};">${s.pct}%</strong></td>
                    <td><strong>⭐ ${s.pts}</strong></td>
                    <td><button type="button" onclick="openSendProgressReportModal('${escapeHtml(s.studentId)}')" class="btn btn-primary" style="font-size:11px;padding:4px 8px;white-space:nowrap;">📄 Send Card</button></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      ` : teacherReportSubTab === 'assignments' ? `
        <div class="report-table-wrapper">
          <table class="report-table">
            <thead>
              <tr>
                <th>Due Date</th>
                <th>Subject</th>
                <th>Task Title &amp; Description</th>
                <th>Scope</th>
                <th>Done / Total</th>
                <th>Completion %</th>
                <th>Not Completed By</th>
              </tr>
            </thead>
            <tbody>
              ${taskGroups.length === 0 ? `
                <tr><td colspan="7" style="text-align:center;padding:20px;color:var(--text-muted);">No assignments found for this filter.</td></tr>
              ` : taskGroups.map(g => {
                const t = g.sample;
                const pct = g.total > 0 ? Math.round((g.completed / g.total) * 100) : 0;
                const pendingNames = g.tasks
                  .filter(item => item.status !== 'completed')
                  .map(item => {
                    const st = store.getUserById(item.childId);
                    return st ? st.name : 'Student';
                  });
                const scopeText = g.total === 1 ? 'Individual' : (t.targetScope === 'all' ? `Whole Class (${g.total})` : `${g.total} Students`);
                return `
                  <tr>
                    <td style="white-space:nowrap;">${escapeHtml(t.date || '')}</td>
                    <td style="white-space:nowrap;">${t.subjectIcon || '📚'} ${escapeHtml(t.subjectName || '')}</td>
                    <td style="min-width:190px;">
                      <div style="font-weight:700;">${escapeHtml(t.title)}</div>
                      ${t.description ? `<div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">${escapeHtml(t.description)}</div>` : ''}
                    </td>
                    <td>${escapeHtml(scopeText)}</td>
                    <td><strong>${g.completed} / ${g.total}</strong></td>
                    <td><strong style="color:${pct >= 80 ? '#059669' : '#b45309'};">${pct}%</strong></td>
                    <td style="min-width:160px;font-size:12px;">
                      ${pendingNames.length > 0 ? `<span style="color:#b45309;">${escapeHtml(pendingNames.join(', '))}</span>` : '<span style="color:#059669;font-weight:700;">🎉 All Done</span>'}
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      ` : `
        <div style="display:flex;flex-direction:column;gap:10px;">
          <div>
            <button onclick="openSendProgressReportModal()" class="btn btn-primary" style="font-size:12px;">📄 Publish New Progress Card to Parent</button>
          </div>
          <div class="report-table-wrapper">
            <table class="report-table">
              <thead>
                <tr>
                  <th>Sent Date</th>
                  <th>Student</th>
                  <th>Period</th>
                  <th>Score</th>
                  <th>Teacher Remarks</th>
                  <th>Parent Sign-Off</th>
                </tr>
              </thead>
              <tbody>
                ${reports.length === 0 ? `
                  <tr><td colspan="6" style="text-align:center;padding:20px;color:var(--text-muted);">No progress cards published yet.</td></tr>
                ` : reports.map(r => {
                  const st = r.stats || {};
                  return `
                    <tr>
                      <td style="white-space:nowrap;">${r.createdAt ? r.createdAt.slice(0, 10) : ''}</td>
                      <td><strong>${escapeHtml(r.studentName)}</strong></td>
                      <td>${escapeHtml(r.periodLabel)}</td>
                      <td>${st.completedTasks !== undefined ? `${st.completedTasks}/${st.totalTasks} (${st.completionPct}%)` : '-'}</td>
                      <td style="min-width:200px;">"${escapeHtml(r.remarks)}"</td>
                      <td>
                        <span style="font-weight:700;color:${r.acknowledgedByParent ? '#059669' : '#b45309'};">
                          ${r.acknowledgedByParent ? '✍️ Signed' : '⏳ Awaiting'}
                        </span>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `}
    </div>
  `;
}

function highlightTeacherDonutSlice(label, count, pct, color) {
  const valEl = document.getElementById('teacher-donut-center-val');
  const lblEl = document.getElementById('teacher-donut-center-lbl');
  if (valEl) {
    valEl.textContent = `${count} (${pct}%)`;
    valEl.style.color = color;
  }
  if (lblEl) lblEl.textContent = label;
}

function resetTeacherDonutCenter(defaultPct) {
  const valEl = document.getElementById('teacher-donut-center-val');
  const lblEl = document.getElementById('teacher-donut-center-lbl');
  if (valEl) {
    valEl.textContent = `${defaultPct}%`;
    valEl.style.color = 'var(--text-main)';
  }
  if (lblEl) lblEl.textContent = 'Weekly Done';
}

function openTeacherTasksWithFilter(weekScope, statusFilter = 'all') {
  teacherTaskWeekScope = weekScope || 'active_week';
  teacherTaskStatusFilter = statusFilter || 'all';
  teacherTaskViewMode = 'student';
  teacherTaskStudentFilter = '';
  switchTeacherHubTab('tasks');
}

function openTeacherStudentTasks(studentId) {
  teacherTaskViewMode = 'student';
  teacherTaskWeekScope = 'active_week';
  teacherTaskStatusFilter = 'all';
  teacherTaskStudentFilter = studentId || '';
  switchTeacherHubTab('tasks');
}

function toggleTeacherActivityDay(dateStr) {
  teacherActivitySelectedDay = (teacherActivitySelectedDay === dateStr) ? '' : dateStr;
  renderApp();
}

function renderTeacherInteractiveWidgets(activeCls, activeStudents, clsTasks, weeklyTaskData) {
  if (!activeCls) return '';

  // 1. Weekly Task Status Donut Data
  const weekAll = weeklyTaskData.dashboardAllTasks;
  const doneCount = weeklyTaskData.completedThisWeekTasks.length;
  const revCount = weeklyTaskData.submittedTasks.length;
  const dueTodayCount = weeklyTaskData.activeTasks.filter(t => t.date === TODAY_STR && t.status !== 'submitted').length;
  const overdueCount = weeklyTaskData.activeTasks.filter(t => t.date && t.date < TODAY_STR && t.status !== 'submitted').length;
  const upcomingCount = weeklyTaskData.activeTasks.filter(t => (!t.date || t.date > TODAY_STR) && t.status !== 'submitted').length;
  const totalWeek = weekAll.length;
  const overallPct = totalWeek > 0 ? Math.round((doneCount / totalWeek) * 100) : 0;

  const slices = [
    { id: 'completed', label: 'Completed', count: doneCount, color: '#10b981', weekScope: 'completed_week', statusFilter: 'completed' },
    { id: 'review', label: 'Awaiting Review', count: revCount, color: '#8b5cf6', weekScope: 'active_week', statusFilter: 'submitted' },
    { id: 'due_today', label: 'Due Today', count: dueTodayCount, color: '#f59e0b', weekScope: 'due_today', statusFilter: 'all' },
    { id: 'overdue', label: 'Overdue', count: overdueCount, color: '#ef4444', weekScope: 'overdue', statusFilter: 'all' },
    { id: 'upcoming', label: 'Upcoming', count: upcomingCount, color: '#3b82f6', weekScope: 'active_week', statusFilter: 'pending' }
  ];

  const radius = 50;
  const circ = 2 * Math.PI * radius;
  let accLen = 0;
  const svgSlices = totalWeek > 0
    ? slices.filter(s => s.count > 0).map(s => {
        const len = (s.count / totalWeek) * circ;
        const offset = -accLen;
        accLen += len;
        const pct = Math.round((s.count / totalWeek) * 100);
        return `<circle cx="68" cy="68" r="${radius}" fill="transparent" stroke="${s.color}" stroke-width="18"
          stroke-dasharray="${len.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"
          style="cursor:pointer;transition:stroke-width 0.15s ease;"
          onmouseenter="this.setAttribute('stroke-width','21'); highlightTeacherDonutSlice('${escapeHtml(s.label)}', ${s.count}, ${pct}, '${s.color}');"
          onmouseleave="this.setAttribute('stroke-width','18'); resetTeacherDonutCenter(${overallPct});"
          onclick="openTeacherTasksWithFilter('${s.weekScope}', '${s.statusFilter}')" />`;
      }).join('')
    : `<circle cx="68" cy="68" r="${radius}" fill="transparent" stroke="#e2e8f0" stroke-width="18" />`;

  // 2. 7-Day Activity Trend Data
  const daySlots = [];
  const baseDate = new Date((teacherActivityChartMode === 'this_week' ? weeklyTaskData.currentWeek.mondayStr : TODAY_STR) + 'T00:00:00');
  if (teacherActivityChartMode === 'last_7_days') baseDate.setDate(baseDate.getDate() - 6);
  const shortDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  for (let i = 0; i < 7; i++) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;
    const dayTasks = clsTasks.filter(t => t.date === dateStr || (t.approvedAt && t.approvedAt.slice(0, 10) === dateStr));
    const completed = dayTasks.filter(t => t.status === 'completed').length;
    const submitted = dayTasks.filter(t => t.status === 'submitted').length;
    const pending = dayTasks.filter(t => t.status !== 'completed' && t.status !== 'submitted').length;
    daySlots.push({
      dateStr,
      dayLabel: shortDays[d.getDay()],
      shortNum: dd,
      completed,
      submitted,
      pending,
      total: completed + submitted + pending,
      isToday: dateStr === TODAY_STR
    });
  }
  const maxDayTotal = Math.max(1, ...daySlots.map(d => d.total));
  const selectedDayObj = teacherActivitySelectedDay ? daySlots.find(d => d.dateStr === teacherActivitySelectedDay) : null;

  // 3. Student Progress Rings Data
  const ringCirc = 2 * Math.PI * 15;
  const studentRings = activeStudents.map(s => {
    const stWeek = weekAll.filter(t => t.childId === s.studentId);
    const stDone = stWeek.filter(t => t.status === 'completed').length;
    const stOverdue = stWeek.filter(t => t.status !== 'completed' && t.date && t.date < TODAY_STR).length;
    const stDueToday = stWeek.filter(t => t.status !== 'completed' && t.date === TODAY_STR).length;
    const stPct = stWeek.length > 0 ? Math.round((stDone / stWeek.length) * 100) : 0;
    const stColor = stOverdue > 0 ? '#ef4444' : (stDueToday > 0 ? '#f59e0b' : '#10b981');
    const stBadge = stOverdue > 0
      ? `🔴 ${stOverdue} Overdue`
      : (stDueToday > 0 ? `🟡 ${stDueToday} Due Today` : (stWeek.length > 0 && stDone === stWeek.length ? '✅ All Done' : '🟢 On Track'));
    return { ...s, stDone, stTotal: stWeek.length, stPct, stColor, stBadge };
  }).sort((a, b) => a.stPct - b.stPct);

  return `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:14px;margin-bottom:14px;">
      <!-- Widget 1: Interactive Task Status Donut Chart -->
      <div style="border:1px solid var(--border-color);background:var(--bg-surface-alt);border-radius:14px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <div style="font-size:13.5px;font-weight:800;color:var(--text-main);">🍩 Weekly Task Status</div>
            <div style="font-size:11px;color:var(--text-muted);">Hover to inspect • Click slice to filter</div>
          </div>
          <span style="font-size:11px;font-weight:800;background:#eef2ff;color:#4f46e5;padding:3px 8px;border-radius:99px;">${totalWeek} Total</span>
        </div>
        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;justify-content:center;">
          <div style="position:relative;width:136px;height:136px;flex-shrink:0;">
            <svg viewBox="0 0 136 136" style="width:136px;height:136px;transform:rotate(-90deg);">
              ${svgSlices}
            </svg>
            <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;text-align:center;padding:8px;">
              <div id="teacher-donut-center-val" style="font-size:18px;font-weight:900;color:var(--text-main);line-height:1.1;">${overallPct}%</div>
              <div id="teacher-donut-center-lbl" style="font-size:10px;font-weight:700;color:var(--text-muted);margin-top:2px;">Weekly Done</div>
            </div>
          </div>
          <div style="flex:1;min-width:135px;display:flex;flex-direction:column;gap:5px;">
            ${slices.map(s => {
              const pct = totalWeek > 0 ? Math.round((s.count / totalWeek) * 100) : 0;
              return `
                <button type="button" onclick="openTeacherTasksWithFilter('${s.weekScope}', '${s.statusFilter}')"
                  onmouseenter="highlightTeacherDonutSlice('${escapeHtml(s.label)}', ${s.count}, ${pct}, '${s.color}')"
                  onmouseleave="resetTeacherDonutCenter(${overallPct})"
                  style="display:flex;align-items:center;justify-content:space-between;gap:6px;min-height:34px;padding:6px 10px;border-radius:8px;border:1px solid var(--border-color);background:var(--bg-surface);cursor:pointer;font-family:inherit;font-size:11.5px;">
                  <span style="display:inline-flex;align-items:center;gap:6px;font-weight:700;color:var(--text-main);">
                    <span style="width:9px;height:9px;border-radius:50%;background:${s.color};display:inline-block;"></span>
                    ${s.label}
                  </span>
                  <strong style="color:${s.color};">${s.count}</strong>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <!-- Widget 3: Interactive 7-Day Activity Bar Chart -->
      <div style="border:1px solid var(--border-color);background:var(--bg-surface-alt);border-radius:14px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div>
            <div style="font-size:13.5px;font-weight:800;color:var(--text-main);">📈 7-Day Activity Trend</div>
            <div style="font-size:11px;color:var(--text-muted);">Click a day bar for breakdown</div>
          </div>
          <div style="display:inline-flex;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:8px;padding:2px;gap:2px;">
            <button type="button" onclick="teacherActivityChartMode='this_week';teacherActivitySelectedDay='';renderApp();" style="border:none;border-radius:6px;min-height:30px;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer;font-family:inherit;background:${teacherActivityChartMode === 'this_week' ? '#4f46e5' : 'transparent'};color:${teacherActivityChartMode === 'this_week' ? '#fff' : 'var(--text-muted)'};">This Week</button>
            <button type="button" onclick="teacherActivityChartMode='last_7_days';teacherActivitySelectedDay='';renderApp();" style="border:none;border-radius:6px;min-height:30px;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer;font-family:inherit;background:${teacherActivityChartMode === 'last_7_days' ? '#4f46e5' : 'transparent'};color:${teacherActivityChartMode === 'last_7_days' ? '#fff' : 'var(--text-muted)'};">Last 7d</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;align-items:end;height:122px;padding:8px 6px 4px;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:10px;">
          ${daySlots.map(d => {
            const doneH = d.total > 0 ? Math.round((d.completed / maxDayTotal) * 76) : 0;
            const revH = d.total > 0 ? Math.round((d.submitted / maxDayTotal) * 76) : 0;
            const pendH = d.total > 0 ? Math.round((d.pending / maxDayTotal) * 76) : 0;
            const isSel = teacherActivitySelectedDay === d.dateStr;
            return `
              <button type="button" onclick="toggleTeacherActivityDay('${d.dateStr}')" title="${d.dayLabel} (${d.dateStr}): ${d.completed} done, ${d.submitted} review, ${d.pending} pending"
                style="border:${isSel ? '1.5px solid #4f46e5' : '1px solid transparent'};background:${isSel ? '#eef2ff' : 'transparent'};border-radius:8px;padding:4px 2px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;font-family:inherit;">
                <div style="font-size:10px;font-weight:800;color:var(--text-muted);margin-bottom:3px;">${d.total > 0 ? d.total : ''}</div>
                <div style="width:18px;display:flex;flex-direction:column-reverse;border-radius:5px;overflow:hidden;background:#f1f5f9;min-height:4px;">
                  ${doneH > 0 ? `<div style="height:${doneH}px;background:#10b981;"></div>` : ''}
                  ${revH > 0 ? `<div style="height:${revH}px;background:#8b5cf6;"></div>` : ''}
                  ${pendH > 0 ? `<div style="height:${pendH}px;background:#f59e0b;"></div>` : ''}
                </div>
                <div style="font-size:10px;font-weight:${d.isToday ? '900' : '700'};color:${d.isToday ? '#4f46e5' : 'var(--text-muted)'};margin-top:4px;">${d.dayLabel}</div>
              </button>
            `;
          }).join('')}
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;font-size:11px;">
          ${selectedDayObj ? `
            <span style="font-weight:700;color:var(--text-main);">📅 ${selectedDayObj.dayLabel} (${selectedDayObj.dateStr}): ✅ ${selectedDayObj.completed} • 🔔 ${selectedDayObj.submitted} • ⏳ ${selectedDayObj.pending}</span>
          ` : `
            <span style="color:var(--text-muted);font-weight:600;">🟢 Done &nbsp; 🟣 Review &nbsp; 🟡 Pending</span>
          `}
        </div>
      </div>

      <!-- Widget 4: Interactive Student Progress Rings -->
      <div style="border:1px solid var(--border-color);background:var(--bg-surface-alt);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <div style="font-size:13.5px;font-weight:800;color:var(--text-main);">🎯 Student Progress Rings</div>
            <div style="font-size:11px;color:var(--text-muted);">Click student to view tasks • ➕ to assign</div>
          </div>
          <span style="font-size:11px;font-weight:800;background:#ecfdf5;color:#059669;padding:3px 8px;border-radius:99px;">${activeStudents.length} Students</span>
        </div>

        <div style="display:flex;flex-direction:column;gap:6px;max-height:178px;overflow-y:auto;padding-right:2px;">
          ${studentRings.length === 0 ? `<div style="font-size:12px;color:var(--text-muted);padding:12px 0;">No active students enrolled yet.</div>` : studentRings.map(sr => {
            const offset = ringCirc - (sr.stPct / 100) * ringCirc;
            return `
              <div onclick="openTeacherStudentTasks('${escapeHtml(sr.studentId)}')" style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 9px;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:10px;cursor:pointer;">
                <div style="display:flex;align-items:center;gap:9px;min-width:0;flex:1;">
                  <div style="position:relative;width:36px;height:36px;flex-shrink:0;">
                    <svg viewBox="0 0 36 36" style="width:36px;height:36px;transform:rotate(-90deg);">
                      <circle cx="18" cy="18" r="15" fill="transparent" stroke="#e2e8f0" stroke-width="4" />
                      <circle cx="18" cy="18" r="15" fill="transparent" stroke="${sr.stColor}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${ringCirc.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" />
                    </svg>
                    <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:900;color:var(--text-main);">${sr.stPct}%</div>
                  </div>
                  <div style="min-width:0;">
                    <div style="font-size:12.5px;font-weight:800;color:var(--text-main);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(sr.studentName)}</div>
                    <div style="font-size:10.5px;color:var(--text-muted);font-weight:600;">${sr.stDone}/${sr.stTotal} done • ${sr.stBadge}</div>
                  </div>
                </div>
                <button type="button" onclick="event.stopPropagation(); openAssignClassroomTaskModal('${escapeHtml(sr.studentId)}');" class="btn btn-secondary" style="min-width:34px;height:34px;padding:0;font-size:12px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;" title="Assign Task to ${escapeHtml(sr.studentName)}">➕</button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderTeacherClassroomsDirectory(classrooms, archivedClassrooms = [], activeCls = null) {
  const isArchivedView = teacherClassroomsSubTab === 'archived';
  const displayedList = isArchivedView ? archivedClassrooms : classrooms;

  return `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div class="card" style="padding:12px 16px;border-radius:12px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">
        <div style="display:flex;align-items:center;gap:10px;min-width:0;">
          <div style="width:36px;height:36px;border-radius:10px;background:#ecfdf5;border:1px solid #a7f3d0;display:flex;align-items:center;justify-content:center;font-size:17px;flex-shrink:0;">🏫</div>
          <div style="min-width:0;">
            <div style="font-size:15px;font-weight:800;color:var(--text-main);">My Classrooms</div>
            <div style="font-size:12px;color:var(--text-muted);">Manage active classrooms or view &amp; restore archived classrooms.</div>
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
          <div style="display:inline-flex;background:var(--bg-surface-alt);padding:3px;border-radius:10px;border:1px solid var(--border-color);gap:3px;">
            <button type="button" onclick="teacherClassroomsSubTab='active';renderApp();" class="btn ${!isArchivedView ? 'btn-primary' : 'btn-secondary'}" style="height:32px;padding:0 11px;font-size:12px;font-weight:700;">
              🟢 Active (${classrooms.length})
            </button>
            <button type="button" onclick="teacherClassroomsSubTab='archived';renderApp();" class="btn ${isArchivedView ? 'btn-primary' : 'btn-secondary'}" style="height:32px;padding:0 11px;font-size:12px;font-weight:700;">
              📦 Archived (${archivedClassrooms.length})
            </button>
          </div>
          <button type="button" onclick="openCreateClassroomModal()" class="btn btn-primary" style="height:36px;padding:0 14px;font-size:12.5px;font-weight:700;display:inline-flex;align-items:center;gap:5px;flex-shrink:0;">➕ New Classroom</button>
        </div>
      </div>

      ${displayedList.length === 0 ? `
        <div class="card" style="padding:32px 20px;border-radius:12px;text-align:center;">
          <div style="font-size:34px;margin-bottom:8px;">${isArchivedView ? '📦' : '🏫'}</div>
          <div style="font-size:15.5px;font-weight:800;margin-bottom:4px;color:var(--text-main);">${isArchivedView ? 'No Archived Classrooms' : 'No Active Classrooms Yet'}</div>
          <div style="font-size:12.5px;color:var(--text-muted);max-width:400px;margin:0 auto 14px;">
            ${isArchivedView ? 'Archived classrooms will appear here so you can review details or restore them anytime.' : 'Create your first classroom to get a shareable Class Code and start adding students.'}
          </div>
          ${!isArchivedView ? `<button type="button" onclick="openCreateClassroomModal()" class="btn btn-primary" style="height:34px;padding:0 16px;font-size:12.5px;font-weight:700;">➕ Create Classroom</button>` : ''}
        </div>
      ` : `
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:12px;align-items:start;">
          ${displayedList.map(cls => {
            const isCurrent = !isArchivedView && activeCls && activeCls.id === cls.id;
            const clsStudents = store.getClassroomEnrollments(cls.id, 'active');
            const clsPending = store.getClassroomEnrollments(cls.id, 'pending');
            const clsTaskCount = getGroupedClassroomAssignments(store.getTasksForClassroom(cls.id)).length;
            const metaLine = [
              cls.institution || 'Classroom',
              cls.syllabus || 'General',
              (cls.grade && cls.grade !== 'general') ? `Class ${cls.grade}` : '',
              cls.subject || ''
            ].filter(Boolean).join(' • ');

            return `
              <div class="card" style="padding:12px 14px;border-radius:12px;display:flex;flex-direction:column;gap:10px;border:${isCurrent ? '1.5px solid #10b981' : (isArchivedView ? '1px solid #cbd5e1' : '1px solid var(--border-color)')};background:${isCurrent ? '#f0fdf4' : (isArchivedView ? 'var(--bg-surface-alt)' : 'var(--bg-surface)')};">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
                  <div style="min-width:0;flex:1;">
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                      <h3 ${!isArchivedView ? `onclick="selectTeacherClassroom('${escapeHtml(cls.id)}'); switchTeacherHubTab('overview');" title="Open Classroom"` : ''} style="margin:0;font-size:15px;font-weight:800;color:var(--text-main);${!isArchivedView ? 'cursor:pointer;' : ''}line-height:1.25;">${escapeHtml(cls.name)}</h3>
                      ${isCurrent ? `<span style="font-size:9.5px;font-weight:800;background:#10b981;color:#fff;padding:2px 7px;border-radius:99px;letter-spacing:0.3px;">ACTIVE</span>` : ''}
                      ${isArchivedView ? `<span style="font-size:9.5px;font-weight:800;background:#64748b;color:#fff;padding:2px 7px;border-radius:99px;letter-spacing:0.3px;">📦 ARCHIVED</span>` : ''}
                    </div>
                    <div style="font-size:11.5px;color:var(--text-muted);margin-top:3px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(metaLine)}</div>
                    ${isArchivedView && cls.archivedAt ? `<div style="font-size:11px;color:var(--text-muted);margin-top:2px;">📅 Archived: ${new Date(cls.archivedAt).toLocaleDateString()}</div>` : ''}
                  </div>
                  <span style="font-size:11px;font-weight:800;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:3px 8px;border-radius:7px;letter-spacing:0.5px;flex-shrink:0;">${escapeHtml(cls.code)}</span>
                </div>

                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding-top:8px;border-top:1px solid ${isCurrent ? '#bbf7d0' : 'var(--border-color)'};flex-wrap:wrap;">
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <span style="font-size:11px;font-weight:700;background:${isCurrent ? '#fff' : 'var(--bg-surface-alt)'};border:1px solid ${isCurrent ? '#bbf7d0' : 'var(--border-color)'};padding:3px 8px;border-radius:99px;">🎓 ${clsStudents.length}</span>
                    <span style="font-size:11px;font-weight:700;background:${isCurrent ? '#fff' : 'var(--bg-surface-alt)'};border:1px solid ${isCurrent ? '#bbf7d0' : 'var(--border-color)'};padding:3px 8px;border-radius:99px;">📝 ${clsTaskCount}</span>
                    ${!isArchivedView && clsPending.length > 0 ? `<span style="font-size:11px;font-weight:700;background:#fef3c7;color:#92400e;border:1px solid #fde68a;padding:3px 8px;border-radius:99px;">⏳ ${clsPending.length} Pending</span>` : ''}
                  </div>
                  <div style="display:flex;align-items:center;gap:5px;flex-shrink:0;">
                    ${isArchivedView ? `
                      <button type="button" onclick="handleRestoreClassroom('${escapeHtml(cls.id)}')" class="btn btn-primary" style="height:34px;padding:0 12px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:4px;">♻️ Restore</button>
                      <button type="button" onclick="handleDeleteClassroom('${escapeHtml(cls.id)}')" class="btn btn-secondary" style="width:34px;height:34px;padding:0;font-size:13px;color:#dc2626;display:inline-flex;align-items:center;justify-content:center;" title="Delete Classroom">🗑️</button>
                    ` : `
                      <button type="button" onclick="openCreateClassroomModal('${escapeHtml(cls.id)}')" class="btn btn-secondary" style="height:34px;padding:0 11px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:4px;" title="Edit Classroom">✏️ Edit</button>
                      <button type="button" onclick="copyClassroomJoinLink('${escapeHtml(cls.code)}', this)" class="btn btn-secondary" style="height:34px;padding:0 11px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:4px;" title="Copy Invite Link">📋 Link</button>
                      <button type="button" onclick="handleArchiveClassroom('${escapeHtml(cls.id)}')" class="btn btn-secondary" style="width:34px;height:34px;padding:0;font-size:13px;display:inline-flex;align-items:center;justify-content:center;" title="Archive Classroom">📦</button>
                      <button type="button" onclick="handleDeleteClassroom('${escapeHtml(cls.id)}')" class="btn btn-secondary" style="width:34px;height:34px;padding:0;font-size:13px;color:#dc2626;display:inline-flex;align-items:center;justify-content:center;" title="Delete Classroom">🗑️</button>
                    `}
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    </div>
  `;
}

function renderTeacherHelpTab(currentUser, classrooms, activeCls) {
  const sampleCode = activeCls ? activeCls.code : (classrooms[0] ? classrooms[0].code : 'CLS-101');
  const instName = (activeCls && activeCls.institution) || (currentUser && currentUser.institution) || (currentUser && currentUser.name) || 'Your Institution';

  return `
    <!-- Help Hero Banner -->
    <div class="help-hero-card">
      <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; opacity: 0.9;">Teacher Hub Manual &amp; FAQ</div>
      <h2 style="font-size: 20px; font-weight: 800; margin: 4px 0 6px; color: #ffffff;">❓ Teacher Help &amp; Learning Center</h2>
      <p style="font-size: 13px; margin: 0; opacity: 0.95; line-height: 1.45;">
        Everything you need to know about creating classrooms, approving students, assigning weekly &amp; daily tasks, reviewing homework with stickers, posting notices, and generating classroom reports.
      </p>
    </div>

    <!-- Topic 1: Classroom Setup & Sharing -->
    <div class="help-topic-card">
      <div class="help-topic-header">
        <span style="font-size: 22px;">🏫</span>
        <h3 class="help-topic-title">1. Getting Started &amp; Classroom Setup</h3>
      </div>
      <div class="help-step-list">
        <div class="help-step-item">
          <span class="help-step-num">1</span>
          <div>
            <strong>Create a Classroom:</strong> Click <strong>"➕ New Classroom"</strong> in the sidebar or inside <strong>"🏫 Classrooms"</strong>. Enter your Classroom Name, mandatory <strong>Institution / School / Centre Name</strong> (currently <code>${escapeHtml(instName)}</code>), Syllabus, Class/Standard, and Subject.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">2</span>
          <div>
            <strong>Share Class Code &amp; Invite Link:</strong> Every classroom gets a unique code (e.g., <code>${escapeHtml(sampleCode)}</code>). Use <strong>"📋 Code"</strong> to copy just the code, or <strong>"🔗 Link"</strong> to copy a direct join link for WhatsApp/Parent groups.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">3</span>
          <div>
            <strong>Switch Classrooms Anytime:</strong> Click the green <strong>Classroom Pill</strong> in the sidebar or top bar to open the <strong>Switch Classroom</strong> sheet and jump between your active classrooms.
          </div>
        </div>
      </div>
    </div>

    <!-- Topic 2: Join Requests & Enrolled Students -->
    <div class="help-topic-card">
      <div class="help-topic-header">
        <span style="font-size: 22px;">🎓</span>
        <h3 class="help-topic-title">2. Student Join Requests &amp; Directory</h3>
      </div>
      <div class="help-step-list">
        <div class="help-step-item">
          <span class="help-step-num">1</span>
          <div>
            <strong>Approve or Decline Requests:</strong> When a parent or student requests to join using your Class Code, it appears in <strong>"🚪 Pending Join Requests"</strong> on the Dashboard. Click <strong>"ℹ️ Details"</strong> to inspect their Class, Syllabus, Family, and Parent email before clicking <strong>"✓ Approve"</strong>.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">2</span>
          <div>
            <strong>Students Directory:</strong> Open the <strong>"🎓 Students"</strong> tab to search students by name or parent, check their completion progress bar and points, or click <strong>"➕ Task"</strong> / <strong>"📄 Report"</strong> directly for an individual student.
          </div>
        </div>
      </div>
    </div>

    <!-- Topic 3: Interactive Dashboard & Widgets -->
    <div class="help-topic-card">
      <div class="help-topic-header">
        <span style="font-size: 22px;">📊</span>
        <h3 class="help-topic-title">3. Dashboard &amp; Interactive Widgets</h3>
      </div>
      <div class="help-step-list">
        <div class="help-step-item">
          <span class="help-step-num">1</span>
          <div>
            <strong>🍩 Weekly Task Status Donut Chart:</strong> Hover over any slice or legend item (<em>Completed</em>, <em>Awaiting Review</em>, <em>Due Today</em>, <em>Overdue</em>, <em>Upcoming</em>) to inspect live counts. <strong>Click any slice</strong> to jump straight to the Tasks tab filtered to that status.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">2</span>
          <div>
            <strong>📈 7-Day Activity Trend:</strong> Toggle between <strong>This Week</strong> and <strong>Last 7d</strong>. Click any day bar to inspect that day's completed, submitted, and pending task breakdown.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">3</span>
          <div>
            <strong>🎯 Student Progress Rings:</strong> View circular completion rings per student. Click any student row to view their tasks, or click <strong>"➕"</strong> to quickly assign a new task to that student.
          </div>
        </div>
      </div>
    </div>

    <!-- Topic 4: Task Manager, Weekly Cycle & Due Dates -->
    <div class="help-topic-card">
      <div class="help-topic-header">
        <span style="font-size: 22px;">📝</span>
        <h3 class="help-topic-title">4. Task Manager, Weekly Cycle &amp; Due Dates</h3>
      </div>
      <div class="help-step-list">
        <div class="help-step-item">
          <span class="help-step-num">1</span>
          <div>
            <strong>Assign Tasks:</strong> Click <strong>"➕ Assign Task"</strong> in the top bar to assign homework to the <strong>Whole Class</strong> or <strong>Specific Students</strong> (with optional Google Drive / YouTube worksheet links and Due Date).
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">2</span>
          <div>
            <strong>Weekly Cycle &amp; Auto-Carryover:</strong> The Task Manager follows a <strong>Monday–Sunday</strong> study week. Unfinished tasks from previous weeks automatically carry over into <strong>Active Week</strong>, while completed tasks from past weeks are archived cleanly in <strong>Classroom Reports</strong>.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">3</span>
          <div>
            <strong>2-Way View &amp; Filters:</strong> Switch between <strong>📚 By Assignment</strong> and <strong>🎓 By Student</strong>, filter by <em>Active Week / Due Today / Overdue / Done This Week / All History</em>, and click interactive status pills (<em>All / Review / Pending / Done</em>).
          </div>
        </div>
      </div>
    </div>

    <!-- Topic 5: Homework Review & Teacher Approval -->
    <div class="help-topic-card">
      <div class="help-topic-header">
        <span style="font-size: 22px;">✅</span>
        <h3 class="help-topic-title">5. Homework Review, Stickers &amp; Approval</h3>
      </div>
      <div class="help-step-list">
        <div class="help-step-item">
          <span class="help-step-num">1</span>
          <div>
            <strong>Teacher-Exclusive Approval:</strong> Only the <strong>Teacher</strong> can approve, request revision, edit, or delete Classroom Tasks. Parents can monitor progress in their dashboard as read-only (<em>Awaiting Teacher Approval</em>).
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">2</span>
          <div>
            <strong>Stickers &amp; Quick Remarks:</strong> When approving in <strong>Homework Review Queue</strong> or <strong>Tasks</strong>, pick a digital reward sticker, tap a quick remark chip (or write your own note), and award points. Or click <strong>"↩️"</strong> to send it back for revision with feedback.
          </div>
        </div>
      </div>
    </div>

    <!-- Topic 6: Notices & Study Materials -->
    <div class="help-topic-card">
      <div class="help-topic-header">
        <span style="font-size: 22px;">📢</span>
        <h3 class="help-topic-title">6. Notices &amp; Study Materials</h3>
      </div>
      <div class="help-step-list">
        <div class="help-step-item">
          <span class="help-step-num">1</span>
          <div>
            <strong>Post Announcements &amp; Links:</strong> Open <strong>"📢 Notices"</strong> in the sidebar to compose announcements. Any <code>https://</code> link pasted inside your message automatically turns into a clickable link, and you can also attach a dedicated Study Material URL.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">2</span>
          <div>
            <strong>Latest Notice Highlight:</strong> Notices are sorted newest-first with a highlighted <strong>🆕 LATEST</strong> badge and date pill so students and parents spot new updates immediately.
          </div>
        </div>
      </div>
    </div>

    <!-- Topic 7: Parent Progress Cards & Classroom Reports -->
    <div class="help-topic-card">
      <div class="help-topic-header">
        <span style="font-size: 22px;">📈</span>
        <h3 class="help-topic-title">7. Parent Progress Cards &amp; Classroom Reports</h3>
      </div>
      <div class="help-step-list">
        <div class="help-step-item">
          <span class="help-step-num">1</span>
          <div>
            <strong>Parent Progress Cards:</strong> In <strong>"📄 Parent Cards"</strong>, publish monthly or periodic evaluations using the searchable student dropdown and quick remark chips. Before a parent signs off, you can <strong>✏️ Edit</strong> or <strong>🗑️ Delete</strong> any card; once signed (<code>✍️ Signed by Parent</code>), it is locked.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">2</span>
          <div>
            <strong>Classroom Reports Center:</strong> Open <strong>"📈 Classroom Reports"</strong> for tabular logs across 4 views (<em>Detailed Tasks Log</em>, <em>Student-wise</em>, <em>Assignment Summary</em>, <em>Parent Cards</em>) with date presets, filters, <strong>⬇️ Export CSV</strong>, <strong>🖨️ Print / PDF</strong>, and <strong>💬 WhatsApp Summary</strong>.
          </div>
        </div>
      </div>
    </div>

    <!-- Topic 8: Frequently Asked Questions (FAQ) -->
    <div class="help-topic-card">
      <div class="help-topic-header">
        <span style="font-size: 22px;">❓</span>
        <h3 class="help-topic-title">8. Frequently Asked Questions (FAQ)</h3>
      </div>

      <div class="help-faq-item">
        <div class="help-faq-q">Q: Can a Parent approve, edit, or delete a Classroom Task?</div>
        <div class="help-faq-a">A: No. Classroom Tasks are managed exclusively by the Teacher who created them. Parents can track whether a task is Pending, Submitted (<em>Awaiting Teacher Approval</em>), or Completed with your sticker and remarks.</div>
      </div>

      <div class="help-faq-item">
        <div class="help-faq-q">Q: What happens to unfinished tasks when a new week starts?</div>
        <div class="help-faq-a">A: Any task that is not yet completed automatically carries over into the new week's <strong>Active Week</strong> list so nothing is forgotten. Completed tasks from previous weeks are preserved in <strong>Classroom Reports</strong>.</div>
      </div>

      <div class="help-faq-item">
        <div class="help-faq-q">Q: How do students see my Institution or Classroom name on their tasks?</div>
        <div class="help-faq-a">A: Every classroom task displays <strong>🏫 Task from &lt;Classroom Name&gt; (&lt;Institution or Teacher Name&gt;)</strong> on both Student and Parent dashboards.</div>
      </div>

      <div class="help-faq-item">
        <div class="help-faq-q">Q: Can I edit or delete a Parent Progress Card after sending it?</div>
        <div class="help-faq-a">A: Yes, while its status is <code>⏳ Awaiting Parent Sign-off</code>, you can edit or delete it anytime. Once the parent signs off, the card is locked to preserve official records.</div>
      </div>

      <div class="help-faq-item">
        <div class="help-faq-q">Q: Where can I view or restore an Archived Classroom?</div>
        <div class="help-faq-a">A: Open <strong>Teacher Account → Classrooms</strong> in the sidebar and switch to the <strong>📦 Archived</strong> tab. You can inspect its details and click <strong>♻️ Restore</strong> anytime.</div>
      </div>

      <div class="help-faq-item">
        <div class="help-faq-q">Q: How do I contact support or report an issue?</div>
        <div class="help-faq-a">A: Open the <strong>"🎧 Contact Support"</strong> tab in the sidebar or email <strong>kidsstudytracker@gmail.com</strong>. Our team will reply directly to your registered email address.</div>
      </div>

      <div style="margin-top: 14px;">
        <button type="button" class="btn btn-outline-primary" style="padding: 6px 14px; font-size: 12px; font-weight: 700;" onclick="switchTeacherHubTab('support')">
          🎧 Open Contact Support Tab
        </button>
      </div>
    </div>
  `;
}

function renderTeacherSupportTab(currentUser, activeCls) {
  const currentFamily = store.getCurrentFamily();
  const teacherEmail = (currentUser && currentUser.email) || (currentFamily && currentFamily.parentEmail) || '';
  const instName = (activeCls && activeCls.institution) || (currentUser && currentUser.institution) || (currentUser && currentUser.name) || 'Teacher Workspace';
  const teacherCode = (currentUser && currentUser.teacherCode) || (currentFamily && currentFamily.code) || 'TCH';
  const teacherTickets = store.getSupportTicketsForTeacher(currentUser ? currentUser.id : null, currentFamily ? currentFamily.id : null);

  return `
    <!-- Support Hero Card -->
    <div class="card" style="background: linear-gradient(135deg, #4338ca 0%, #6d28d9 100%); color: #ffffff; padding: 24px 20px; border-radius: var(--radius-md); margin-bottom: 20px; box-shadow: var(--shadow-md);">
      <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; opacity: 0.9;">Direct Help Desk &amp; Inquiries</div>
      <h2 style="font-size: 22px; font-weight: 800; margin: 4px 0 8px; color: #ffffff;">🎧 Contact Support &amp; Feedback</h2>
      <p style="font-size: 13px; margin: 0; opacity: 0.95; line-height: 1.5; max-width: 650px;">
        Have questions about classrooms, student enrollments, weekly tasks, reports, or spotted an issue? Send us a direct message here and our support team will reply to your registered email.
      </p>
    </div>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 310px), 1fr)); gap: 20px; align-items: start;">
      <!-- Contact Support Form Card -->
      <div class="card" style="margin-bottom: 0;">
        <div class="section-head" style="margin-bottom: 14px;">
          <h3 class="section-title">✉️ Send a Support Message</h3>
        </div>

        <div style="background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 10px 14px; margin-bottom: 16px; font-size: 12px; color: var(--text-muted); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
          <div>
            <span>Institution: <strong>${escapeHtml(instName)}</strong></span>
            <span style="margin: 0 4px;">•</span>
            <span class="family-code-badge" style="font-size: 11px;">${escapeHtml(teacherCode)}</span>
          </div>
          <div>Teacher: <strong>${escapeHtml(currentUser ? currentUser.name : 'Teacher')}</strong></div>
        </div>

        <form onsubmit="handleTeacherSupportFormSubmit(event)">
          <div class="form-group">
            <label class="form-label">Your Email for Replies <span style="color: #dc2626;">*</span></label>
            <input type="email" name="replyEmail" class="form-input" value="${escapeHtml(teacherEmail)}" placeholder="e.g. teacher@gmail.com" required />
            <small style="color: var(--text-muted); font-size: 11px;">Our support reply will be sent directly to this email address.</small>
          </div>

          <div class="form-group">
            <label class="form-label">Support Category <span style="color: #dc2626;">*</span></label>
            <select name="category" class="form-select" required>
              <option value="Classroom &amp; Student Setup">🏫 Classroom &amp; Student Setup</option>
              <option value="Tasks &amp; Weekly Cycle">📝 Tasks, Due Dates &amp; Reviews</option>
              <option value="Reports &amp; Parent Cards">📈 Reports &amp; Parent Progress Cards</option>
              <option value="Technical Issue">⚙️ App Issue or Bug Report</option>
              <option value="Feature Suggestion">💡 Feature Request &amp; Feedback</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Subject / Topic <span style="color: #dc2626;">*</span></label>
            <input type="text" name="subject" class="form-input" placeholder="e.g. Need help exporting monthly classroom report" required />
          </div>

          <div class="form-group">
            <label class="form-label">Message Details <span style="color: #dc2626;">*</span></label>
            <textarea name="message" class="form-input" rows="5" placeholder="Please describe your question or issue in detail so we can help you promptly..." required></textarea>
          </div>

          <button type="submit" id="teacher-support-submit-btn" class="btn btn-primary" style="width: 100%; padding: 13px; font-size: 15px; font-weight: 700;">
            🚀 Send Support Message ➔
          </button>
        </form>
      </div>

      <!-- Right Column: Official Info & Recent History -->
      <div>
        <div class="card" style="margin-bottom: 20px; border-left: 4px solid var(--primary);">
          <h3 style="font-size: 15px; font-weight: 800; color: var(--text-main); margin-bottom: 10px;">
            ℹ️ Direct Support Channels
          </h3>
          <div style="font-size: 13px; color: var(--text-muted); line-height: 1.6;">
            <div style="margin-bottom: 8px;">
              📧 <strong>Official Email:</strong>
              <a href="mailto:kidsstudytracker@gmail.com" style="color: var(--primary); font-weight: 700; text-decoration: none;">kidsstudytracker@gmail.com</a>
            </div>
            <div style="margin-bottom: 8px;">
              ⏱️ <strong>Response Window:</strong> We typically respond within 24 hours.
            </div>
            <div>
              📖 <strong>Self-Help:</strong> Need quick answers? Check our
              <a href="javascript:void(0)" onclick="switchTeacherHubTab('help')" style="color: var(--primary); font-weight: 700; text-decoration: none;">Help &amp; User Guide</a> tab for step-by-step instructions.
            </div>
          </div>
        </div>

        <div class="card" style="margin-bottom: 0;">
          <h3 style="font-size: 15px; font-weight: 800; color: var(--text-main); margin-bottom: 12px; display: flex; align-items: center; justify-content: space-between;">
            <span>📋 My Recent Requests</span>
            <span class="badge badge-primary" style="font-size: 11px;">${teacherTickets.length}</span>
          </h3>

          ${teacherTickets.length === 0 ? `
            <div style="text-align: center; padding: 24px 10px; color: var(--text-muted); font-size: 13px;">
              <div style="font-size: 28px; margin-bottom: 6px;">📬</div>
              No support requests submitted yet. Use the form to reach out to our team whenever you need help!
            </div>
          ` : `
            <div style="display: flex; flex-direction: column; gap: 10px;">
              ${teacherTickets.map(t => `
                <div style="background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 12px; font-size: 12px;">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                    <span style="font-weight: 800; color: var(--text-main);">${escapeHtml(t.ticketNumber || 'TKT')}</span>
                    <span style="font-size: 11px; padding: 2px 8px; border-radius: 99px; font-weight: 700; ${t.status === 'resolved' ? 'background: #dcfce7; color: #15803d;' : 'background: #eff6ff; color: #1d4ed8;'}">
                      ${t.status === 'resolved' ? '✅ Resolved' : '🟢 Sent / Under Review'}
                    </span>
                  </div>
                  <div style="font-weight: 700; color: var(--text-main); font-size: 13px; margin-bottom: 4px;">
                    ${escapeHtml(t.subject)}
                  </div>
                  <div style="color: var(--text-muted); font-size: 11px;">
                    ${escapeHtml(t.category)} • ${t.createdAt ? new Date(t.createdAt).toLocaleDateString() : ''}
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    </div>
  `;
}

async function handleTeacherSupportFormSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const replyEmail = form.replyEmail.value.trim();
  const category = form.category.value;
  const subject = form.subject.value.trim();
  const message = form.message.value.trim();

  const currentFamily = store.getCurrentFamily();
  const currentUser = store.getCurrentUser();
  const activeCls = activeTeacherClassroomId ? store.getClassroomById(activeTeacherClassroomId) : null;

  if (!replyEmail || !replyEmail.includes('@')) {
    showToast('Please enter a valid email address for replies.', 'warning');
    return;
  }

  const submitBtn = document.getElementById('teacher-support-submit-btn');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '⏳ Sending Message...';
  }

  const instName = (activeCls && activeCls.institution) || (currentUser && currentUser.institution) || (currentUser && currentUser.name) || 'Teacher Workspace';
  const teacherCode = (currentUser && currentUser.teacherCode) || (currentFamily && currentFamily.code) || 'TCH';
  const ticketNumber = 'TKT-' + Math.floor(1000 + Math.random() * 9000);
  const ticket = {
    id: 'tkt_' + Date.now(),
    ticketNumber,
    portal: 'teacher',
    teacherId: currentUser ? currentUser.id : null,
    submittedByUserId: currentUser ? currentUser.id : null,
    familyId: currentFamily ? currentFamily.id : null,
    familyName: instName,
    familyCode: teacherCode,
    parentName: currentUser ? currentUser.name : 'Teacher',
    classroomName: activeCls ? activeCls.name : '',
    replyEmail,
    category,
    subject,
    message,
    status: 'open',
    createdAt: new Date().toISOString()
  };

  store.addSupportTicket(ticket);

  try {
    const emailPayload = {
      _subject: `[KST Teacher Support ${ticketNumber}] ${category}: ${subject}`,
      name: `${currentUser ? currentUser.name : 'Teacher'} (${instName} - ${teacherCode})`,
      email: replyEmail,
      family_code: teacherCode,
      category,
      message: `TICKET: ${ticketNumber}\nPORTAL: Teacher Hub\nINSTITUTION: ${instName} (${teacherCode})\nCLASSROOM: ${activeCls ? activeCls.name : 'N/A'}\nTEACHER: ${currentUser ? currentUser.name : ''}\nREPLY TO: ${replyEmail}\nCATEGORY: ${category}\n\nMESSAGE:\n${message}`,
      _captcha: 'false'
    };

    fetch('https://formsubmit.co/ajax/kidsstudytracker@gmail.com', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(emailPayload)
    }).catch(err => console.warn('Email gateway notice:', err));
  } catch (err) {
    console.warn('Email dispatch skipped:', err);
  }

  showToast(`🎉 Support ticket ${ticketNumber} submitted! We will reply to ${replyEmail} shortly.`, 'success');
  form.reset();
  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.innerHTML = '🚀 Send Support Message ➔';
  }
  renderApp();
}

function renderTeacherView(root) {
  const currentUser = store.getCurrentUser();
  if (!currentUser) return;

  const classrooms = store.getTeacherClassrooms(currentUser.id);
  const archivedClassrooms = (typeof store.getTeacherArchivedClassrooms === 'function')
    ? store.getTeacherArchivedClassrooms(currentUser.id)
    : [];
  if (classrooms.length > 0 && (!activeTeacherClassroomId || !classrooms.some(c => c.id === activeTeacherClassroomId))) {
    activeTeacherClassroomId = classrooms[0].id;
  } else if (classrooms.length === 0) {
    activeTeacherClassroomId = null;
  }

  const activeCls = activeTeacherClassroomId ? store.getClassroomById(activeTeacherClassroomId) : null;
  const activeStudents = activeCls ? store.getClassroomEnrollments(activeCls.id, 'active') : [];
  const pendingJoins = activeCls ? store.getClassroomEnrollments(activeCls.id, 'pending') : [];
  const clsTasks = activeCls ? store.getTasksForClassroom(activeCls.id) : [];
  const weeklyTaskData = getClassroomWeeklyTaskData(clsTasks);
  const reviewQueue = weeklyTaskData.submittedTasks;
  const completedTasks = weeklyTaskData.completedThisWeekTasks;
  const completionPct = weeklyTaskData.dashboardAllTasks.length > 0
    ? Math.round((completedTasks.length / weeklyTaskData.dashboardAllTasks.length) * 100)
    : 0;
  const notices = activeCls ? store.getClassroomNotices(activeCls.id) : [];
  const reports = activeCls ? store.getClassroomReports(activeCls.id) : [];

  const filteredStudents = activeStudents.filter(s => {
    const q = teacherStudentSearch.trim().toLowerCase();
    if (!q) return true;
    return (s.studentName || '').toLowerCase().includes(q) || (s.parentName || '').toLowerCase().includes(q);
  });

  // Leaderboard & Needs Attention stats
  const studentStats = activeStudents.map(s => {
    const stTasks = clsTasks.filter(t => t.childId === s.studentId);
    const stActive = weeklyTaskData.activeTasks.filter(t => t.childId === s.studentId);
    const done = stTasks.filter(t => t.status === 'completed');
    const pending = stActive.filter(t => t.status === 'pending' || t.status === 'overdue');
    const pts = done.reduce((sum, t) => sum + Number(t.points || 0), 0);
    return { ...s, total: stTasks.length, doneCount: done.length, pendingCount: pending.length, pts };
  });
  const topPerformers = [...studentStats].sort((a, b) => b.pts - a.pts).slice(0, 3);
  const needsAttention = [...studentStats].filter(s => s.pendingCount > 0).sort((a, b) => b.pendingCount - a.pendingCount).slice(0, 3);

  const currentFamily = store.getCurrentFamily();
  const groupedAssignmentsCount = getGroupedClassroomAssignments(weeklyTaskData.activeTasks).length;

  root.innerHTML = `
    <div class="dashboard-layout">
      <!-- Mobile Backdrop -->
      <div class="sidebar-backdrop" id="sidebar-backdrop" onclick="toggleMobileSidebar(false)"></div>

      <!-- Left Sidebar Navigation (matching Parent Dashboard) -->
      <aside class="sidebar" id="sidebar">
        <div class="sidebar-header">
          <span class="sidebar-logo-icon">🧑‍🏫</span>
          <div>
            <div class="sidebar-brand-name">Teacher Hub</div>
            <div class="sidebar-brand-sub">${escapeHtml((currentUser.institution) || (currentFamily && currentFamily.name) || 'Classroom Portal')}</div>
          </div>
        </div>

        ${activeCls ? `
          <div style="padding:10px 12px 4px;">
            <button type="button" onclick="if(typeof toggleMobileSidebar==='function')toggleMobileSidebar(false); openClassroomSwitcherSheet();" title="Switch Classroom" style="width:100%;text-align:left;padding:9px 11px;border-radius:12px;border:1.5px solid #10b981;background:#ecfdf5;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:8px;font-family:inherit;transition:all 0.15s;">
              <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                <span style="font-size:18px;flex-shrink:0;">🏫</span>
                <div style="min-width:0;">
                  <div style="font-size:12.5px;font-weight:800;color:#065f46;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(activeCls.name)}</div>
                  <div style="font-size:10.5px;font-weight:700;color:#047857;">${escapeHtml(activeCls.code)} • ${activeStudents.length} Student${activeStudents.length === 1 ? '' : 's'}</div>
                </div>
              </div>
              <span style="font-size:11px;font-weight:800;color:#059669;flex-shrink:0;">▾</span>
            </button>
          </div>
        ` : ''}

        <nav class="sidebar-nav">
          <div class="sidebar-section-title">This Classroom</div>

          <button class="nav-item ${activeTeacherTab === 'overview' ? 'active' : ''}" onclick="switchTeacherHubTab('overview')">
            <span class="nav-item-icon">📊</span>
            <span>Dashboard &amp; Widgets</span>
          </button>

          <button class="nav-item ${activeTeacherTab === 'students' ? 'active' : ''}" onclick="switchTeacherHubTab('students')">
            <span class="nav-item-icon">🎓</span>
            <span>Students (${activeStudents.length})</span>
          </button>

          <button class="nav-item ${activeTeacherTab === 'tasks' ? 'active' : ''}" onclick="switchTeacherHubTab('tasks')">
            <span class="nav-item-icon">📝</span>
            <span>Tasks (${groupedAssignmentsCount})</span>
          </button>

          <button class="nav-item ${activeTeacherTab === 'notices' ? 'active' : ''}" onclick="switchTeacherHubTab('notices')">
            <span class="nav-item-icon">📢</span>
            <span>Notices (${notices.length})</span>
          </button>

          <button class="nav-item ${activeTeacherTab === 'reports' ? 'active' : ''}" onclick="switchTeacherHubTab('reports')">
            <span class="nav-item-icon">📄</span>
            <span>Parent Cards (${reports.length})</span>
          </button>

          <button class="nav-item ${activeTeacherTab === 'analytics' ? 'active' : ''}" onclick="switchTeacherHubTab('analytics')">
            <span class="nav-item-icon">📈</span>
            <span>Classroom Reports</span>
          </button>

          <div class="sidebar-section-title" style="margin-top: 14px;">Teacher Account</div>

          <button class="nav-item ${activeTeacherTab === 'classrooms' ? 'active' : ''}" onclick="switchTeacherHubTab('classrooms')">
            <span class="nav-item-icon">🏫</span>
            <span>Classrooms (${classrooms.length})</span>
          </button>

          <button class="nav-item" onclick="if(typeof toggleMobileSidebar==='function')toggleMobileSidebar(false); openCreateClassroomModal();">
            <span class="nav-item-icon">➕</span>
            <span>New Classroom</span>
          </button>

          <button class="nav-item ${activeTeacherTab === 'help' ? 'active' : ''}" onclick="switchTeacherHubTab('help')">
            <span class="nav-item-icon">❓</span>
            <span>Help &amp; Guide</span>
          </button>

          <button class="nav-item ${activeTeacherTab === 'support' ? 'active' : ''}" onclick="switchTeacherHubTab('support')">
            <span class="nav-item-icon">🎧</span>
            <span>Contact Support</span>
          </button>

          ${currentUser.role === 'parent' ? `
          <button class="nav-item" onclick="if(typeof toggleMobileSidebar==='function')toggleMobileSidebar(false); exitTeacherMode();">
            <span class="nav-item-icon">🏡</span>
            <span>Back to Parent View</span>
          </button>
          ` : ''}
        </nav>

        <!-- Sidebar Footer -->
        <div class="sidebar-footer">
          <div class="sidebar-user-info">
            <span class="sidebar-avatar">${currentUser.avatar || '🧑‍🏫'}</span>
            <div>
              <div class="sidebar-user-name">${escapeHtml(currentUser.name)}</div>
              <div class="sidebar-user-role">${currentFamily ? escapeHtml(currentFamily.code) : 'Teacher'}</div>
            </div>
          </div>
          <button class="btn-sidebar-signout" onclick="handleSignOut()" title="Sign Out">
            🚪 Exit
          </button>
        </div>
      </aside>

      <!-- Main Wrapper -->
      <div class="main-wrapper">
        <!-- Clean 2-Row Topbar -->
        <header class="topbar" style="padding:10px 16px;">
          <div class="topbar-upper" style="display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:10px;min-width:160px;flex:1 1 auto;">
              <button class="mobile-menu-btn" onclick="toggleMobileSidebar(true)" title="Open Menu" style="flex-shrink:0;">
                ☰
              </button>
              <h2 class="page-heading" style="margin:0;font-size:16.5px;font-weight:800;line-height:1.25;color:var(--text-main);">${getTeacherPageHeading(activeTeacherTab)}</h2>
            </div>

            <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;flex-shrink:0;">
              <span class="topbar-parent-greeting" style="font-size:10.5px;padding:2px 8px;">👋 ${escapeHtml(currentUser.name)}</span>
              ${typeof CURRENT_ENV_CONFIG !== 'undefined' ? `
                <span class="topbar-env-badge" style="font-size:10.5px;padding:2px 8px;color: ${CURRENT_ENV_CONFIG.color}; background: ${CURRENT_ENV_CONFIG.bgColor}; border: 1px solid ${CURRENT_ENV_CONFIG.borderColor};">
                  ${CURRENT_ENV_CONFIG.badge}
                </span>
              ` : ''}
            </div>
          </div>

          ${activeCls ? `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;padding-top:8px;border-top:1px solid var(--border-color);width:100%;">
              <button type="button" onclick="openClassroomSwitcherSheet()" style="flex:1;min-width:0;max-width:fit-content;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;border-radius:99px;min-height:32px;padding:4px 11px;font-size:12px;font-weight:700;cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:5px;" title="Switch Classroom">
                <span style="flex-shrink:0;">🏫</span>
                <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(activeCls.name)} (${escapeHtml(activeCls.code)})</span>
                <span style="flex-shrink:0;">▾</span>
              </button>
              <button type="button" class="btn-add-child-header" onclick="openAssignClassroomTaskModal()" title="Assign Task" style="height:32px;min-height:32px;padding:0 12px;border-radius:8px;font-size:12px;font-weight:700;white-space:nowrap;display:inline-flex;align-items:center;gap:5px;flex-shrink:0;">
                <span>➕</span> <span>Assign Task</span>
              </button>
            </div>
          ` : ''}
        </header>

        <!-- Main Content Area -->
        <main class="dashboard-content">
          ${activeTeacherTab === 'help' ? `
            ${renderTeacherHelpTab(currentUser, classrooms, activeCls)}
          ` : activeTeacherTab === 'support' ? `
            ${renderTeacherSupportTab(currentUser, activeCls)}
          ` : activeTeacherTab === 'classrooms' ? `
            ${renderTeacherClassroomsDirectory(classrooms, archivedClassrooms, activeCls)}
          ` : !activeCls ? `
            <div class="card" style="padding:40px 20px;text-align:center;">
              <div style="font-size:42px;margin-bottom:10px;">🏫</div>
              <h2 style="margin:0 0 8px;font-size:18px;font-weight:800;">Create Your First Classroom</h2>
              <p style="color:var(--text-muted);font-size:13.5px;max-width:440px;margin:0 auto 18px;">
                Set up a classroom with your syllabus, get a shareable Class Code (CLS-XXX), approve students, and assign tasks with Google Drive links.
              </p>
              <button onclick="openCreateClassroomModal()" class="btn btn-primary">➕ Create Classroom</button>
            </div>
          ` : `
            ${activeTeacherTab === 'overview' ? `
              <!-- Slim Class Info Bar (Dashboard only) -->
              <div style="background:linear-gradient(135deg,#059669,#0f766e);color:#fff;border-radius:16px;padding:16px 18px;margin-bottom:16px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">
                <div>
                  <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.6px;opacity:0.85;font-weight:700;">
                    ${escapeHtml(activeCls.institution || 'Classroom')} • ${escapeHtml(activeCls.syllabus || 'General')}${activeCls.grade && activeCls.grade !== 'general' ? ` • Class ${escapeHtml(activeCls.grade)}` : ''}${activeCls.subject ? ` • ${escapeHtml(activeCls.subject)}` : ''}
                  </div>
                  <h2 style="margin:4px 0;font-size:19px;font-weight:900;">${escapeHtml(activeCls.name)}</h2>
                  ${activeCls.description ? `<div style="font-size:12.5px;opacity:0.9;">${escapeHtml(activeCls.description)}</div>` : ''}
                </div>
                <div style="display:flex;flex-direction:column;align-items:stretch;gap:8px;min-width:230px;">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;background:rgba(255,255,255,0.14);padding:8px 12px;border-radius:12px;">
                    <div>
                      <div style="font-size:10px;text-transform:uppercase;opacity:0.85;line-height:1.2;">Class Code</div>
                      <div style="font-size:16px;font-weight:900;letter-spacing:1.5px;line-height:1.25;">${escapeHtml(activeCls.code)}</div>
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                      <button type="button" onclick="copyClassroomCode('${escapeHtml(activeCls.code)}', this)" class="btn" title="Copy Class Code" style="background:#fff;color:#065f46;font-size:11.5px;font-weight:800;padding:6px 10px;display:inline-flex;align-items:center;gap:4px;">
                        📋 Code
                      </button>
                      <button type="button" onclick="copyClassroomJoinLink('${escapeHtml(activeCls.code)}', this)" class="btn" title="Copy Join Link" style="background:#fff;color:#065f46;font-size:11.5px;font-weight:800;padding:6px 10px;display:inline-flex;align-items:center;gap:4px;">
                        🔗 Link
                      </button>
                    </div>
                  </div>
                  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
                    <button onclick="openCreateClassroomModal('${escapeHtml(activeCls.id)}')" class="btn" style="background:rgba(255,255,255,0.18);color:#fff;font-size:11px;font-weight:700;padding:5px 8px;border:1px solid rgba(255,255,255,0.28);display:inline-flex;align-items:center;justify-content:center;gap:4px;">✏️ Edit</button>
                    <button onclick="handleArchiveClassroom('${escapeHtml(activeCls.id)}')" class="btn" style="background:rgba(255,255,255,0.18);color:#fff;font-size:11px;font-weight:700;padding:5px 8px;border:1px solid rgba(255,255,255,0.28);display:inline-flex;align-items:center;justify-content:center;gap:4px;">📦 Archive</button>
                    <button onclick="handleDeleteClassroom('${escapeHtml(activeCls.id)}')" class="btn" style="background:rgba(225,29,72,0.85);color:#fff;font-size:11px;font-weight:700;padding:5px 8px;border:1px solid rgba(255,255,255,0.2);display:inline-flex;align-items:center;justify-content:center;gap:4px;">🗑️ Delete</button>
                  </div>
                </div>
              </div>

              <!-- Slim Single-Row KPI Summary -->
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:8px;margin-bottom:12px;">
                <div class="card" onclick="switchTeacherHubTab('students')" style="padding:8px 12px;border-radius:10px;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:6px;">
                  <span style="font-size:11px;color:var(--text-muted);font-weight:700;white-space:nowrap;">🎓 Students</span>
                  <strong style="font-size:15px;font-weight:900;color:var(--text-main);">${activeStudents.length}</strong>
                </div>
                <div class="card" style="padding:8px 12px;border-radius:10px;border-left:3px solid #d97706;display:flex;align-items:center;justify-content:space-between;gap:6px;">
                  <span style="font-size:11px;color:#b45309;font-weight:700;white-space:nowrap;">🚪 Requests</span>
                  <strong style="font-size:15px;font-weight:900;color:#b45309;">${pendingJoins.length}</strong>
                </div>
                <div class="card" onclick="switchTeacherHubTab('tasks')" style="padding:8px 12px;border-radius:10px;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:6px;">
                  <span style="font-size:11px;color:var(--text-muted);font-weight:700;white-space:nowrap;">📝 Tasks</span>
                  <strong style="font-size:15px;font-weight:900;color:var(--text-main);">${groupedAssignmentsCount}</strong>
                </div>
                <div class="card" style="padding:8px 12px;border-radius:10px;display:flex;align-items:center;justify-content:space-between;gap:6px;">
                  <span style="font-size:11px;color:#059669;font-weight:700;white-space:nowrap;">📈 Done</span>
                  <strong style="font-size:15px;font-weight:900;color:#059669;">${completionPct}%</strong>
                </div>
                <div class="card" onclick="openTeacherTasksWithFilter('active_week','submitted')" style="padding:8px 12px;border-radius:10px;border-left:3px solid #7c3aed;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:6px;">
                  <span style="font-size:11px;color:#6d28d9;font-weight:700;white-space:nowrap;">🔔 Review</span>
                  <strong style="font-size:15px;font-weight:900;color:#6d28d9;">${reviewQueue.length}</strong>
                </div>
              </div>
            ` : ''}

            <div class="card" style="padding:16px;">

          ${activeTeacherTab === 'overview' ? `
            ${renderTeacherInteractiveWidgets(activeCls, activeStudents, clsTasks, weeklyTaskData)}
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:14px;">
              <!-- Pending Join Requests -->
              <div style="border:1px solid #fde68a;background:#fffbeb;border-radius:12px;padding:14px;">
                <div style="font-size:13px;font-weight:800;margin-bottom:8px;">🚪 Pending Join Requests (${pendingJoins.length})</div>
                ${pendingJoins.length === 0 ? `<div style="font-size:12px;color:var(--text-muted);">No pending join requests.</div>` : pendingJoins.map(req => {
                  const meta = getEnrollmentDisplayMeta(req);
                  return `
                  <div style="background:#fff;padding:10px;border-radius:10px;border:1px solid #fde68a;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
                    <div style="min-width:160px;">
                      <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                        <span style="font-size:13px;font-weight:800;">${meta.avatar} ${escapeHtml(req.studentName)}</span>
                        ${meta.gradeLabel ? `<span style="font-size:10px;font-weight:700;background:#eef2ff;color:#4f46e5;padding:1px 6px;border-radius:99px;">${escapeHtml(meta.gradeLabel)}</span>` : ''}
                        ${meta.syllabusShort ? `<span style="font-size:10px;font-weight:700;background:#ecfdf5;color:#059669;padding:1px 6px;border-radius:99px;">${escapeHtml(meta.syllabusShort)}</span>` : ''}
                      </div>
                      <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">
                        ${meta.familyName ? `🏡 ${escapeHtml(meta.familyName)} • ` : ''}Parent: ${escapeHtml(meta.parentName)}
                      </div>
                    </div>
                    <div style="display:flex;gap:5px;align-items:center;">
                      <button onclick="openJoinRequestDetailsModal('${escapeHtml(req.id)}')" class="btn btn-secondary" style="padding:4px 8px;font-size:11px;" title="View Student Details">ℹ️ Details</button>
                      <button onclick="handleTeacherApproveEnrollment('${escapeHtml(req.id)}')" class="btn btn-primary" style="padding:4px 10px;font-size:11px;">✓ Approve</button>
                      <button onclick="handleTeacherRemoveEnrollment('${escapeHtml(req.id)}','${escapeHtml(req.studentName)}')" class="btn btn-secondary" style="padding:4px 8px;font-size:11px;">✕</button>
                    </div>
                  </div>
                `;
                }).join('')}
              </div>

              <!-- Homework Review Queue -->
              <div style="border:1px solid #ddd6fe;background:#f5f3ff;border-radius:12px;padding:14px;">
                <div style="font-size:13px;font-weight:800;margin-bottom:8px;">📥 Homework Review Queue (${reviewQueue.length})</div>
                ${reviewQueue.length === 0 ? `<div style="font-size:12px;color:var(--text-muted);">All submitted homework reviewed!</div>` : reviewQueue.map(t => {
                  const st = store.getUserById(t.childId);
                  return `
                    <div style="background:#fff;padding:10px;border-radius:10px;border:1px solid #ddd6fe;display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
                      <div>
                        <div style="font-size:12.5px;font-weight:700;">${escapeHtml(st ? st.name : 'Student')} • ${escapeHtml(t.title)}</div>
                        <div style="font-size:11px;color:var(--text-muted);">⭐ +${t.points || 10} pts</div>
                      </div>
                      <div style="display:flex;gap:6px;">
                        <button onclick="handleTeacherApproveTask('${escapeHtml(t.id)}')" class="btn btn-primary" style="padding:4px 10px;font-size:11px;">✓ Approve</button>
                        <button onclick="handleTeacherRevisionTask('${escapeHtml(t.id)}')" class="btn btn-secondary" style="padding:4px 8px;font-size:11px;">↩️</button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>

              <!-- Leaderboard & Needs Attention -->
              <div style="border:1px solid var(--border-color);background:var(--bg-surface-alt);border-radius:12px;padding:14px;">
                <div style="font-size:13px;font-weight:800;margin-bottom:8px;">🏆 Top Performers & Follow-Up</div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                  <div style="background:var(--bg-surface);padding:10px;border-radius:10px;border:1px solid var(--border-color);">
                    <div style="font-size:10.5px;font-weight:800;color:#059669;margin-bottom:6px;">🌟 TOP PERFORMERS</div>
                    ${topPerformers.length === 0 ? `<div style="font-size:11px;color:var(--text-muted);">No data yet</div>` : topPerformers.map((s, i) => `
                      <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;">
                        <span>${i + 1}. ${escapeHtml(s.studentName)}</span>
                        <strong>${s.pts} pts</strong>
                      </div>
                    `).join('')}
                  </div>
                  <div style="background:var(--bg-surface);padding:10px;border-radius:10px;border:1px solid var(--border-color);">
                    <div style="font-size:10.5px;font-weight:800;color:#e11d48;margin-bottom:6px;">⚠️ PENDING WORK</div>
                    ${needsAttention.length === 0 ? `<div style="font-size:11px;color:var(--text-muted);">All caught up!</div>` : needsAttention.map(s => `
                      <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;">
                        <span>${escapeHtml(s.studentName)}</span>
                        <span style="color:#e11d48;font-weight:700;">${s.pendingCount} due</span>
                      </div>
                    `).join('')}
                  </div>
                </div>
              </div>

              <!-- Quick Notice & Report Sign-Off Tracker -->
              <div style="border:1px solid var(--border-color);background:var(--bg-surface-alt);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:10px;">
                <div style="font-size:13px;font-weight:800;">📢 Quick Notice / Material Link</div>
                <form onsubmit="handlePostTeacherNotice(event)" style="display:flex;flex-direction:column;gap:6px;">
                  <input id="teacher-quick-notice-msg" required placeholder="Type class announcement..." style="padding:8px 10px;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;">
                  <div style="display:flex;gap:6px;">
                    <input id="teacher-quick-notice-link" type="url" placeholder="Optional Google Drive link..." style="flex:1;padding:8px 10px;border:1px solid var(--border-color);border-radius:8px;font-size:12px;">
                    <button type="submit" class="btn btn-primary" style="font-size:12px;">Post</button>
                  </div>
                </form>
                <div style="border-top:1px solid var(--border-color);padding-top:8px;">
                  <div style="font-size:12px;font-weight:800;margin-bottom:4px;">👨‍👩‍👧 Parent Report Sign-Offs (${reports.length})</div>
                  ${reports.slice(0, 3).map(r => `
                    <span style="display:inline-block;margin:2px 4px 2px 0;font-size:11px;padding:3px 8px;border-radius:6px;background:${r.acknowledgedByParent ? '#ecfdf5' : '#fffbeb'};color:${r.acknowledgedByParent ? '#065f46' : '#92400e'};border:1px solid ${r.acknowledgedByParent ? '#a7f3d0' : '#fde68a'};">
                      ${r.acknowledgedByParent ? '✍️' : '⏳'} ${escapeHtml(r.studentName)}
                    </span>
                  `).join('') || `<span style="font-size:11px;color:var(--text-muted);">No reports sent yet.</span>`}
                </div>
              </div>
            </div>
          ` : activeTeacherTab === 'students' ? `
            <div style="display:flex;flex-direction:column;gap:12px;">
              <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
                <div style="display:flex;align-items:center;gap:8px;">
                  <span style="font-size:15px;font-weight:900;color:var(--text-main);">🎓 Enrolled Students</span>
                  <span style="font-size:11.5px;font-weight:800;background:#eef2ff;color:#4f46e5;padding:2px 9px;border-radius:99px;">${activeStudents.length}</span>
                </div>
                <input type="text" value="${escapeHtml(teacherStudentSearch)}" oninput="filterTeacherStudentsList(this.value)" placeholder="🔍 Search student or parent..." style="height:36px;box-sizing:border-box;padding:0 12px;border:1px solid var(--border-color);border-radius:10px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);flex:1;min-width:190px;max-width:280px;">
              </div>
              <div id="teacher-students-empty" style="display:${filteredStudents.length === 0 ? 'block' : 'none'};font-size:13px;color:var(--text-muted);padding:20px;text-align:center;border:1px dashed var(--border-color);border-radius:12px;">No enrolled students found.</div>
              <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,310px),1fr));gap:12px;">
                ${activeStudents.map(s => {
                  const stStat = studentStats.find(x => x.studentId === s.studentId) || { total: 0, doneCount: 0, pts: 0 };
                  const stPct = stStat.total > 0 ? Math.round((stStat.doneCount / stStat.total) * 100) : 0;
                  const meta = getEnrollmentDisplayMeta(s);
                  const q = teacherStudentSearch.trim().toLowerCase();
                  const searchStr = `${s.studentName || ''} ${s.parentName || ''} ${meta.familyName || ''}`;
                  const isVisible = !q || searchStr.toLowerCase().includes(q);
                  return `
                    <div class="teacher-student-card" data-search="${escapeHtml(searchStr)}" style="border:1px solid var(--border-color);background:var(--bg-surface);border-radius:14px;overflow:hidden;display:${isVisible ? 'flex' : 'none'};flex-direction:column;box-shadow:0 2px 8px rgba(15,23,42,0.04);">
                      <div style="padding:12px 14px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
                        <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
                          <div style="width:40px;height:40px;border-radius:12px;background:linear-gradient(135deg,#eef2ff,#e0e7ff);border:1px solid #c7d2fe;display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0;">${meta.avatar}</div>
                          <div style="min-width:0;flex:1;">
                            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                              <span style="font-size:14.5px;font-weight:800;color:var(--text-main);line-height:1.2;">${escapeHtml(s.studentName)}</span>
                              ${meta.gradeLabel ? `<span style="font-size:10px;font-weight:800;background:#eef2ff;color:#4f46e5;padding:2px 7px;border-radius:99px;white-space:nowrap;">${escapeHtml(meta.gradeLabel)}</span>` : ''}
                            </div>
                            <div style="font-size:11.5px;color:var(--text-muted);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                              ${meta.familyName ? `🏡 ${escapeHtml(meta.familyName)} • ` : ''}${escapeHtml(meta.parentName)}
                            </div>
                          </div>
                        </div>
                        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex-shrink:0;">
                          <span style="font-size:11px;font-weight:800;background:#ecfdf5;color:#059669;border:1px solid #a7f3d0;padding:2px 8px;border-radius:99px;white-space:nowrap;">✓ ${stStat.doneCount}/${stStat.total} (${stPct}%)</span>
                          <span style="font-size:11px;font-weight:800;background:#fffbeb;color:#d97706;border:1px solid #fde68a;padding:2px 8px;border-radius:99px;white-space:nowrap;">⭐ ${stStat.pts} pts</span>
                        </div>
                      </div>
                      <div style="height:3px;background:#e2e8f0;width:100%;">
                        <div style="height:100%;width:${stPct}%;background:linear-gradient(90deg,#10b981,#4f46e5);transition:width 0.3s ease;"></div>
                      </div>
                      <div style="display:flex;align-items:center;gap:6px;padding:8px 12px;background:var(--bg-surface-alt);border-top:1px solid var(--border-color);">
                        <button type="button" onclick="openAssignClassroomTaskModal('${escapeHtml(s.studentId)}')" class="btn btn-secondary" style="flex:1;height:34px;padding:0 10px;font-size:12px;font-weight:700;background:#eef2ff;color:#4f46e5;border:1px solid #c7d2fe;display:inline-flex;align-items:center;justify-content:center;gap:4px;">➕ Task</button>
                        <button type="button" onclick="openSendProgressReportModal('${escapeHtml(s.studentId)}')" class="btn btn-secondary" style="flex:1;height:34px;padding:0 10px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;gap:4px;">📄 Report</button>
                        <button type="button" onclick="openJoinRequestDetailsModal('${escapeHtml(s.id)}')" class="btn btn-secondary" style="width:34px;height:34px;padding:0;font-size:13px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;" title="Student Details">ℹ️</button>
                        <button type="button" onclick="handleTeacherRemoveEnrollment('${escapeHtml(s.id)}','${escapeHtml(s.studentName)}')" class="btn btn-secondary" style="width:34px;height:34px;padding:0;font-size:13px;color:#e11d48;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;" title="Remove Student">🚪</button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          ` : activeTeacherTab === 'tasks' ? (() => {
            const scopedTasks = teacherTaskWeekScope === 'due_today'
              ? weeklyTaskData.dueTodayTasks
              : teacherTaskWeekScope === 'overdue'
                ? weeklyTaskData.overdueTasks
                : teacherTaskWeekScope === 'completed_week'
                  ? weeklyTaskData.completedThisWeekTasks
                  : teacherTaskWeekScope === 'all_history'
                    ? clsTasks
                    : weeklyTaskData.activeTasks;

            const groupedAssignments = getGroupedClassroomAssignments(scopedTasks, clsTasks);
            const studentFilteredTasks = scopedTasks.filter(t => {
              if (teacherTaskStudentFilter && t.childId !== teacherTaskStudentFilter) return false;
              if (teacherTaskStatusFilter === 'completed' && t.status !== 'completed') return false;
              if (teacherTaskStatusFilter === 'submitted' && t.status !== 'submitted') return false;
              if (teacherTaskStatusFilter === 'pending' && (t.status === 'completed' || t.status === 'submitted')) return false;
              return true;
            });
            const selStudentTasks = teacherTaskStudentFilter ? scopedTasks.filter(t => t.childId === teacherTaskStudentFilter) : scopedTasks;
            const selStudentCompletedWeek = teacherTaskStudentFilter
              ? weeklyTaskData.completedThisWeekTasks.filter(t => t.childId === teacherTaskStudentFilter)
              : weeklyTaskData.completedThisWeekTasks;
            const stDone = teacherTaskWeekScope === 'active_week'
              ? selStudentCompletedWeek.length
              : selStudentTasks.filter(t => t.status === 'completed').length;
            const stRev = selStudentTasks.filter(t => t.status === 'submitted').length;
            const stPend = selStudentTasks.filter(t => t.status !== 'completed' && t.status !== 'submitted').length;

            return `
            <div style="display:flex;flex-direction:column;gap:12px;">
              <!-- Row 1: View Toggle + Single Week/Due Dropdown -->
              <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
                <div style="display:inline-flex;background:var(--bg-surface-alt);padding:3px;border-radius:10px;border:1px solid var(--border-color);gap:4px;">
                  <button type="button" onclick="teacherTaskViewMode='grouped';renderApp();" class="btn ${teacherTaskViewMode === 'grouped' ? 'btn-primary' : 'btn-secondary'}" style="height:32px;padding:0 12px;font-size:12px;font-weight:700;">
                    📚 By Assignment (${groupedAssignments.length})
                  </button>
                  <button type="button" onclick="teacherTaskViewMode='student';renderApp();" class="btn ${teacherTaskViewMode === 'student' ? 'btn-primary' : 'btn-secondary'}" style="height:32px;padding:0 12px;font-size:12px;font-weight:700;">
                    🎓 By Student
                  </button>
                </div>
                <select onchange="teacherTaskWeekScope=this.value;if(this.value==='completed_week'&&(teacherTaskStatusFilter==='submitted'||teacherTaskStatusFilter==='pending')){teacherTaskStatusFilter='all';}else if((this.value==='active_week'||this.value==='due_today'||this.value==='overdue')&&teacherTaskStatusFilter==='completed'){teacherTaskStatusFilter='all';}renderApp();" title="Filter by Week or Due Date" style="height:36px;min-height:36px;box-sizing:border-box;padding:6px 12px;line-height:1.35;border:1px solid var(--border-color);border-radius:10px;font-size:12px;font-weight:700;font-family:inherit;background:var(--bg-surface);color:var(--text-main);">
                  <option value="active_week" ${teacherTaskWeekScope === 'active_week' ? 'selected' : ''}>📅 Active Week (${weeklyTaskData.activeTasks.length})</option>
                  <option value="due_today" ${teacherTaskWeekScope === 'due_today' ? 'selected' : ''}>🟡 Due Today (${weeklyTaskData.dueTodayTasks.length})</option>
                  <option value="overdue" ${teacherTaskWeekScope === 'overdue' ? 'selected' : ''}>🔴 Overdue (${weeklyTaskData.overdueTasks.length})</option>
                  <option value="completed_week" ${teacherTaskWeekScope === 'completed_week' ? 'selected' : ''}>✅ Done This Week (${weeklyTaskData.completedThisWeekTasks.length})</option>
                  <option value="all_history" ${teacherTaskWeekScope === 'all_history' ? 'selected' : ''}>🗂️ All History (${clsTasks.length})</option>
                </select>
              </div>

              ${teacherTaskViewMode === 'grouped' ? `
                ${groupedAssignments.length === 0 ? `<div style="font-size:13px;color:var(--text-muted);padding:18px;text-align:center;border:1px dashed var(--border-color);border-radius:12px;">No tasks found in this view.</div>` : groupedAssignments.map(g => {
                  const t = g.sample;
                  const firstSt = store.getUserById(t.childId);
                  const scopeLabel = g.total === 1
                    ? `👤 ${escapeHtml(firstSt ? firstSt.name : '1 Student')} only`
                    : (t.targetScope === 'all' ? `👥 Whole Class (${g.total})` : `🎯 ${g.total} Students`);
                  const dueBadge = getClassroomDueBadgeHtml({ ...t, status: g.completed === g.total ? 'completed' : 'pending' });
                  return `
                    <div style="border:1px solid var(--border-color);border-radius:12px;padding:12px 14px;background:var(--bg-surface-alt);display:flex;flex-direction:column;gap:8px;">
                      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:8px;">
                        <div>
                          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                            <span style="font-size:14px;font-weight:800;color:var(--text-main);">${t.subjectIcon || '📝'} ${escapeHtml(t.title)}</span>
                            <span style="font-size:10.5px;font-weight:700;background:#eef2ff;color:#4f46e5;padding:2px 8px;border-radius:99px;">${scopeLabel}</span>
                            ${dueBadge}
                            <span style="font-size:11px;font-weight:700;color:#d97706;">⭐ +${t.points || 10} pts</span>
                          </div>
                          ${t.description ? `<div style="font-size:12px;color:var(--text-muted);margin-top:3px;">${escapeHtml(t.description)}</div>` : ''}
                          <div style="font-size:11.5px;color:var(--text-muted);margin-top:4px;">
                            ${escapeHtml(t.subjectName || '')} • ${escapeHtml(t.taskTypeName || t.category || 'Task')} • Due: ${escapeHtml(t.date || '')}
                          </div>
                          ${t.attachmentUrl ? `<a href="${escapeHtml(t.attachmentUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:11.5px;color:#4f46e5;font-weight:700;display:inline-block;margin-top:4px;">📎 Open Worksheet Link</a>` : ''}
                        </div>
                        <div style="display:flex;gap:6px;align-items:center;">
                          <button onclick="openTaskBatchStudentsModal('${escapeHtml(g.key)}')" class="btn btn-primary" style="font-size:11.5px;padding:6px 10px;">
                            👥 Track &amp; Review (${g.total})
                          </button>
                          <button onclick="handleDeleteTaskBatch('${escapeHtml(g.key)}')" class="btn btn-secondary" style="font-size:11.5px;padding:6px 8px;color:#dc2626;" title="Delete Unfinished Tasks">🗑️</button>
                        </div>
                      </div>
                      <div style="display:flex;flex-wrap:wrap;gap:8px;font-size:11.5px;font-weight:700;padding-top:6px;border-top:1px solid var(--border-color);">
                        <span style="color:#059669;">✅ ${g.completed} Done</span>
                        <span style="color:#6d28d9;">🔔 ${g.submitted} Review</span>
                        <span style="color:#b45309;">⏳ ${g.pending} Pending</span>
                      </div>
                    </div>
                  `;
                }).join('')}
              ` : `
                <!-- Row 2: Unified Student Selector + Interactive Status Count Pills -->
                <div style="display:flex;flex-direction:column;gap:8px;background:var(--bg-surface-alt);padding:10px 12px;border-radius:12px;border:1px solid var(--border-color);">
                  <div style="position:relative;width:100%;">
                    <button type="button" onclick="toggleTeacherStudentDropdown()" style="width:100%;height:36px;padding:0 12px;border:1px solid var(--border-color);border-radius:9px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);display:flex;align-items:center;justify-content:space-between;cursor:pointer;font-weight:700;">
                      <span>${teacherTaskStudentFilter ? `🎓 ${escapeHtml((activeStudents.find(s => s.studentId === teacherTaskStudentFilter) || {}).studentName || 'Student')}` : `👥 All Enrolled Students (${activeStudents.length})`}</span>
                      <span style="font-size:11px;color:var(--text-muted);">▾</span>
                    </button>
                    <div id="teacher-student-dropdown-menu" style="display:none;position:absolute;top:40px;left:0;right:0;z-index:50;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:10px;box-shadow:0 12px 28px rgba(15,23,42,0.16);padding:6px;flex-direction:column;gap:4px;">
                      <input id="teacher-student-dropdown-search" type="text" oninput="filterTeacherStudentDropdown(this.value)" placeholder="🔍 Search student name..." style="width:100%;height:34px;padding:0 9px;border:1px solid var(--border-color);border-radius:7px;font-size:12px;font-family:inherit;background:var(--bg-surface-alt);box-sizing:border-box;">
                      <div style="max-height:170px;overflow-y:auto;display:flex;flex-direction:column;gap:2px;">
                        <button type="button" class="teacher-student-dd-item" data-label="all enrolled students" onclick="selectTeacherStudentFromDropdown('')" style="width:100%;text-align:left;padding:7px 9px;border:none;border-radius:7px;font-size:12px;font-family:inherit;cursor:pointer;display:flex;justify-content:space-between;align-items:center;background:${!teacherTaskStudentFilter ? '#eef2ff' : 'transparent'};color:${!teacherTaskStudentFilter ? '#4f46e5' : 'var(--text-main)'};font-weight:${!teacherTaskStudentFilter ? '800' : '600'};">
                          <span>👥 All Enrolled Students (${activeStudents.length})</span>
                          ${!teacherTaskStudentFilter ? '<span>✓</span>' : ''}
                        </button>
                        ${activeStudents.map(s => {
                          const isSel = teacherTaskStudentFilter === s.studentId;
                          return `
                            <button type="button" class="teacher-student-dd-item" data-label="${escapeHtml(s.studentName)} ${escapeHtml(s.parentName)}" onclick="selectTeacherStudentFromDropdown('${escapeHtml(s.studentId)}')" style="width:100%;text-align:left;padding:7px 9px;border:none;border-radius:7px;font-size:12px;font-family:inherit;cursor:pointer;display:flex;justify-content:space-between;align-items:center;background:${isSel ? '#eef2ff' : 'transparent'};color:${isSel ? '#4f46e5' : 'var(--text-main)'};font-weight:${isSel ? '800' : '600'};">
                              <span>🎓 ${escapeHtml(s.studentName)} <span style="font-size:10.5px;color:var(--text-muted);font-weight:500;">(${escapeHtml(s.parentName)})</span></span>
                              ${isSel ? '<span>✓</span>' : ''}
                            </button>
                          `;
                        }).join('')}
                      </div>
                    </div>
                  </div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                    ${[
                      { id: 'all', label: `All (${selStudentTasks.length})` },
                      { id: 'submitted', label: `🔔 Review (${stRev})` },
                      { id: 'pending', label: `⏳ Pending (${stPend})` },
                      { id: 'completed', label: `✅ Done (${stDone})` }
                    ].map(f => `
                      <button type="button" onclick="if('${f.id}'==='completed'&&teacherTaskWeekScope==='active_week'){teacherTaskWeekScope='completed_week';}else if(('${f.id}'==='submitted'||'${f.id}'==='pending')&&teacherTaskWeekScope==='completed_week'){teacherTaskWeekScope='active_week';}teacherTaskStatusFilter='${f.id}';renderApp();" class="btn ${teacherTaskStatusFilter === f.id ? 'btn-primary' : 'btn-secondary'}" style="height:32px;padding:0 11px;font-size:11.5px;font-weight:700;border-radius:99px;">${f.label}</button>
                    `).join('')}
                  </div>
                </div>

                ${studentFilteredTasks.length === 0 ? `<div style="font-size:13px;color:var(--text-muted);padding:16px;">No matching tasks found for this filter.</div>` : studentFilteredTasks.map(t => {
                  const st = store.getUserById(t.childId);
                  return `
                    <div style="border:1px solid var(--border-color);border-radius:12px;padding:10px 12px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
                      <div>
                        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:13.5px;font-weight:800;">
                          <span>${t.subjectIcon || '📝'} ${escapeHtml(t.title)}</span>
                          ${getClassroomDueBadgeHtml(t)}
                          <span style="font-size:11px;color:#d97706;">(⭐ +${t.points || 10} pts)</span>
                        </div>
                        ${t.description ? `<div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">${escapeHtml(t.description)}</div>` : ''}
                        <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">
                          Student: <strong>${escapeHtml(st ? st.name : 'Student')}</strong> • Due: ${escapeHtml(t.date || '')} • Status: <strong>${escapeHtml(t.status)}</strong>
                        </div>
                      </div>
                      <div style="display:flex;gap:6px;align-items:center;">
                        ${t.status === 'submitted' ? `
                          <button onclick="handleTeacherApproveTask('${escapeHtml(t.id)}')" class="btn btn-primary" style="font-size:11.5px;padding:5px 10px;">✓ Approve</button>
                          <button onclick="handleTeacherRevisionTask('${escapeHtml(t.id)}')" class="btn btn-secondary" style="font-size:11.5px;padding:5px 8px;">↩️</button>
                        ` : ''}
                        ${t.status !== 'completed' ? `<button onclick="handleDeleteSingleClassroomTask('${escapeHtml(t.id)}','${escapeHtml(t.title)}')" class="btn btn-secondary" style="font-size:11.5px;padding:5px 8px;color:#dc2626;" title="Delete Task">🗑️</button>` : ''}
                      </div>
                    </div>
                  `;
                }).join('')}
              `}
            </div>
            `;
          })() : activeTeacherTab === 'notices' ? `
            ${renderTeacherNoticesTab(notices)}
          ` : activeTeacherTab === 'analytics' ? `
            ${renderClassroomReportsCenter(activeCls, activeStudents, clsTasks, reports)}
          ` : `
            <div style="display:flex;flex-direction:column;gap:12px;">
              <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
                <div style="display:flex;flex-wrap:wrap;gap:8px;">
                  <button onclick="openSendProgressReportModal()" class="btn btn-primary" style="font-size:12px;">📄 Publish Progress Report to Parent</button>
                  <button onclick="exportClassroomCsv()" class="btn btn-secondary" style="font-size:12px;">⬇️ Export CSV Report</button>
                </div>
              </div>

              ${reports.length > 0 ? `
                <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;background:var(--bg-surface-alt);padding:9px 12px;border-radius:12px;border:1px solid var(--border-color);">
                  <input type="text" value="${escapeHtml(teacherParentCardSearch)}" oninput="filterTeacherParentCardsList(this.value)" placeholder="🔍 Search student, period, or remarks..." style="flex:1;min-width:190px;height:36px;box-sizing:border-box;padding:0 12px;border:1px solid var(--border-color);border-radius:9px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);">
                  <div style="display:flex;gap:5px;flex-wrap:wrap;">
                    ${[
                      { id: 'all', label: `All (${reports.length})` },
                      { id: 'awaiting', label: `⏳ Awaiting (${reports.filter(r => !r.acknowledgedByParent).length})` },
                      { id: 'signed', label: `✍️ Signed (${reports.filter(r => r.acknowledgedByParent).length})` }
                    ].map(f => `
                      <button type="button" onclick="teacherParentCardStatusFilter='${f.id}';renderApp();" class="btn ${teacherParentCardStatusFilter === f.id ? 'btn-primary' : 'btn-secondary'}" style="height:32px;padding:0 10px;font-size:11.5px;font-weight:700;border-radius:99px;">${f.label}</button>
                    `).join('')}
                  </div>
                </div>
              ` : ''}

              ${reports.length === 0 ? `<div style="font-size:13px;color:var(--text-muted);">No progress reports published yet.</div>` : (() => {
                const q = teacherParentCardSearch.trim().toLowerCase();
                let anyVisible = false;
                const cardsHtml = reports.map(r => {
                  const statusKey = r.acknowledgedByParent ? 'signed' : 'awaiting';
                  const searchStr = `${r.studentName || ''} ${r.periodLabel || ''} ${r.remarks || ''}`;
                  const matchesStatus = teacherParentCardStatusFilter === 'all' || statusKey === teacherParentCardStatusFilter;
                  const matchesSearch = !q || searchStr.toLowerCase().includes(q);
                  const isVisible = matchesStatus && matchesSearch;
                  if (isVisible) anyVisible = true;
                  return `
                    <div class="teacher-parent-card-item" data-status="${statusKey}" data-search="${escapeHtml(searchStr)}" style="border:1px solid var(--border-color);border-radius:12px;padding:12px 14px;display:${isVisible ? 'flex' : 'none'};flex-direction:column;gap:8px;background:var(--bg-surface);">
                      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
                        <div style="font-size:14px;font-weight:800;color:var(--text-main);">${escapeHtml(r.studentName)} — ${escapeHtml(r.periodLabel)}</div>
                        <span style="font-size:11px;font-weight:800;padding:3px 9px;border-radius:99px;background:${r.acknowledgedByParent ? '#ecfdf5' : '#fffbeb'};color:${r.acknowledgedByParent ? '#059669' : '#b45309'};border:1px solid ${r.acknowledgedByParent ? '#a7f3d0' : '#fde68a'};">
                          ${r.acknowledgedByParent ? '✍️ Signed by Parent' : '⏳ Awaiting Parent Sign-off'}
                        </span>
                      </div>
                      <div style="font-size:12.5px;color:var(--text-muted);line-height:1.45;">"${escapeHtml(r.remarks)}"</div>
                      ${!r.acknowledgedByParent ? `
                        <div style="display:flex;justify-content:flex-end;gap:6px;padding-top:8px;border-top:1px solid var(--border-color);">
                          <button type="button" onclick="openSendProgressReportModal(null, '${escapeHtml(r.id)}')" class="btn btn-secondary" style="height:32px;padding:0 11px;font-size:11.5px;font-weight:700;display:inline-flex;align-items:center;gap:4px;">✏️ Edit</button>
                          <button type="button" onclick="handleDeleteProgressReport('${escapeHtml(r.id)}', '${escapeHtml(r.studentName)}')" class="btn btn-secondary" style="height:32px;padding:0 11px;font-size:11.5px;font-weight:700;color:#dc2626;display:inline-flex;align-items:center;gap:4px;">🗑️ Delete</button>
                        </div>
                      ` : ''}
                    </div>
                  `;
                }).join('');
                return `<div id="teacher-parent-cards-empty" style="display:${anyVisible ? 'none' : 'block'};font-size:13px;color:var(--text-muted);padding:18px;text-align:center;border:1px dashed var(--border-color);border-radius:12px;">No matching progress cards found.</div>${cardsHtml}`;
              })()}
            </div>
          `}
            </div>
          `}
        </main>
      </div>
    </div>
  `;
}
