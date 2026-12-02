/**
 * Kids Study Tracker - Teacher Hub Modals & Task/Report Dialogs
 * Extracted from teacher-dashboard.js for modularity
 */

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
