/**
 * Kids Study Tracker - Teacher Progress Report Modals
 * - Publish / Edit / Delete Parent Progress Cards & Student Selector
 */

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

