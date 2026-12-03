/**
 * Kids Study Tracker - Shared Classroom Helpers & Student Join Gateway
 * Shared across Teacher, Parent, and Child dashboards
 */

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
    const likesCount = group.tasks.filter(t => t.likedByChild).length;
    const commentsCount = group.tasks.reduce((sum, t) => sum + (Array.isArray(t.comments) ? t.comments.length : 0), 0);
    return { ...group, completed, submitted, pending, likesCount, commentsCount, total: group.tasks.length };
  });
}

function filterDomItemsByQuery(selector, query, { dataAttr = 'label', emptyId = '', extraMatch = null } = {}) {
  const q = (query || '').trim().toLowerCase();
  let visibleCount = 0;
  document.querySelectorAll(selector).forEach(el => {
    const haystack = ((el.dataset && el.dataset[dataAttr]) || '').toLowerCase();
    const show = (!q || haystack.includes(q)) && (!extraMatch || extraMatch(el));
    el.style.display = show ? 'flex' : 'none';
    if (show) visibleCount++;
  });
  if (emptyId) {
    const emptyEl = document.getElementById(emptyId);
    if (emptyEl) emptyEl.style.display = visibleCount === 0 ? 'block' : 'none';
  }
  return visibleCount;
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

  if (enr && enr.quotaError) {
    showClassroomDialog({
      icon: '🔒',
      iconBg: '#fffbeb',
      title: 'Classroom is Full',
      message: enr.quotaError,
      confirmText: 'OK',
      onConfirm: () => {}
    });
    return;
  }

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
