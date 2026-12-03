/**
 * Kids Study Tracker - Teacher Task Modals
 * - Assign Classroom Task, Approve & Sticker, Revision, Batch Track & Delete
 */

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
