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
    badge ? uiTag('span', { style: 'font-size:10.5px;font-weight:700;color:var(--primary);background:var(--primary-light);padding:1px 7px;border-radius:99px;white-space:nowrap;' }, escapeHtml(badge)) : ''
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
  if (!editClassroomId && currentUser && typeof store.getTeacherQuotaStatus === 'function') {
    const quota = store.getTeacherQuotaStatus(currentUser.id);
    if (!quota.canCreateActive) {
      showClassroomDialog({
        icon: '🔒',
        iconBg: '#fffbeb',
        title: quota.isFreelancer ? 'Freelancer Classroom Limit Reached' : 'Classroom Limit Reached',
        message: quota.isFreelancer
          ? `Your Freelancer plan allows ${quota.maxActive} active classroom (${quota.activeCount}/${quota.maxActive}).`
          : `You have reached the maximum active classrooms limit (${quota.activeCount}/${quota.maxActive}).`,
        bullets: quota.isFreelancer
          ? [
              `Archive your current classroom (up to ${quota.maxArchived} archived allowed) to start a new one.`,
              'Or link your account to a registered Institution ID to unlock full capacity.'
            ]
          : ['Archive or delete an unused classroom to create a new one.'],
        confirmText: 'Got It',
        onConfirm: () => {}
      });
      return;
    }
  }
  const currentFamily = store.getCurrentFamily();
  const editCls = editClassroomId ? store.getClassroomById(editClassroomId) : null;
  const isFreelancer = Boolean((currentUser && currentUser.isFreelancer) || (currentFamily && currentFamily.isFreelancer));
  const teacherInstitution = (currentUser && currentUser.institution) ||
    (currentFamily && (currentFamily.institution || (currentFamily.type === 'teacher' ? currentFamily.name : ''))) || '';
  const defaultInstitution = (!isFreelancer && teacherInstitution)
    ? teacherInstitution
    : ((editCls && editCls.institution) || teacherInstitution || '');
  const isInstitutionLocked = !isFreelancer && Boolean(defaultInstitution);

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
      uiTeacherFieldLabel(
        'Institution / School / Centre',
        true,
        isInstitutionLocked
          ? '<span style="color:#059669;text-transform:none;font-weight:600;">🔒 (Locked to your Institution)</span>'
          : (defaultInstitution ? '<span style="color:#059669;text-transform:none;font-weight:600;">(Auto-filled)</span>' : '')
      ),
      uiTag('input', {
        id: 'cls-inst',
        required: true,
        value: defaultInstitution,
        placeholder: 'e.g. Bright Minds Academy (or Teacher Name)',
        ...(isInstitutionLocked ? { readonly: true } : {}),
        style: isInstitutionLocked
          ? `${inputStyle}background:var(--bg-surface-alt);color:var(--text-muted);cursor:not-allowed;`
          : inputStyle
      })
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

  const currentFamily = typeof store.getFamilyById === 'function' ? store.getFamilyById(currentUser.familyId) : null;
  const isFreelancer = Boolean((currentUser && currentUser.isFreelancer) || (currentFamily && currentFamily.isFreelancer));
  const lockedInstitution = (currentUser && currentUser.institution) ||
    (currentFamily && (currentFamily.institution || (currentFamily.type === 'teacher' ? currentFamily.name : ''))) || '';

  const editId = document.getElementById('cls-edit-id') ? document.getElementById('cls-edit-id').value.trim() : '';
  const name = document.getElementById('cls-name').value.trim();
  const description = document.getElementById('cls-desc').value.trim();
  const rawInstitution = (!isFreelancer && lockedInstitution)
    ? lockedInstitution
    : document.getElementById('cls-inst').value.trim();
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

    if (created && created.quotaError) {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create Classroom';
      }
      if (typeof showToast === 'function') showToast(created.quotaError, 'warning');
      return;
    }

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
  if (typeof store.getTeacherQuotaStatus === 'function') {
    const quota = store.getTeacherQuotaStatus(cls.teacherId);
    if (!quota.canArchiveMore) {
      if (typeof showToast === 'function') {
        showToast(`Archive limit reached (${quota.archivedCount}/${quota.maxArchived}). Delete an old archived classroom first.`, 'warning');
      }
      return;
    }
  }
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
      const res = store.archiveClassroom(classroomId);
      if (res && res.quotaError) {
        if (typeof showToast === 'function') showToast(res.quotaError, 'warning');
        return;
      }
      if (activeTeacherClassroomId === classroomId) activeTeacherClassroomId = null;
      if (typeof showToast === 'function') showToast(`📦 "${cls.name}" moved to Archive.`, 'success');
      renderApp();
    }
  });
}

function handleRestoreClassroom(classroomId) {
  const cls = store.getClassroomById(classroomId);
  if (!cls) return;
  const res = store.restoreClassroom(classroomId);
  if (res && res.quotaError) {
    if (typeof showToast === 'function') showToast(res.quotaError, 'warning');
    return;
  }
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

function openTeacherChangePinModal() {
  const currentUser = store.getCurrentUser();
  if (!currentUser) return;
  closeModal('teacher-change-pin-modal');

  const bodyHtml = `
    <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:12px;">
      Update your 4-digit Teacher Portal login PIN.
    </div>
    <div class="form-group">
      <label class="form-label">Current PIN *</label>
      <input type="password" name="currentPin" class="form-input" placeholder="Enter current PIN" maxlength="4" pattern="\\d{4}" inputmode="numeric" autocomplete="current-password" required />
    </div>
    <div class="form-group">
      <label class="form-label">New 4-digit PIN *</label>
      <input type="password" name="newPin" class="form-input" placeholder="Enter new 4-digit PIN" maxlength="4" pattern="\\d{4}" inputmode="numeric" autocomplete="new-password" required />
    </div>
    <div class="form-group">
      <label class="form-label">Confirm New PIN *</label>
      <input type="password" name="confirmPin" class="form-input" placeholder="Re-enter new 4-digit PIN" maxlength="4" pattern="\\d{4}" inputmode="numeric" autocomplete="new-password" required />
    </div>
    <div style="display:flex;gap:10px;margin-top:16px;">
      ${uiButton({ label: '💾 Save New PIN', type: 'submit', variant: 'primary', style: 'flex:1;' })}
      ${uiButton({ label: 'Cancel', variant: 'outline-secondary', onclick: "closeModal('teacher-change-pin-modal')" })}
    </div>
  `;

  const modalHtml = uiFormModal({
    id: 'teacher-change-pin-modal',
    title: '🔑 Change My Login PIN',
    onsubmit: 'handleTeacherChangePinSubmit(event)',
    bodyHtml
  });

  const container = document.getElementById('modal-container') || document.body;
  const temp = document.createElement('div');
  temp.innerHTML = modalHtml;
  container.appendChild(temp.firstElementChild);
}

function handleTeacherChangePinSubmit(e) {
  e.preventDefault();
  const currentUser = store.getCurrentUser();
  if (!currentUser) return;
  const form = e.target;
  const currentPin = form.currentPin ? form.currentPin.value.trim() : '';
  const newPin = form.newPin ? form.newPin.value.trim() : '';
  const confirmPin = form.confirmPin ? form.confirmPin.value.trim() : '';

  const expectedPin = (currentUser.pin !== undefined && currentUser.pin !== null) ? String(currentUser.pin).trim() : '';
  if (expectedPin && currentPin !== expectedPin) {
    showToast('Current PIN is incorrect.', 'error');
    return;
  }
  if (!/^\d{4}$/.test(newPin)) {
    showToast('New PIN must be a valid 4-digit number.', 'warning');
    return;
  }
  if (newPin !== confirmPin) {
    showToast('New PIN and Confirm PIN do not match.', 'warning');
    return;
  }

  store.updateUser(currentUser.id, { pin: newPin });
  closeModal('teacher-change-pin-modal');
  showToast('🔑 Your login PIN has been updated!', 'success');
  renderApp();
}

