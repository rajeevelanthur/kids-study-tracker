/**
 * Kids Study Tracker - Teacher Hub Modals & Task/Report Dialogs
 * Function-oriented UI built with ui-kit.js
 */

function openTeacherFormModal({
  id,
  icon = '📝',
  iconBg = '#eef2ff',
  title = '',
  badge = '',
  subtitle = '',
  onsubmit = '',
  bodyHtml = '',
  footerHtml = '',
  maxWidth = '440px',
  zIndex = 9999,
  overflowVisible = false
}) {
  uiCloseModal(id);
  const overlay = document.createElement('div');
  overlay.id = id;
  overlay.className = 'modal-overlay';
  overlay.style.cssText = `position:fixed;inset:0;background:rgba(15,23,42,0.55);backdrop-filter:blur(3px);z-index:${zIndex};display:flex;align-items:center;justify-content:center;padding:10px;`;
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };

  const titleRow = uiTag('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0;' }, [
    uiTag('h3', { style: 'margin:0;font-size:14.5px;font-weight:800;color:var(--text-main);' }, escapeHtml(title)),
    badge ? uiTag('span', { style: 'font-size:10.5px;font-weight:700;color:#059669;background:#ecfdf5;padding:1px 7px;border-radius:99px;white-space:nowrap;' }, escapeHtml(badge)) : ''
  ]);

  const headerLeft = uiTag('div', { style: 'display:flex;align-items:center;gap:9px;min-width:0;' }, [
    uiTag('div', { style: `width:32px;height:32px;border-radius:8px;background:${iconBg};display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0;` }, icon),
    uiTag('div', { style: 'min-width:0;' }, [
      titleRow,
      subtitle ? uiTag('div', { style: 'font-size:11.5px;color:var(--text-muted);font-weight:600;' }, escapeHtml(subtitle)) : ''
    ])
  ]);

  const header = uiTag('div', { style: 'display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid var(--border-color);background:var(--bg-surface);border-radius:16px 16px 0 0;' }, [
    headerLeft,
    uiTag('button', {
      type: 'button',
      onclick: `uiCloseModal('${id}')`,
      style: 'width:28px;height:28px;border-radius:50%;border:1px solid var(--border-color);background:var(--bg-surface-alt);color:var(--text-muted);font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;'
    }, '✕')
  ]);

  const formContent = [
    uiTag('div', { style: 'padding:12px 16px;display:flex;flex-direction:column;gap:8px;' }, bodyHtml),
    uiTag('div', { style: 'display:flex;justify-content:flex-end;gap:8px;padding:10px 16px;background:var(--bg-surface-alt);border-top:1px solid var(--border-color);border-radius:0 0 16px 16px;' }, footerHtml)
  ];

  const cardStyle = `width:100%;max-width:${maxWidth};padding:0;border-radius:16px;background:var(--bg-surface);max-height:94vh;${overflowVisible ? 'overflow:visible;' : 'overflow-y:auto;'}box-shadow:0 24px 48px rgba(15,23,42,0.24);border:1px solid var(--border-color);font-family:inherit;`;
  overlay.innerHTML = uiTag('div', { className: 'card', style: cardStyle, onclick: 'event.stopPropagation()' }, [
    header,
    uiTag('form', { onsubmit, style: 'display:flex;flex-direction:column;font-family:inherit;margin:0;' }, formContent)
  ]);
  document.body.appendChild(overlay);
}

function uiTeacherFieldLabel(text, required = false, extraHtml = '') {
  return uiTag('label', { style: 'font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.3px;display:block;margin-bottom:3px;' }, [
    escapeHtml(text),
    required ? ' <span style="color:#dc2626;">*</span>' : '',
    extraHtml ? ` ${extraHtml}` : ''
  ]);
}

function openClassroomSwitcherSheet() {
  const currentUser = store.getCurrentUser();
  if (!currentUser) return;
  const classrooms = store.getTeacherClassrooms(currentUser.id);
  uiCloseModal('classroom-switcher-sheet-modal');

  const listItems = classrooms.map(c => {
    const isSelected = c.id === activeTeacherClassroomId;
    const stCount = store.getClassroomEnrollments(c.id, 'active').length;
    const pendingCount = store.getClassroomEnrollments(c.id, 'pending').length;
    const reviewCount = store.getTasksForClassroom(c.id).filter(t => t.status === 'submitted').length;
    const metaParts = [`👥 ${stCount} Student${stCount === 1 ? '' : 's'}`];
    if (pendingCount > 0) metaParts.push(`🚪 ${pendingCount} Join Request${pendingCount > 1 ? 's' : ''}`);
    if (reviewCount > 0) metaParts.push(`📥 ${reviewCount} Review${reviewCount > 1 ? 's' : ''}`);

    const left = uiTag('div', { className: 'bottom-sheet-student-left', style: 'min-width:0;flex:1;align-items:center;gap:12px;' }, [
      uiTag('div', { className: 'bottom-sheet-student-avatar', style: 'flex-shrink:0;' }, '🏫'),
      uiTag('div', { className: 'bottom-sheet-student-info', style: 'min-width:0;flex:1;display:flex;flex-direction:column;gap:4px;' }, [
        uiTag('div', { className: 'bottom-sheet-student-name-row', style: 'display:flex;flex-wrap:wrap;align-items:center;gap:6px;' }, [
          uiTag('span', { className: 'bottom-sheet-student-name', style: 'line-height:1.25;word-break:break-word;' }, escapeHtml(c.name)),
          uiTag('span', { className: 'bottom-sheet-grade-badge', style: 'white-space:nowrap;flex-shrink:0;' }, escapeHtml(c.code)),
          c.grade && c.grade !== 'general' ? uiTag('span', { className: 'bottom-sheet-board-badge', style: 'white-space:nowrap;flex-shrink:0;' }, `Class ${escapeHtml(c.grade)}`) : ''
        ]),
        uiTag('div', { className: 'bottom-sheet-student-meta', style: 'line-height:1.35;' }, escapeHtml(metaParts.join(' • ')))
      ])
    ]);

    const right = isSelected
      ? uiTag('span', { className: 'bottom-sheet-active-badge', style: 'white-space:nowrap;flex-shrink:0;' }, '✓ Active')
      : uiTag('span', { className: 'bottom-sheet-select-btn', style: 'white-space:nowrap;flex-shrink:0;' }, 'Select');

    return uiTag('div', {
      className: `bottom-sheet-student-item ${isSelected ? 'active-item' : ''}`,
      onclick: `switchClassroomFromSheet('${c.id}')`,
      role: 'button',
      tabindex: 0,
      style: 'align-items:center;gap:10px;padding:12px 14px;'
    }, [left, right]);
  });

  const wrapper = document.createElement('div');
  wrapper.innerHTML = uiTag('div', {
    className: 'modal-overlay sheet-overlay',
    id: 'classroom-switcher-sheet-modal',
    onclick: 'if(event.target===this)this.remove()'
  }, uiTag('div', { className: 'bottom-sheet-card', onclick: 'event.stopPropagation()' }, [
    uiTag('div', { className: 'bottom-sheet-drag-handle' }),
    uiTag('div', { className: 'bottom-sheet-header' }, [
      uiTag('div', { className: 'bottom-sheet-header-left' }, [
        uiTag('h3', { className: 'bottom-sheet-title' }, 'Switch Classroom'),
        uiTag('p', { className: 'bottom-sheet-subtitle' }, 'Select a classroom to manage students, tasks, and reports')
      ]),
      uiTag('button', { type: 'button', className: 'bottom-sheet-close', onclick: "uiCloseModal('classroom-switcher-sheet-modal')", title: 'Close' }, '✕')
    ]),
    uiTag('div', { className: 'bottom-sheet-students-list' }, listItems),
    uiTag('div', { className: 'bottom-sheet-footer' },
      uiTag('button', {
        type: 'button',
        className: 'btn-sheet-add-child',
        onclick: "uiCloseModal('classroom-switcher-sheet-modal'); openCreateClassroomModal();"
      }, [uiTag('span', {}, '➕'), ' ', uiTag('span', {}, 'Create New Classroom')])
    )
  ]));
  document.body.appendChild(wrapper.firstElementChild);
}

function updateCreateClassroomSubjects() {
  const sylEl = document.getElementById('cls-syllabus');
  const gradeEl = document.getElementById('cls-grade');
  const subjEl = document.getElementById('cls-subject');
  if (!sylEl || !gradeEl || !subjEl) return;
  const items = getClassroomSubjectItemsForSelection(sylEl.value, gradeEl.value);
  const prev = subjEl.value;
  subjEl.innerHTML = items.map(s => uiTag('option', { value: s.name }, `${s.icon} ${escapeHtml(s.name)}`)).join('');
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

  const inputStyle = 'width:100%;height:36px;padding:0 10px;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);box-sizing:border-box;';
  const selectStyle = 'width:100%;min-height:36px;padding:7px 10px;line-height:1.35;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);box-sizing:border-box;';

  const gradeOptions = [
    { value: 'general', label: 'General / All' },
    ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(g => ({
      value: String(g),
      label: `Class ${g}${g === 11 ? ' (+1)' : (g === 12 ? ' (+2)' : '')}`
    }))
  ];

  const bodyHtml = [
    uiTag('input', { type: 'hidden', id: 'cls-edit-id', value: editCls ? editCls.id : '' }),
    uiTag('div', {}, [
      uiTeacherFieldLabel('Classroom Name', true),
      uiTag('input', { id: 'cls-name', required: true, value: editCls ? editCls.name : '', placeholder: 'e.g. Class 8 Maths - Batch A', style: inputStyle })
    ]),
    uiTag('div', {}, [
      uiTeacherFieldLabel('Institution / School / Centre', true, defaultInstitution ? '<span style="color:#059669;text-transform:none;font-weight:600;">(Auto-filled)</span>' : ''),
      uiTag('input', { id: 'cls-inst', required: true, value: defaultInstitution, placeholder: 'e.g. Bright Minds Academy (or Teacher Name)', style: inputStyle })
    ]),
    uiTag('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:8px;' }, [
      uiTag('div', {}, [
        uiTeacherFieldLabel('Syllabus', true),
        uiSelect({ id: 'cls-syllabus', className: '', onchange: 'updateCreateClassroomSubjects()', style: selectStyle, value: selSyllabus, options: syllabusOpts })
      ]),
      uiTag('div', {}, [
        uiTeacherFieldLabel('Class / Standard', true),
        uiSelect({ id: 'cls-grade', className: '', onchange: 'updateCreateClassroomSubjects()', style: selectStyle, value: selGrade, options: gradeOptions })
      ])
    ]),
    uiTag('div', {}, [
      uiTeacherFieldLabel('Subject', true),
      uiSelect({
        id: 'cls-subject',
        className: '',
        style: selectStyle,
        value: selSubject,
        options: initialSubjectItems.map(s => ({ value: s.name, label: `${s.icon} ${s.name}` }))
      })
    ]),
    uiTag('div', {}, [
      uiTeacherFieldLabel('Description'),
      uiTag('textarea', {
        id: 'cls-desc',
        rows: 1,
        placeholder: 'Daily homework, problem sets, and test series...',
        style: 'width:100%;min-height:42px;padding:7px 10px;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);resize:vertical;box-sizing:border-box;line-height:1.35;'
      }, editCls && editCls.description ? escapeHtml(editCls.description) : '')
    ]),
    uiTag('div', {},
      uiTag('input', {
        id: 'cls-attach',
        type: 'url',
        value: editCls && editCls.attachmentUrl ? editCls.attachmentUrl : '',
        placeholder: '🔗 Optional Google Drive / Docs resource link...',
        style: 'width:100%;height:34px;padding:0 10px;border:1px dashed var(--border-color);border-radius:8px;font-size:12px;font-family:inherit;background:var(--bg-surface-alt);color:var(--text-main);box-sizing:border-box;'
      })
    )
  ].join('');

  const footerHtml = [
    uiButton({ label: 'Cancel', variant: 'secondary', onclick: "uiCloseModal('classroom-create-modal')", style: 'height:36px;padding:0 14px;font-size:12.5px;' }),
    uiButton({ label: editCls ? 'Save Changes' : 'Create Classroom', type: 'submit', variant: 'primary', style: 'height:36px;padding:0 16px;font-size:12.5px;font-weight:700;' })
  ].join('');

  openTeacherFormModal({
    id: 'classroom-create-modal',
    icon: editCls ? '✏️' : '🏫',
    iconBg: '#ecfdf5',
    title: editCls ? 'Edit Classroom' : 'Create Classroom',
    badge: editCls ? editCls.code : '',
    onsubmit: 'handleCreateClassroomSubmit(event)',
    bodyHtml,
    footerHtml
  });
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
    const updated = store.updateClassroom(editId, { name, description, institution, syllabus, grade, subject, attachmentUrl });
    if (updated && typeof CloudSync !== 'undefined') {
      await Promise.race([
        CloudSync.setDoc('classrooms', editId, updated),
        new Promise(resolve => setTimeout(resolve, 4000))
      ]);
    }
    if (typeof showToast === 'function') showToast(`✏️ Classroom "${name}" updated!`, 'success');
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

  uiCloseModal('classroom-create-modal');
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
  uiCloseModal('archived-classrooms-modal');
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
      uiCloseModal('archived-classrooms-modal');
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

  const bodyHtml = archived.length === 0
    ? uiEmptyState('No archived classrooms.')
    : archived.map(c => {
        const stCount = store.getClassroomEnrollments(c.id, 'active').length;
        const meta = `${c.syllabus || 'General'}${c.grade && c.grade !== 'general' ? ` • Class ${c.grade}` : ''}${c.subject ? ` • ${c.subject}` : ''} • ${stCount} Student(s)`;
        return uiTag('div', { style: 'border:1px solid var(--border-color);background:var(--bg-surface-alt);border-radius:12px;padding:12px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;' }, [
          uiTag('div', {}, [
            uiTag('div', { style: 'font-size:14px;font-weight:800;' }, `${escapeHtml(c.name)} <span style="font-size:11px;color:var(--text-muted);">(${escapeHtml(c.code)})</span>`),
            uiTag('div', { style: 'font-size:11.5px;color:var(--text-muted);margin-top:2px;' }, escapeHtml(meta))
          ]),
          uiTag('div', { style: 'display:flex;gap:6px;' }, [
            uiButton({ label: '♻️ Restore', variant: 'primary', onclick: `handleRestoreClassroom('${c.id}')`, style: 'font-size:11.5px;padding:6px 10px;' }),
            uiButton({ label: '🗑️ Delete', variant: 'secondary', onclick: `handleDeleteClassroom('${c.id}')`, style: 'font-size:11.5px;padding:6px 10px;color:#e11d48;' })
          ])
        ]);
      }).join('');

  uiOpenModal({
    id: 'archived-classrooms-modal',
    title: `📦 Archived Classrooms (${archived.length})`,
    bodyHtml,
    maxWidth: '540px',
    zIndex: 9999
  });
}

function handleClassroomTaskCategoryChange(selectElem) {
  if (!selectElem) return;
  const opt = selectElem.options[selectElem.selectedIndex];
  const ptsInput = document.getElementById('ctask-points');
  if (opt && opt.dataset && opt.dataset.pts && ptsInput) ptsInput.value = opt.dataset.pts;
}

function toggleClassroomAssignTarget(mode) {
  const box = document.getElementById('ctask-students-wrapper');
  if (box) box.style.display = mode === 'specific' ? 'flex' : 'none';
}

function filterAssignTaskStudents(query) {
  filterDomItemsByQuery('.ctask-student-row', query, { dataAttr: 'name' });
}

function updateSelectedTaskStudentsCount() {
  const countEl = document.getElementById('ctask-selected-count');
  if (!countEl) return;
  countEl.textContent = `${document.querySelectorAll('.ctask-student-cb:checked').length} selected`;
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

  const inputStyle = 'width:100%;height:36px;padding:0 10px;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);box-sizing:border-box;';
  const selectStyle = 'width:100%;min-height:36px;padding:7px 10px;line-height:1.35;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);box-sizing:border-box;';

  const subjectOpts = subjectItems.map(s =>
    uiTag('option', { value: s.name, 'data-icon': s.icon, selected: s.name === defaultSubject }, `${s.icon} ${escapeHtml(s.name)}`)
  );
  const categoryOpts = categories.map(c =>
    uiTag('option', { value: c.id, 'data-pts': c.defaultPoints || 10, selected: c.id === defaultCat.id }, `${c.icon || '🏷️'} ${escapeHtml(c.label)}`)
  );

  const targetSection = fixedStudent
    ? [
        uiTag('input', { type: 'hidden', id: 'ctask-fixed-student-id', value: fixedStudent.studentId }),
        uiTag('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:9px;background:#eef2ff;border:1px solid #c7d2fe;' }, [
          uiTag('div', { style: 'display:flex;align-items:center;gap:7px;' }, [
            uiTag('span', { style: 'font-size:15px;' }, fixedMeta.avatar),
            uiTag('div', { style: 'font-size:12px;font-weight:700;color:#3730a3;' }, [
              `Assigning to: <strong>${escapeHtml(fixedStudent.studentName)}</strong>`,
              fixedMeta.gradeLabel ? uiTag('span', { style: 'font-weight:600;color:#4f46e5;' }, ` • ${escapeHtml(fixedMeta.gradeLabel)}`) : ''
            ])
          ]),
          uiTag('span', { style: 'font-size:10.5px;font-weight:700;color:#4f46e5;background:#fff;padding:2px 7px;border-radius:99px;' }, '🎯 Individual')
        ])
      ].join('')
    : uiTag('div', {}, [
        uiTag('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:4px;background:var(--bg-surface-alt);padding:3px;border-radius:9px;border:1px solid var(--border-color);' }, [
          uiTag('label', { style: 'display:flex;align-items:center;justify-content:center;gap:5px;height:30px;border-radius:7px;font-size:12px;font-weight:700;cursor:pointer;text-align:center;' }, [
            uiTag('input', { type: 'radio', name: 'ctaskTargetMode', value: 'all', checked: true, onchange: "toggleClassroomAssignTarget('all')" }),
            uiTag('span', {}, `👥 All Students (${activeStudents.length})`)
          ]),
          uiTag('label', { style: 'display:flex;align-items:center;justify-content:center;gap:5px;height:30px;border-radius:7px;font-size:12px;font-weight:700;cursor:pointer;text-align:center;' }, [
            uiTag('input', { type: 'radio', name: 'ctaskTargetMode', value: 'specific', onchange: "toggleClassroomAssignTarget('specific')" }),
            uiTag('span', {}, '🎯 Specific')
          ])
        ]),
        uiTag('div', { id: 'ctask-students-wrapper', style: 'display:none;flex-direction:column;gap:5px;border:1px solid var(--border-color);border-radius:9px;padding:7px;margin-top:6px;background:var(--bg-surface-alt);' }, [
          uiTag('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:6px;' }, [
            uiTag('input', { type: 'text', oninput: 'filterAssignTaskStudents(this.value)', placeholder: '🔍 Search student...', style: 'flex:1;min-width:100px;height:28px;padding:0 8px;border:1px solid var(--border-color);border-radius:6px;font-size:11.5px;font-family:inherit;background:var(--bg-surface);' }),
            uiTag('div', { style: 'display:flex;align-items:center;gap:5px;font-size:11px;white-space:nowrap;' }, [
              uiTag('span', { id: 'ctask-selected-count', style: 'font-weight:700;color:var(--primary);' }, `${activeStudents.length} sel`),
              uiTag('button', { type: 'button', onclick: 'setAllAssignTaskStudents(true)', style: 'background:none;border:none;color:var(--primary);font-weight:700;cursor:pointer;padding:2px;' }, 'All'),
              uiTag('button', { type: 'button', onclick: 'setAllAssignTaskStudents(false)', style: 'background:none;border:none;color:var(--text-muted);font-weight:700;cursor:pointer;padding:2px;' }, 'Clear')
            ])
          ]),
          uiTag('div', { style: 'max-height:105px;overflow-y:auto;display:flex;flex-direction:column;gap:3px;' },
            activeStudents.map(s =>
              uiTag('label', {
                className: 'ctask-student-row',
                'data-name': `${s.studentName} ${s.parentName}`,
                style: 'display:flex;align-items:center;gap:7px;font-size:12px;cursor:pointer;padding:4px 7px;border-radius:6px;background:var(--bg-surface);border:1px solid var(--border-color);'
              }, [
                uiTag('input', { type: 'checkbox', className: 'ctask-student-cb', value: s.studentId, checked: true, onchange: 'updateSelectedTaskStudentsCount()' }),
                uiTag('span', {}, `${escapeHtml(s.studentName)} <span style="font-size:10.5px;color:var(--text-muted);">(${escapeHtml(s.parentName)})</span>`)
              ])
            )
          )
        ])
      ]);

  const bodyHtml = [
    uiTag('div', {}, [uiTeacherFieldLabel('Subject', true), uiTag('select', { id: 'ctask-subject', required: true, style: selectStyle }, subjectOpts)]),
    uiTag('div', {}, [uiTeacherFieldLabel('Task Category', true), uiTag('select', { id: 'ctask-category', required: true, onchange: 'handleClassroomTaskCategoryChange(this)', style: selectStyle }, categoryOpts)]),
    uiTag('div', {}, [uiTeacherFieldLabel('Task Priority'), typeof uiTaskPrioritySelect === 'function' ? uiTaskPrioritySelect({ id: 'ctask-priority', name: 'priority', value: 'medium', style: selectStyle }) : '']),
    uiTag('div', {}, [uiTeacherFieldLabel('Task Title', true), uiTag('input', { id: 'ctask-title', required: true, placeholder: 'e.g. Chapter 4 Reading & Summary', style: inputStyle })]),
    uiTag('div', {}, [
      uiTeacherFieldLabel('Description / Instructions'),
      uiTag('textarea', {
        id: 'ctask-desc',
        rows: 1,
        placeholder: 'Clear instructions or page numbers...',
        style: 'width:100%;min-height:42px;padding:7px 10px;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);resize:vertical;box-sizing:border-box;line-height:1.35;'
      })
    ]),
    uiTag('div', { style: 'display:grid;grid-template-columns:1fr 88px;gap:8px;' }, [
      uiTag('div', {}, [uiTeacherFieldLabel('Due Date'), uiTag('input', { id: 'ctask-date', type: 'date', value: TODAY_STR, style: 'width:100%;height:36px;padding:0 9px;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);box-sizing:border-box;' })]),
      uiTag('div', {}, [uiTeacherFieldLabel('Points'), uiTag('input', { id: 'ctask-points', type: 'number', min: 1, max: 100, value: defaultPts, style: 'width:100%;height:36px;padding:0 8px;border:1px solid var(--border-color);border-radius:8px;font-size:13px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);box-sizing:border-box;text-align:center;font-weight:800;' })])
    ]),
    uiTag('div', {}, uiTag('input', {
      id: 'ctask-attach',
      type: 'url',
      placeholder: '🔗 Optional Google Drive / YouTube worksheet link...',
      style: 'width:100%;height:34px;padding:0 10px;border:1px dashed var(--border-color);border-radius:8px;font-size:12px;font-family:inherit;background:var(--bg-surface-alt);color:var(--text-main);box-sizing:border-box;'
    })),
    targetSection
  ].join('');

  const footerHtml = [
    uiButton({ label: 'Cancel', variant: 'secondary', onclick: "uiCloseModal('classroom-task-modal')", style: 'height:36px;padding:0 14px;font-size:12.5px;' }),
    uiButton({ label: fixedStudent ? `Assign to ${fixedStudent.studentName}` : 'Assign Task', type: 'submit', variant: 'primary', style: 'height:36px;padding:0 16px;font-size:12.5px;font-weight:700;' })
  ].join('');

  openTeacherFormModal({
    id: 'classroom-task-modal',
    icon: '📝',
    iconBg: '#eef2ff',
    title: 'Assign Task',
    badge: cls.name,
    onsubmit: 'handleAssignClassroomTaskSubmit(event)',
    bodyHtml,
    footerHtml
  });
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
  const priority = document.getElementById('ctask-priority') ? document.getElementById('ctask-priority').value : 'medium';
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
      priority,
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

  if (typeof showToast === 'function') showToast(`📝 Task "${title}" assigned to ${selectedIds.length} student(s)!`, 'success');
  uiCloseModal('classroom-task-modal');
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

  const summaryBox = uiTag('div', { style: 'background:var(--bg-surface-alt);border:1px solid var(--border-color);border-radius:10px;padding:10px 12px;' }, [
    uiTag('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;' }, [
      uiTag('span', { style: 'font-size:11.5px;font-weight:700;color:var(--primary);' }, `${task.subjectIcon || '📚'} ${escapeHtml(task.subjectName || 'Classroom')}`),
      uiTag('span', { className: 'task-points-pill', style: 'font-size:11.5px;font-weight:800;' }, `+${task.points || 10} Points`)
    ]),
    uiTag('div', { style: 'font-size:13.5px;font-weight:800;color:var(--text-main);' }, escapeHtml(task.title))
  ]);

  const stickerSection = uiTag('div', {}, [
    uiTag('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;' }, [
      uiTag('span', { style: 'font-size:12px;font-weight:700;color:var(--text-main);' }, '1. Choose a Reward Sticker 🎨'),
      uiTag('span', { id: 'teacher-sticker-badge', style: 'font-size:11px;font-weight:700;color:#047857;background:#ecfdf5;border:1px solid #a7f3d0;padding:2px 8px;border-radius:99px;' }, `${stickers[0].icon} ${escapeHtml(stickers[0].label)}`)
    ]),
    uiTag('input', { type: 'hidden', id: 'teacher-approve-sticker', value: stickers[0].icon }),
    uiTag('input', { type: 'hidden', id: 'teacher-approve-sticker-text', value: stickers[0].label }),
    uiTag('div', { style: 'display:grid;grid-template-columns:repeat(3,1fr);gap:6px;' },
      stickers.map((s, idx) =>
        uiTag('div', {
          className: 'teacher-sticker-opt',
          id: `t-sticker-opt-${idx}`,
          onclick: `selectTeacherApprovalSticker('${s.icon}', '${s.label}', ${idx})`,
          style: `cursor:pointer;border:2px solid ${idx === 0 ? 'var(--primary)' : 'var(--border-color)'};background:${idx === 0 ? 'rgba(79,70,229,0.08)' : 'var(--bg-surface)'};border-radius:9px;padding:7px 4px;text-align:center;transition:all 0.15s;`
        }, [
          uiTag('div', { style: 'font-size:22px;line-height:1;margin-bottom:3px;' }, s.icon),
          uiTag('div', { style: 'font-size:10.5px;font-weight:700;color:var(--text-main);line-height:1.15;' }, escapeHtml(s.label))
        ])
      )
    )
  ]);

  const remarksSection = uiTag('div', {}, [
    uiTag('label', { style: 'font-size:12px;font-weight:700;color:var(--text-main);display:block;margin-bottom:4px;' }, `2. Teacher Remarks for ${escapeHtml(child.name)} 💬`),
    uiTag('input', {
      type: 'text',
      id: 'teacher-approve-remark-input',
      value: 'Excellent work! Well done! ⭐',
      placeholder: 'e.g. Great effort! Neat work!',
      maxlength: 150,
      style: 'width:100%;height:36px;padding:0 10px;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);box-sizing:border-box;'
    }),
    uiTag('div', { style: 'display:flex;flex-wrap:wrap;gap:5px;margin-top:7px;' },
      quickChips.map(tmpl =>
        uiTag('button', {
          type: 'button',
          onclick: `document.getElementById('teacher-approve-remark-input').value='${tmpl}'`,
          style: 'background:var(--bg-surface-alt);border:1px solid var(--border-color);border-radius:99px;padding:3px 9px;font-size:11px;color:var(--text-muted);cursor:pointer;font-family:inherit;'
        }, `+ ${escapeHtml(tmpl)}`)
      )
    )
  ]);

  const footerHtml = [
    uiButton({ label: 'Cancel', variant: 'secondary', onclick: "uiCloseModal('teacher-approve-modal')", style: 'height:36px;padding:0 14px;font-size:12.5px;' }),
    uiButton({ label: `✓ Approve & Award +${task.points || 10} Pts`, type: 'submit', variant: 'primary', style: 'height:36px;padding:0 16px;font-size:12.5px;font-weight:700;' })
  ].join('');

  openTeacherFormModal({
    id: 'teacher-approve-modal',
    icon: '⭐',
    iconBg: '#fffbeb',
    title: 'Approve Task & Send Sticker',
    subtitle: `For ${child.name}`,
    onsubmit: `handleSaveTeacherTaskApproval(event, '${task.id}')`,
    maxWidth: '480px',
    zIndex: 10050,
    bodyHtml: [summaryBox, stickerSection, remarksSection].join(''),
    footerHtml
  });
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

  uiCloseModal('teacher-approve-modal');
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
      store.updateTask(taskId, { status: 'pending', revisionRequested: true, teacherRemarks: remarks });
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
  filterDomItemsByQuery('.rep-student-dd-item', query, { dataAttr: 'label' });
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
  const existingReport = editReportId ? store.getAllProgressReports().find(r => r.id === editReportId) : null;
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

  const studentSelector = existingReport
    ? uiTag('div', { style: 'height:38px;padding:0 12px;border:1px solid var(--border-color);border-radius:10px;background:var(--bg-surface-alt);display:flex;align-items:center;font-size:13px;font-weight:700;color:var(--text-main);' }, escapeHtml(selectedLabel))
    : uiTag('div', { style: 'position:relative;' }, [
        uiTag('button', {
          type: 'button',
          id: 'rep-student-dd-btn',
          onclick: 'toggleReportStudentDropdown()',
          style: 'width:100%;height:38px;padding:0 12px;border:1px solid var(--border-color);border-radius:10px;font-size:13px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);display:flex;align-items:center;justify-content:space-between;cursor:pointer;font-weight:700;box-sizing:border-box;'
        }, [
          uiTag('span', { id: 'rep-student-dd-label', style: 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' }, escapeHtml(selectedLabel)),
          uiTag('span', { style: 'font-size:11px;color:var(--text-muted);flex-shrink:0;margin-left:8px;' }, '▾')
        ]),
        uiTag('div', { id: 'rep-student-dd-menu', style: 'display:none;position:absolute;top:42px;left:0;right:0;z-index:60;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:12px;box-shadow:0 16px 32px rgba(15,23,42,0.18);padding:8px;flex-direction:column;gap:6px;' }, [
          uiTag('input', { id: 'rep-student-dd-search', type: 'text', oninput: 'filterReportStudentDropdown(this.value)', placeholder: '🔍 Search student or parent name...', style: 'width:100%;height:34px;padding:0 10px;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-family:inherit;background:var(--bg-surface-alt);color:var(--text-main);box-sizing:border-box;' }),
          uiTag('div', { style: 'max-height:175px;overflow-y:auto;display:flex;flex-direction:column;gap:2px;' },
            students.map(s => {
              const isSel = s.studentId === targetStudentId;
              const lbl = `🎓 ${s.studentName} (${s.parentName || 'Parent'})`;
              return uiTag('button', {
                type: 'button',
                className: 'rep-student-dd-item',
                'data-student-id': s.studentId,
                'data-label': `${s.studentName} ${s.parentName || ''}`,
                onclick: `selectReportStudentFromDropdown('${s.studentId}', '${lbl}')`,
                style: `width:100%;text-align:left;padding:8px 10px;border:none;border-radius:8px;font-size:12.5px;font-family:inherit;cursor:pointer;display:flex;justify-content:space-between;align-items:center;background:${isSel ? '#eef2ff' : 'transparent'};color:${isSel ? '#4f46e5' : 'var(--text-main)'};font-weight:${isSel ? '800' : '600'};`
              }, [
                uiTag('span', {}, `🎓 ${escapeHtml(s.studentName)} <span style="font-size:11px;color:var(--text-muted);font-weight:500;">(${escapeHtml(s.parentName || 'Parent')})</span>`),
                uiTag('span', { className: 'rep-student-dd-check', style: `display:${isSel ? 'inline' : 'none'};` }, '✓')
              ]);
            })
          )
        ])
      ]);

  const bodyHtml = [
    uiTag('div', {}, [
      uiTeacherFieldLabel(existingReport ? 'Student' : 'Select Student *'),
      uiTag('input', { type: 'hidden', id: 'rep-student', value: targetStudentId }),
      studentSelector
    ]),
    uiTag('div', {}, [
      uiTeacherFieldLabel('Report Period *'),
      uiTag('input', { id: 'rep-period', required: true, value: defaultPeriod, style: 'width:100%;height:38px;box-sizing:border-box;padding:0 12px;border:1px solid var(--border-color);border-radius:10px;font-size:13px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);' })
    ]),
    uiTag('div', {}, [
      uiTeacherFieldLabel("Teacher's Remarks *"),
      uiTag('textarea', {
        id: 'rep-remarks',
        required: true,
        rows: 3,
        placeholder: 'Write student performance evaluation and next steps for parent...',
        style: 'width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid var(--border-color);border-radius:10px;font-size:13px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);resize:vertical;line-height:1.45;'
      }, escapeHtml(defaultRemarks)),
      uiTag('div', { style: 'display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;' },
        quickReportRemarks.map(txt =>
          uiTag('button', {
            type: 'button',
            onclick: `document.getElementById('rep-remarks').value='${txt}';`,
            style: 'padding:3px 9px;border-radius:99px;border:1px solid var(--border-color);background:var(--bg-surface-alt);color:var(--text-muted);font-size:11px;font-weight:600;cursor:pointer;font-family:inherit;'
          }, `+ ${escapeHtml(txt)}`)
        )
      )
    ])
  ].join('');

  const footerHtml = [
    uiButton({ label: 'Cancel', variant: 'secondary', onclick: "uiCloseModal('classroom-report-modal')", style: 'height:36px;padding:0 14px;font-size:12.5px;' }),
    uiButton({ label: existingReport ? '💾 Save Changes' : '📤 Send to Parent', type: 'submit', variant: 'primary', style: 'height:36px;padding:0 16px;font-size:12.5px;font-weight:700;' })
  ].join('');

  openTeacherFormModal({
    id: 'classroom-report-modal',
    icon: existingReport ? '✏️' : '📄',
    iconBg: '#eef2ff',
    title: existingReport ? 'Edit Progress Report' : 'Publish Progress Report',
    subtitle: `${cls.name} • Parent Card`,
    onsubmit: `handlePublishReportSubmit(event, '${existingReport ? existingReport.id : ''}')`,
    maxWidth: '470px',
    overflowVisible: true,
    bodyHtml,
    footerHtml
  });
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
    uiCloseModal('classroom-report-modal');
    if (updated && typeof showToast === 'function') showToast('✏️ Progress Report updated!', 'success');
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

  uiCloseModal('classroom-report-modal');
  if (typeof showToast === 'function') showToast(`📄 Progress Report published to ${enr.parentName}'s Parent Dashboard!`, 'success');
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
      if (deleted && typeof showToast === 'function') showToast('🗑️ Progress card deleted.', 'success');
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
  const ts = isApproved ? (req.approvedAt || req.createdAt) : req.createdAt;

  const infoRows = [
    ['Class / Standard', meta.gradeLabel || 'Not specified'],
    ['Syllabus', meta.syllabusFull || 'Not specified'],
    ['Family Name', `${meta.familyName || 'Not specified'}${meta.familyCode ? ` (${meta.familyCode})` : ''}`],
    ['Parent Name', meta.parentName],
    ...(meta.parentEmail ? [['Parent Email', meta.parentEmail]] : []),
    [isApproved ? 'Enrolled On' : 'Requested On', ts ? new Date(ts).toLocaleString() : 'Recently']
  ].map(([k, v]) =>
    uiTag('div', { style: 'display:flex;justify-content:space-between;padding:6px 10px;background:var(--bg-surface-alt);border-radius:8px;font-size:12.5px;' }, [
      uiTag('span', { style: 'color:var(--text-muted);font-weight:600;' }, k),
      uiTag('strong', { style: 'color:var(--text-main);' }, escapeHtml(v))
    ])
  ).join('');

  const footerHtml = isApproved
    ? uiTag('div', { style: 'width:100%;display:flex;justify-content:flex-end;' },
        uiButton({ label: 'Close', variant: 'primary', onclick: "uiCloseModal('join-req-details-modal')", style: 'height:35px;padding:0 18px;font-size:12.5px;font-weight:700;' })
      )
    : uiTag('div', { style: 'width:100%;display:flex;justify-content:flex-end;gap:8px;' }, [
        uiButton({ label: '✕ Decline', variant: 'secondary', onclick: `uiCloseModal('join-req-details-modal'); handleTeacherRemoveEnrollment('${req.id}','${escapeHtml(req.studentName)}');`, style: 'height:35px;padding:0 14px;font-size:12.5px;color:#dc2626;' }),
        uiButton({ label: '✓ Approve Student', variant: 'primary', onclick: `uiCloseModal('join-req-details-modal'); handleTeacherApproveEnrollment('${req.id}');`, style: 'height:35px;padding:0 16px;font-size:12.5px;font-weight:700;' })
      ]);

  uiOpenModal({
    id: 'join-req-details-modal',
    title: `${meta.avatar} ${req.studentName}`,
    subtitle: isApproved ? 'Enrolled Student Details' : 'Student Join Request Details',
    bodyHtml: infoRows,
    footerHtml,
    maxWidth: '410px',
    zIndex: 10050
  });
}

function refreshOpenTeacherBatchModal() {
  if (document.getElementById('task-batch-students-modal') && window._activeTeacherBatchKey) {
    openTaskBatchStudentsModal(window._activeTeacherBatchKey);
  }
}

function openTaskBatchStudentsModal(batchKey) {
  window._activeTeacherBatchKey = batchKey;
  const cls = store.getClassroomById(activeTeacherClassroomId);
  if (!cls) return;
  const batchTasks = store.getTasksForClassroom(cls.id).filter(t => getClassroomTaskBatchKey(t) === batchKey);
  if (batchTasks.length === 0) return;
  const sample = batchTasks[0];
  const discussionTask = batchTasks.find(t => t.status !== 'completed') || sample;
  const totalLikes = batchTasks.filter(t => t.likedByChild).length;
  const totalComments = (typeof getTaskDiscussionData === 'function')
    ? getTaskDiscussionData(discussionTask).comments.length
    : batchTasks.reduce((sum, t) => sum + (Array.isArray(t.comments) ? t.comments.length : 0), 0);

  const summaryBar = uiTag('div', {
    style: 'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 12px;margin-bottom:4px;border-radius:10px;background:#f8fafc;border:1px solid var(--border-color);'
  }, [
    uiTag('div', { style: 'display:flex;align-items:center;gap:8px;font-size:12px;font-weight:800;' }, [
      uiTag('span', { style: 'color:#2563eb;' }, `👍 ${totalLikes} Like${totalLikes === 1 ? '' : 's'}`),
      uiTag('span', { style: 'color:var(--text-muted);' }, '•'),
      uiTag('span', { style: 'color:var(--text-main);' }, `💬 ${totalComments} Comment${totalComments === 1 ? '' : 's'}`)
    ]),
    typeof renderTaskCommentPillButton === 'function'
      ? renderTaskCommentPillButton(discussionTask.id, totalComments)
      : uiButton({
          label: `💬 ${totalComments} Comment${totalComments === 1 ? '' : 's'}`,
          variant: 'secondary',
          onclick: `openTaskCommentsModal('${discussionTask.id}')`,
          style: 'padding:4px 10px;font-size:11.5px;font-weight:700;border-radius:99px;'
        })
  ]);

  const rowsHtml = batchTasks.map(t => {
    const st = store.getUserById(t.childId);
    const enr = store.getClassroomEnrollments(cls.id).find(e => e.studentId === t.childId);
    const stName = (st && st.name) || (enr && enr.studentName) || 'Student';
    const badge = t.status === 'completed'
      ? uiTag('span', { style: 'font-size:10.5px;font-weight:700;color:#059669;background:#ecfdf5;padding:2px 8px;border-radius:99px;' }, '✅ Done')
      : (t.status === 'submitted'
          ? uiTag('span', { style: 'font-size:10.5px;font-weight:700;color:#6d28d9;background:#f5f3ff;padding:2px 8px;border-radius:99px;' }, '🔔 Review')
          : uiTag('span', { style: 'font-size:10.5px;font-weight:700;color:#b45309;background:#fffbeb;padding:2px 8px;border-radius:99px;' }, '⏳ Pending'));

    const likeBadge = t.likedByChild
      ? uiTag('span', { style: 'font-size:10.5px;font-weight:800;color:#2563eb;background:#eff6ff;border:1px solid #bfdbfe;padding:2px 7px;border-radius:99px;' }, '👍 Liked')
      : '';

    const actions = t.status === 'submitted'
      ? [
          uiButton({ label: '✓ Approve', variant: 'primary', onclick: `uiCloseModal('task-batch-students-modal'); handleTeacherApproveTask('${t.id}');`, style: 'padding:4px 10px;font-size:11px;' }),
          uiButton({ label: '↩️', variant: 'secondary', onclick: `uiCloseModal('task-batch-students-modal'); handleTeacherRevisionTask('${t.id}');`, style: 'padding:4px 8px;font-size:11px;' })
        ].join('')
      : '';

    return uiTag('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;border-radius:10px;border:1px solid var(--border-color);background:var(--bg-surface-alt);' }, [
      uiTag('div', {}, [
        uiTag('div', { style: 'font-size:13px;font-weight:700;color:var(--text-main);' }, escapeHtml(stName)),
        uiTag('div', { style: 'margin-top:3px;display:flex;align-items:center;gap:5px;flex-wrap:wrap;' }, [badge, likeBadge])
      ]),
      uiTag('div', { style: 'display:flex;gap:6px;align-items:center;' }, actions)
    ]);
  }).join('');

  const bodyHtml = summaryBar + rowsHtml;

  uiOpenModal({
    id: 'task-batch-students-modal',
    title: `${sample.subjectIcon || '📝'} ${sample.title}`,
    subtitle: `${sample.subjectName || ''} • Due: ${sample.date || ''} • ${batchTasks.length} Student(s) • 👍 ${totalLikes} Like(s)`,
    bodyHtml,
    maxWidth: '540px',
    zIndex: 10040
  });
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
