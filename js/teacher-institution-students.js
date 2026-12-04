/**
 * Kids Study Tracker - Institution Admin School-Wide Students & Transfer Module
 * - Searchable & Paginated Student Directory across all classrooms
 * - Pending Classroom Join Request Approvals
 * - Direct Student Class Transfer
 */

var instStudentSearch = '';
var instStudentClassFilter = 'all';
var instStudentPage = 1;
var instStudentPageSize = 10;

function setInstStudentSearch(q) {
  instStudentSearch = q || '';
  instStudentPage = 1;
  refreshInstStudentsListDom();
}

function setInstStudentClassFilter(clsId) {
  instStudentClassFilter = clsId || 'all';
  instStudentPage = 1;
  refreshInstStudentsListDom();
}

function setInstStudentPage(page) {
  instStudentPage = Math.max(1, Number(page) || 1);
  refreshInstStudentsListDom();
}

function setInstStudentPageSize(size) {
  instStudentPageSize = Number(size) || 10;
  instStudentPage = 1;
  refreshInstStudentsListDom();
}

function refreshInstStudentsListDom() {
  const wrap = document.getElementById('inst-students-list-wrap');
  const titleEl = document.getElementById('inst-students-heading');
  const currentUser = store.getCurrentUser();
  if (!wrap || !currentUser || typeof getInstitutionHubContext !== 'function') {
    renderApp();
    return;
  }
  const ctx = getInstitutionHubContext(currentUser);
  const { listHtml, total } = buildInstStudentsListContent(ctx);
  wrap.innerHTML = listHtml;
  if (titleEl) titleEl.textContent = `🎓 All Institution Students (${total})`;
}

function handleInstAdminApproveJoin(enrollmentId) {
  if (!enrollmentId || typeof store.approveEnrollment !== 'function') return;
  const res = store.approveEnrollment(enrollmentId);
  if (res && res.quotaError) {
    showToast(res.quotaError, 'warning');
    return;
  }
  showToast('✅ Student join request approved!', 'success');
  renderApp();
}

function openInstAdminTransferStudentModal(enrollmentId) {
  const currentUser = store.getCurrentUser();
  if (!currentUser || !currentUser.isInstitutionAdmin) return;
  const enrollments = typeof store.getAllEnrollments === 'function' ? store.getAllEnrollments() : [];
  const enr = enrollments.find(e => e.id === enrollmentId);
  if (!enr) return;

  const ctx = getInstitutionHubContext(currentUser);
  const currentCls = ctx.activeClassrooms.find(c => c.id === enr.classroomId);
  const otherClasses = ctx.activeClassrooms.filter(c => c.id !== enr.classroomId);

  if (otherClasses.length === 0) {
    showToast('Create another active classroom in this institution before transferring students.', 'warning');
    return;
  }

  closeModal('inst-admin-transfer-modal');
  const optionsHtml = otherClasses.map(c =>
    `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)} (${escapeHtml(c.code || '')}) — ${escapeHtml(c.teacherName || 'Teacher')}</option>`
  ).join('');

  const bodyHtml = `
    <div style="padding:10px 12px;border-radius:10px;background:var(--bg-surface-alt);border:1px solid var(--border-color);font-size:12.5px;margin-bottom:12px;">
      <div><strong>Student:</strong> ${escapeHtml(enr.studentName || 'Student')}</div>
      <div style="color:var(--text-muted);margin-top:2px;"><strong>Current Class:</strong> ${escapeHtml(currentCls ? currentCls.name : 'Unknown')}</div>
    </div>
    <div class="form-group">
      <label class="form-label">Transfer To Classroom *</label>
      <select name="targetClassroomId" class="form-select" required>
        ${optionsHtml}
      </select>
    </div>
    <div style="font-size:11.5px;color:var(--text-muted);margin-top:6px;">
      ⚡ Direct Institution Admin transfer moves the student immediately as <strong>Active</strong> without waiting for join approval.
    </div>
    <div style="display:flex;gap:10px;margin-top:16px;">
      ${uiButton({ label: '🔄 Confirm Transfer', type: 'submit', variant: 'primary', style: 'flex:1;' })}
      ${uiButton({ label: 'Cancel', variant: 'outline-secondary', onclick: "closeModal('inst-admin-transfer-modal')" })}
    </div>
  `;

  const modalHtml = uiFormModal({
    id: 'inst-admin-transfer-modal',
    title: '🔄 Transfer Student Classroom',
    onsubmit: `handleInstAdminTransferStudentSubmit(event, '${escapeHtml(enr.id)}')`,
    bodyHtml
  });

  const container = document.getElementById('modal-container') || document.body;
  const temp = document.createElement('div');
  temp.innerHTML = modalHtml;
  container.appendChild(temp.firstElementChild);
}

function handleInstAdminTransferStudentSubmit(e, enrollmentId) {
  e.preventDefault();
  const targetClassroomId = e.target.targetClassroomId ? e.target.targetClassroomId.value : '';
  if (!targetClassroomId || typeof store.transferStudentClassroom !== 'function') return;
  const res = store.transferStudentClassroom(enrollmentId, targetClassroomId);
  if (res && res.error) {
    showToast(res.error, 'warning');
    return;
  }
  closeModal('inst-admin-transfer-modal');
  showToast(`🔄 Student transferred to ${res.targetClassroom ? res.targetClassroom.name : 'target classroom'}!`, 'success');
  renderApp();
}

function buildInstStudentsListContent(ctx) {
  const { studentStatsList } = ctx;
  const q = instStudentSearch.trim().toLowerCase();
  const filtered = studentStatsList.filter(ss => {
    if (instStudentClassFilter !== 'all' && ss.cls.id !== instStudentClassFilter) return false;
    if (!q) return true;
    const e = ss.enrollment;
    const hay = `${e.studentName || ''} ${e.parentName || ''} ${e.familyCode || ''} ${ss.cls.name || ''} ${ss.cls.code || ''}`.toLowerCase();
    return hay.includes(q);
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / instStudentPageSize));
  const safePage = Math.min(Math.max(1, instStudentPage), totalPages);
  instStudentPage = safePage;
  const start = (safePage - 1) * instStudentPageSize;
  const pageItems = filtered.slice(start, start + instStudentPageSize);

  const gridHtml = total === 0
    ? uiEmptyState('No enrolled students match your search or classroom filter.', 'border:1px dashed var(--border-color);border-radius:10px;')
    : uiTag('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(275px,1fr));gap:10px;' },
        pageItems.map(ss => {
          const e = ss.enrollment;
          const pctColor = ss.completionPct >= 75 ? '#059669' : (ss.completionPct >= 40 ? '#d97706' : '#dc2626');
          return uiTag('div', {
            style: 'border:1px solid var(--border-color);background:var(--bg-surface-alt);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px;'
          }, [
            uiTag('div', { style: 'display:flex;justify-content:space-between;align-items:flex-start;gap:8px;' }, [
              uiTag('div', { style: 'min-width:0;flex:1;' }, [
                uiTag('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;' }, [
                  uiTag('span', { style: 'font-size:13.5px;font-weight:800;color:var(--text-main);' }, `${e.studentAvatar || '🧒'} ${escapeHtml(e.studentName || 'Student')}`),
                  uiBadge(`🏫 ${ss.cls.name}`, 'solid-emerald')
                ]),
                uiTag('div', { style: 'font-size:11.5px;color:var(--text-muted);margin-top:3px;' },
                  `Parent: ${escapeHtml(e.parentName || 'Parent')}${e.studentGrade ? ` • ${getGradeLabel(e.studentGrade)}` : ''}`
                )
              ]),
              uiButton({
                label: '🔄 Transfer',
                variant: 'secondary',
                onclick: `openInstAdminTransferStudentModal('${escapeHtml(e.id)}')`,
                style: 'padding:5px 10px;font-size:11.5px;font-weight:700;white-space:nowrap;'
              })
            ]),
            uiTag('div', { style: 'display:flex;justify-content:space-between;align-items:center;padding-top:6px;border-top:1px solid var(--border-color);font-size:11.5px;font-weight:700;' }, [
              uiTag('span', { style: 'color:var(--text-muted);' }, `✅ ${ss.completed}/${ss.assigned} Tasks • ⭐ ${ss.points} pts`),
              uiTag('span', { style: `color:${pctColor};font-weight:800;` }, `${ss.completionPct}%`)
            ])
          ]);
        })
      );

  const pager = total > 10 || totalPages > 1
    ? uiTag('div', { style: 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-top:12px;padding-top:10px;border-top:1px solid var(--border-color);font-size:12px;' }, [
        uiTag('span', { style: 'color:var(--text-muted);' }, `Showing ${total === 0 ? 0 : start + 1}–${Math.min(total, start + instStudentPageSize)} of ${total} students`),
        uiTag('div', { style: 'display:flex;gap:6px;align-items:center;' }, [
          uiTag('select', {
            className: 'sa-page-select',
            onchange: 'setInstStudentPageSize(this.value)'
          }, [10, 20, 50].map(sz => uiTag('option', { value: sz, selected: instStudentPageSize === sz }, `${sz} / page`))),
          uiButton({ label: '‹ Prev', variant: 'secondary', disabled: safePage <= 1, onclick: `setInstStudentPage(${safePage - 1})`, style: 'padding:4px 10px;font-size:11.5px;' }),
          uiTag('span', { style: 'font-weight:700;' }, `Page ${safePage} / ${totalPages}`),
          uiButton({ label: 'Next ›', variant: 'secondary', disabled: safePage >= totalPages, onclick: `setInstStudentPage(${safePage + 1})`, style: 'padding:4px 10px;font-size:11.5px;' })
        ])
      ])
    : '';

  return { listHtml: gridHtml + pager, total };
}

function renderInstAdminStudentsSection(ctx) {
  const { activeClassrooms, pendingEnrollments } = ctx;

  const pendingCard = pendingEnrollments.length > 0
    ? uiTag('div', { className: 'card', style: 'padding:14px 16px;margin-bottom:14px;border:1px solid #fde68a;background:#fffbeb;' }, [
        uiTag('div', { style: 'font-size:13.5px;font-weight:800;color:#92400e;margin-bottom:8px;' },
          `🔔 Pending Join Requests (${pendingEnrollments.length})`
        ),
        uiTag('div', { style: 'display:flex;flex-direction:column;gap:8px;' },
          pendingEnrollments.map(({ enrollment, cls }) =>
            uiTag('div', {
              style: 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;background:#fff;border:1px solid #fde68a;border-radius:10px;'
            }, [
              uiTag('div', { style: 'font-size:12.5px;' }, [
                uiTag('strong', {}, `${enrollment.studentAvatar || '🧒'} ${escapeHtml(enrollment.studentName || 'Student')}`),
                ` → wants to join `,
                uiTag('strong', {}, escapeHtml(cls.name)),
                uiTag('span', { style: 'color:var(--text-muted);font-size:11.5px;' }, ` (Parent: ${escapeHtml(enrollment.parentName || 'Parent')})`)
              ]),
              uiButton({
                label: '✓ Approve',
                variant: 'primary',
                onclick: `handleInstAdminApproveJoin('${escapeHtml(enrollment.id)}')`,
                style: 'padding:5px 12px;font-size:11.5px;font-weight:700;'
              })
            ])
          )
        )
      ])
    : '';

  const { listHtml, total } = buildInstStudentsListContent(ctx);

  const directoryCard = uiTag('div', { className: 'card', style: 'padding:16px;' }, [
    uiTag('div', { style: 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;' }, [
      uiTag('div', { id: 'inst-students-heading', style: 'font-size:14px;font-weight:800;color:var(--text-main);' }, `🎓 All Institution Students (${total})`),
      uiTag('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;' }, [
        uiTag('select', {
          onchange: 'setInstStudentClassFilter(this.value)',
          style: 'min-height:36px;padding:6px 12px;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-weight:700;background:var(--bg-surface);color:var(--text-main);line-height:1.35;'
        }, [
          uiTag('option', { value: 'all', selected: instStudentClassFilter === 'all' }, `🏫 All Classrooms (${activeClassrooms.length})`),
          ...activeClassrooms.map(c => uiTag('option', { value: c.id, selected: instStudentClassFilter === c.id }, escapeHtml(c.name)))
        ]),
        uiInput({
          type: 'text',
          value: instStudentSearch,
          oninput: 'setInstStudentSearch(this.value)',
          placeholder: '🔍 Search student, parent, class...',
          style: 'width:210px;height:36px;padding:0 10px;font-size:12.5px;'
        })
      ])
    ]),
    uiTag('div', { id: 'inst-students-list-wrap' }, listHtml)
  ]);

  return pendingCard + directoryCard;
}
