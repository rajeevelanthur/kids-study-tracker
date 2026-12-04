/**
 * Kids Study Tracker - Super Admin Teachers & Classrooms Management
 * - Teacher Workspace Provisioning, Edit, PIN Reset & Delete
 * - Classroom Directory (Search, Active/Archived Filter, Edit, Archive/Restore, Delete)
 * - On-demand Enrolled Students & Join Requests Modal
 */

var saTeacherSearch = '';
var saClassroomSearch = '';
var saClassroomStatusFilter = 'all'; // 'all' | 'active' | 'archived'
var saClassroomsSubTab = 'directory'; // 'directory' | 'institutions'
var saTeachersPage = 1;
var saTeachersPageSize = 10;
var saClassroomsPage = 1;
var saClassroomsPageSize = 10;

function switchSaClassroomsSubTab(subTab) {
  saClassroomsSubTab = subTab || 'directory';
  renderApp();
}

function setSaTeacherSearch(q) {
  saTeacherSearch = q || '';
  saTeachersPage = 1;
  refreshSaTeachersDom();
}

function setSaTeachersPage(page) {
  saTeachersPage = Math.max(1, Number(page) || 1);
  refreshSaTeachersDom();
}

function setSaTeachersPageSize(size) {
  saTeachersPageSize = Number(size) || 10;
  saTeachersPage = 1;
  refreshSaTeachersDom();
}

function refreshSaTeachersDom() {
  const teacherWorkspaces = getSaTeacherWorkspaces();
  const allClassrooms = typeof store.getClassrooms === 'function' ? store.getClassrooms().filter(c => c.status !== 'deleted') : [];
  const allEnrollments = typeof store.getAllEnrollments === 'function' ? store.getAllEnrollments() : [];
  const { cardsHtml, count } = buildSaTeachersGrid(teacherWorkspaces, allClassrooms, allEnrollments);
  const wrap = document.getElementById('sa-teachers-list-wrap');
  const titleEl = document.getElementById('sa-teachers-heading');
  if (wrap) wrap.innerHTML = cardsHtml;
  if (titleEl) titleEl.textContent = `👩‍🏫 Teachers (${count})`;
}

function setSaClassroomSearch(q) {
  saClassroomSearch = q || '';
  saClassroomsPage = 1;
  refreshSaClassroomsDom();
}

function setSaClassroomsPage(page) {
  saClassroomsPage = Math.max(1, Number(page) || 1);
  refreshSaClassroomsDom();
}

function setSaClassroomsPageSize(size) {
  saClassroomsPageSize = Number(size) || 10;
  saClassroomsPage = 1;
  refreshSaClassroomsDom();
}

function refreshSaClassroomsDom() {
  const allClassrooms = typeof store.getClassrooms === 'function' ? store.getClassrooms().filter(c => c.status !== 'deleted') : [];
  const allEnrollments = typeof store.getAllEnrollments === 'function' ? store.getAllEnrollments() : [];
  const { listHtml, count } = buildSaClassroomsGrid(allClassrooms, allEnrollments);
  const wrap = document.getElementById('sa-classrooms-list-wrap');
  const titleEl = document.getElementById('sa-classrooms-heading');
  if (wrap) wrap.innerHTML = listHtml;
  if (titleEl) titleEl.textContent = `🏫 Classrooms (${count})`;
}

function setSaClassroomStatusFilter(status) {
  saClassroomStatusFilter = status || 'all';
  saClassroomsPage = 1;
  renderApp();
}

function getSaTeacherWorkspaces() {
  return store.getFamilies().filter(f => f.type === 'teacher');
}

function renderSaStatCard(icon, bg, value, label) {
  return uiTag('div', { className: 'card', style: 'margin-bottom:0;padding:16px;display:flex;align-items:center;gap:12px;' }, [
    uiTag('div', { style: `width:44px;height:44px;border-radius:12px;background:${bg};display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0;` }, icon),
    uiTag('div', {}, [
      uiTag('div', { style: 'font-size:22px;font-weight:800;color:var(--text-main);line-height:1.1;' }, String(value)),
      uiTag('div', { style: 'font-size:12px;color:var(--text-muted);font-weight:600;margin-top:2px;' }, label)
    ])
  ]);
}

function buildSaTeachersGrid(teacherWorkspaces, allClassrooms, allEnrollments) {
  const users = store.getUsers();
  const q = saTeacherSearch.trim().toLowerCase();

  const filtered = teacherWorkspaces.filter(ws => {
    if (!q) return true;
    const tUser = users.find(u => u.familyId === ws.id && u.role === 'teacher') || {};
    const hay = `${ws.name || ''} ${ws.institution || ''} ${ws.code || ''} ${ws.parentEmail || ''} ${tUser.name || ''}`.toLowerCase();
    return hay.includes(q);
  });

  const paged = paginateSaList(filtered, saTeachersPage, saTeachersPageSize);
  saTeachersPage = paged.page;

  const cardsHtml = filtered.length === 0
    ? uiEmptyState('No teacher workspaces match your search.', 'border:1px dashed var(--border-color);border-radius:12px;')
    : uiTag('div', { className: 't-stu-grid' }, paged.items.map(ws => {
        const tUser = users.find(u => u.familyId === ws.id && u.role === 'teacher') || {};
        const teacherName = tUser.name || ws.name || 'Teacher';
        const tchClasses = allClassrooms.filter(c => c.teacherId === tUser.id && c.status !== 'deleted');
        const activeClsCount = tchClasses.filter(c => c.status !== 'archived').length;
        const clsIds = new Set(tchClasses.map(c => c.id));
        const stuCount = allEnrollments.filter(e => clsIds.has(e.classroomId) && e.status === 'active').length;

        return uiTag('div', { className: 't-stu-card', style: 'display:flex;' }, [
          uiTag('div', { className: 't-stu-top' }, [
            uiTag('div', { style: 'display:flex;align-items:center;gap:10px;min-width:0;flex:1;' }, [
              uiTag('div', { className: 't-stu-avatar' }, tUser.avatar || '🧑‍🏫'),
              uiTag('div', { style: 'min-width:0;flex:1;' }, [
                uiTag('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;' }, [
                  uiTag('span', { style: 'font-size:14.5px;font-weight:800;color:var(--text-main);' }, escapeHtml(teacherName)),
                  uiBadge(ws.code || 'TCH', 'solid-indigo'),
                  tUser.isInstitutionAdmin ? uiBadge('👑 Inst. Admin', 'solid-emerald') : ''
                ]),
                uiTag('div', { style: 'font-size:11.5px;color:var(--text-muted);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' },
                  `${escapeHtml(ws.institution || ws.name || 'Independent')} • PIN: <strong>${escapeHtml(tUser.pin || '1234')}</strong>`)
              ])
            ]),
            uiTag('div', { className: 't-stu-metrics' }, [
              uiBadge(`🏫 ${activeClsCount} Class${activeClsCount === 1 ? '' : 'es'}`, 'emerald'),
              uiBadge(`🎓 ${stuCount} Student${stuCount === 1 ? '' : 's'}`, 'neutral')
            ])
          ]),
          uiTag('div', { className: 't-stu-actions' }, [
            uiButton({
              label: '✏️ Edit / PIN',
              variant: 'secondary',
              className: 'btn t-stu-act-btn t-stu-act-primary',
              onclick: `openSaEditTeacherModal('${escapeHtml(ws.id)}', '${escapeHtml(tUser.id || '')}')`
            }),
            uiButton({
              label: '🗑️ Delete',
              variant: 'secondary',
              className: 'btn t-stu-act-btn',
              style: 'color:#dc2626;',
              onclick: `handleSaDeleteTeacher('${escapeHtml(ws.id)}', '${escapeHtml(teacherName)}')`
            })
          ])
        ]);
      })) + renderSaPaginationControls({
        total: paged.total,
        page: paged.page,
        totalPages: paged.totalPages,
        pageSize: saTeachersPageSize,
        onPageFn: 'setSaTeachersPage',
        onSizeFn: 'setSaTeachersPageSize',
        label: 'teachers'
      });

  return { cardsHtml, count: filtered.length };
}

function renderSaTeachersSection(teacherWorkspaces, allClassrooms, allEnrollments) {
  const { cardsHtml, count } = buildSaTeachersGrid(teacherWorkspaces, allClassrooms, allEnrollments);

  const header = uiTag('div', { style: 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px;' }, [
    uiTag('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;' }, [
      uiTag('h3', { id: 'sa-teachers-heading', style: 'margin:0;font-size:16px;font-weight:800;color:var(--text-main);' }, `👩‍🏫 Teachers (${count})`),
      uiBadge('Manage PIN & Workspaces', 'neutral')
    ]),
    uiTag('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex:1 1 280px;justify-content:flex-end;' }, [
      uiInput({
        type: 'text',
        value: saTeacherSearch,
        oninput: 'setSaTeacherSearch(this.value)',
        placeholder: '🔍 Search teacher, code, email...',
        style: 'flex:1 1 180px;min-width:160px;max-width:260px;height:36px;padding:0 12px;font-size:12.5px;'
      }),
      uiButton({
        label: '➕ Add Teacher',
        variant: 'primary',
        onclick: 'openSaAddTeacherModal()',
        style: 'width:auto;height:36px;padding:0 14px;font-size:12.5px;font-weight:700;white-space:nowrap;flex-shrink:0;'
      })
    ])
  ]);

  return uiTag('div', { className: 'card', style: 'padding:18px;margin-bottom:20px;' }, [
    header,
    uiTag('div', { id: 'sa-teachers-list-wrap' }, cardsHtml)
  ]);
}

function buildSaClassroomsGrid(allClassrooms, allEnrollments) {
  const q = saClassroomSearch.trim().toLowerCase();
  const visible = allClassrooms.filter(c => {
    if (c.status === 'deleted') return false;
    const isArch = c.status === 'archived';
    if (saClassroomStatusFilter === 'active' && isArch) return false;
    if (saClassroomStatusFilter === 'archived' && !isArch) return false;
    if (!q) return true;
    const hay = `${c.name || ''} ${c.code || ''} ${c.teacherName || ''} ${c.institution || ''} ${c.subject || ''}`.toLowerCase();
    return hay.includes(q);
  });

  const pagedCls = paginateSaList(visible, saClassroomsPage, saClassroomsPageSize);
  saClassroomsPage = pagedCls.page;

  const listHtml = visible.length === 0
    ? uiEmptyState('No classrooms found matching your filter.', 'border:1px dashed var(--border-color);border-radius:12px;')
    : uiTag('div', { className: 't-stu-grid' }, pagedCls.items.map(cls => {
        const isArch = cls.status === 'archived';
        const enrs = allEnrollments.filter(e => e.classroomId === cls.id);
        const activeCount = enrs.filter(e => e.status === 'active').length;
        const pendingCount = enrs.filter(e => e.status === 'pending').length;
        const gradeTxt = cls.grade && cls.grade !== 'general' ? getGradeLabel(cls.grade) : 'General';
        const sylTxt = cls.syllabus === 'cbse' ? 'CBSE' : (cls.syllabus === 'kerala' ? 'Kerala' : 'General');

        return uiTag('div', { className: 't-stu-card', style: 'display:flex;' }, [
          uiTag('div', { className: 't-stu-top' }, [
            uiTag('div', { style: 'min-width:0;flex:1;' }, [
              uiTag('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;' }, [
                uiTag('span', { style: 'font-size:14.5px;font-weight:800;color:var(--text-main);' }, `🏫 ${escapeHtml(cls.name)}`),
                uiBadge(cls.code || '', 'solid-emerald'),
                isArch ? uiBadge('📦 Archived', 'solid-amber') : uiBadge('✅ Active', 'emerald')
              ]),
              uiTag('div', { style: 'font-size:12px;color:var(--text-muted);margin-top:4px;' },
                `👩‍🏫 ${escapeHtml(cls.teacherName || 'Teacher')} • ${escapeHtml(cls.institution || 'Independent')} • ${escapeHtml(gradeTxt)} (${sylTxt})`)
            ]),
            pendingCount > 0 ? uiBadge(`🔔 ${pendingCount} Pending`, 'solid-amber') : ''
          ]),
          uiTag('div', { className: 't-stu-actions' }, [
            uiButton({
              label: `👥 Students (${activeCount})`,
              variant: 'secondary',
              className: 'btn t-stu-act-btn t-stu-act-active',
              onclick: `openSaClassroomStudentsModal('${escapeHtml(cls.id)}')`
            }),
            uiButton({
              label: '✏️ Edit',
              variant: 'secondary',
              className: 'btn t-stu-act-btn t-stu-act-primary',
              onclick: `openSaEditClassroomModal('${escapeHtml(cls.id)}')`
            }),
            uiButton({
              label: isArch ? '♻️ Restore' : '📦 Archive',
              variant: 'secondary',
              className: 'btn t-stu-act-btn',
              onclick: `handleSaToggleArchiveClassroom('${escapeHtml(cls.id)}', ${isArch})`
            }),
            uiButton({
              label: '🗑️',
              variant: 'secondary',
              className: 'btn t-stu-icon-btn',
              style: 'color:#dc2626;',
              title: 'Delete Classroom',
              onclick: `handleSaDeleteClassroom('${escapeHtml(cls.id)}', '${escapeHtml(cls.name)}')`
            })
          ])
        ]);
      })) + renderSaPaginationControls({
        total: pagedCls.total,
        page: pagedCls.page,
        totalPages: pagedCls.totalPages,
        pageSize: saClassroomsPageSize,
        onPageFn: 'setSaClassroomsPage',
        onSizeFn: 'setSaClassroomsPageSize',
        label: 'classrooms'
      });

  return { listHtml, count: visible.length };
}

function renderSaClassroomsSection(allClassrooms, allEnrollments) {
  const { listHtml, count } = buildSaClassroomsGrid(allClassrooms, allEnrollments);

  const filterPills = [
    ['all', 'All'],
    ['active', '✅ Active'],
    ['archived', '📦 Archived']
  ].map(([val, lbl]) =>
    uiButton({
      label: lbl,
      variant: saClassroomStatusFilter === val ? 'primary' : 'secondary',
      onclick: `setSaClassroomStatusFilter('${val}')`,
      style: 'width:auto;height:34px;padding:0 12px;font-size:12px;font-weight:700;border-radius:99px;'
    })
  );

  const header = uiTag('div', { style: 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;' }, [
    uiTag('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;' }, [
      uiTag('h3', { id: 'sa-classrooms-heading', style: 'margin:0;font-size:16px;font-weight:800;color:var(--text-main);' }, `🏫 Classrooms (${count})`),
      uiTag('div', { style: 'display:flex;gap:6px;' }, filterPills)
    ]),
    uiInput({
      type: 'text',
      value: saClassroomSearch,
      oninput: 'setSaClassroomSearch(this.value)',
      placeholder: '🔍 Search class, code, teacher...',
      style: 'max-width:260px;height:36px;padding:0 12px;font-size:12.5px;'
    })
  ]);

  return uiTag('div', { className: 'card', style: 'padding:18px;' }, [
    header,
    uiTag('div', { id: 'sa-classrooms-list-wrap' }, listHtml)
  ]);
}

function renderSuperAdminClassroomsTab() {
  const teacherWorkspaces = getSaTeacherWorkspaces();
  const allClassrooms = typeof store.getClassrooms === 'function' ? store.getClassrooms().filter(c => c.status !== 'deleted') : [];
  const activeClassrooms = allClassrooms.filter(c => c.status !== 'archived');
  const archivedClassrooms = allClassrooms.filter(c => c.status === 'archived');
  const allEnrollments = typeof store.getAllEnrollments === 'function' ? store.getAllEnrollments() : [];
  const activeEnrollments = allEnrollments.filter(e => e.status === 'active').length;
  const instCount = typeof store.getInstitutions === 'function' ? store.getInstitutions().length : 0;

  const subTabBar = uiTag('div', { className: 'sa-subtab-bar' }, [
    uiTag('button', {
      type: 'button',
      class: `btn sa-subtab-btn ${saClassroomsSubTab === 'directory' ? 'btn-primary' : 'btn-outline-secondary'}`,
      onclick: "switchSaClassroomsSubTab('directory')"
    }, '👨‍🏫 Teachers & Classrooms'),
    uiTag('button', {
      type: 'button',
      class: `btn sa-subtab-btn ${saClassroomsSubTab === 'institutions' ? 'btn-primary' : 'btn-outline-secondary'}`,
      onclick: "switchSaClassroomsSubTab('institutions')"
    }, `🏛️ Institution Registration (${instCount})`)
  ]);

  if (saClassroomsSubTab === 'institutions') {
    return subTabBar + renderSaInstitutionRegistrationTab();
  }

  const statsGrid = uiTag('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin-bottom:20px;' }, [
    renderSaStatCard('👩‍🏫', '#eef2ff', teacherWorkspaces.length, 'Registered Teachers'),
    renderSaStatCard('🏫', '#ecfdf5', activeClassrooms.length, 'Active Classrooms'),
    renderSaStatCard('📦', '#fffbeb', archivedClassrooms.length, 'Archived Classrooms'),
    renderSaStatCard('🎓', '#f5f3ff', activeEnrollments, 'Active Enrollments')
  ]);

  return subTabBar + statsGrid + renderSaTeachersSection(teacherWorkspaces, allClassrooms, allEnrollments) + renderSaClassroomsSection(allClassrooms, allEnrollments);
}

function renderSaInstitutionDropdownItems(prefix, query = '') {
  const all = typeof store.getInstitutions === 'function' ? store.getInstitutions() : [];
  const q = (query || '').trim().toLowerCase();
  const matches = all.filter(inst => {
    if (!q) return true;
    const hay = `${inst.name || ''} ${inst.place || ''} ${inst.pincode || ''} ${inst.code || ''}`.toLowerCase();
    return hay.includes(q);
  });

  if (matches.length === 0) {
    return uiTag('div', { class: 'sa-inst-dd-empty' },
      all.length === 0
        ? 'No institutions registered yet. Add one in Institution Registration.'
        : 'No matching institution found.'
    );
  }

  return matches.map(inst =>
    uiTag('button', {
      type: 'button',
      class: 'sa-inst-dd-item',
      onclick: `selectSaInstPickerItem('${prefix}', '${escapeHtml(inst.id)}')`
    }, [
      uiTag('div', { class: 'sa-inst-dd-main' }, [
        uiTag('span', { class: 'sa-inst-dd-name' }, `🏛️ ${escapeHtml(inst.name)}`),
        uiTag('span', { class: 'sa-inst-dd-sub' }, `📍 ${escapeHtml(inst.place || '')} • ${escapeHtml(inst.pincode || '')}`)
      ]),
      uiBadge(inst.code, 'solid-indigo')
    ])
  ).join('');
}

function renderSaInstitutionPicker({ prefix, selectedInstId = '', selectedInstCode = '', selectedInstName = '', isFreelancer = false }) {
  const displayVal = selectedInstId && selectedInstCode
    ? `${selectedInstName} (${selectedInstCode})`
    : (selectedInstName || '');

  return uiTag('div', { class: 'form-group' }, [
    uiTag('label', { class: 'form-label' }, 'Institution / Freelancer *'),
    uiTag('div', { class: 'sa-inst-freelance-box' }, [
      uiTag('label', { class: 'sa-inst-freelance-lbl' }, [
        uiTag('input', {
          type: 'checkbox',
          id: `${prefix}-freelance-chk`,
          ...(isFreelancer ? { checked: true } : {}),
          onchange: `toggleSaInstPickerFreelancer('${prefix}', this.checked)`
        }),
        uiTag('span', {}, 'Freelancer (Independent Educator)')
      ])
    ]),
    uiTag('div', { id: `${prefix}-picker-wrap`, class: `sa-inst-picker-wrap${isFreelancer ? ' sa-hidden' : ''}` }, [
      uiTag('input', {
        type: 'text',
        id: `${prefix}-inst-search`,
        class: 'form-input',
        value: escapeHtml(displayVal),
        placeholder: '🔍 Search & select an Institution...',
        autocomplete: 'off',
        onfocus: `openSaInstPicker('${prefix}')`,
        oninput: `filterSaInstPicker('${prefix}', this.value)`
      }),
      uiTag('input', { type: 'hidden', id: `${prefix}-inst-id`, value: escapeHtml(selectedInstId) }),
      uiTag('input', { type: 'hidden', id: `${prefix}-inst-code`, value: escapeHtml(selectedInstCode) }),
      uiTag('input', { type: 'hidden', id: `${prefix}-inst-name`, value: escapeHtml(selectedInstName) }),
      uiTag('div', { id: `${prefix}-inst-dropdown`, class: 'sa-inst-dropdown sa-hidden' },
        renderSaInstitutionDropdownItems(prefix, '')
      )
    ]),
    uiTag('div', { id: `${prefix}-freelance-wrap`, class: `sa-inst-free-wrap${isFreelancer ? '' : ' sa-hidden'}` }, [
      uiTag('input', {
        type: 'text',
        id: `${prefix}-free-name`,
        class: 'form-input',
        value: escapeHtml(isFreelancer ? (selectedInstName || 'Freelancer') : 'Freelancer'),
        placeholder: 'e.g. Freelancer / Home Tuition'
      }),
      uiTag('small', { class: 'sa-field-note' },
        selectedInstCode && selectedInstCode.startsWith('FREE-')
          ? `Freelance ID: ${escapeHtml(selectedInstCode)}`
          : 'Auto-assigns a Freelance ID (FREE-XXXXXXXX)'
      )
    ])
  ]);
}

function openSaInstPicker(prefix) {
  const dd = document.getElementById(`${prefix}-inst-dropdown`);
  const searchEl = document.getElementById(`${prefix}-inst-search`);
  if (!dd) return;
  const instIdEl = document.getElementById(`${prefix}-inst-id`);
  const q = (instIdEl && instIdEl.value) ? '' : (searchEl ? searchEl.value : '');
  dd.innerHTML = renderSaInstitutionDropdownItems(prefix, q);
  dd.classList.remove('sa-hidden');
}

function filterSaInstPicker(prefix, value) {
  const dd = document.getElementById(`${prefix}-inst-dropdown`);
  const idEl = document.getElementById(`${prefix}-inst-id`);
  const codeEl = document.getElementById(`${prefix}-inst-code`);
  const nameEl = document.getElementById(`${prefix}-inst-name`);
  if (idEl) idEl.value = '';
  if (codeEl) codeEl.value = '';
  if (nameEl) nameEl.value = '';
  if (!dd) return;
  dd.innerHTML = renderSaInstitutionDropdownItems(prefix, value);
  dd.classList.remove('sa-hidden');
}

function selectSaInstPickerItem(prefix, instId) {
  const inst = typeof store.getInstitutionById === 'function' ? store.getInstitutionById(instId) : null;
  if (!inst) return;
  const searchEl = document.getElementById(`${prefix}-inst-search`);
  const idEl = document.getElementById(`${prefix}-inst-id`);
  const codeEl = document.getElementById(`${prefix}-inst-code`);
  const nameEl = document.getElementById(`${prefix}-inst-name`);
  const dd = document.getElementById(`${prefix}-inst-dropdown`);

  if (searchEl) searchEl.value = `${inst.name} (${inst.code})`;
  if (idEl) idEl.value = inst.id;
  if (codeEl) codeEl.value = inst.code;
  if (nameEl) nameEl.value = inst.name;
  if (dd) dd.classList.add('sa-hidden');
}

function toggleSaInstPickerFreelancer(prefix, isChecked) {
  const pickerWrap = document.getElementById(`${prefix}-picker-wrap`);
  const freeWrap = document.getElementById(`${prefix}-freelance-wrap`);
  const dd = document.getElementById(`${prefix}-inst-dropdown`);
  if (pickerWrap) pickerWrap.classList.toggle('sa-hidden', isChecked);
  if (freeWrap) freeWrap.classList.toggle('sa-hidden', !isChecked);
  if (dd) dd.classList.add('sa-hidden');
}

function openSaAddTeacherModal() {
  const bodyHtml = [
    uiFormGroup('Teacher Name *', uiInput({ id: 'sa-tch-name', required: true, placeholder: 'e.g. Deepa Teacher' })),
    renderSaInstitutionPicker({ prefix: 'sa-tch', isFreelancer: false }),
    uiFormGroup('Email (Optional)', uiInput({ id: 'sa-tch-email', type: 'email', placeholder: 'teacher@example.com' })),
    uiFormGroup('Login PIN (4 Digits) *', uiInput({ id: 'sa-tch-pin', required: true, value: '1234', maxlength: 6, placeholder: '4-digit PIN' })),
    uiTag('div', { style: 'display:flex;justify-content:flex-end;gap:8px;margin-top:16px;' }, [
      uiButton({ label: 'Cancel', variant: 'secondary', onclick: "uiCloseModal('sa-add-teacher-modal')", style: 'width:auto;' }),
      uiButton({ label: '✅ Create Teacher', type: 'submit', variant: 'primary', style: 'width:auto;' })
    ])
  ].join('');

  uiOpenModal({
    id: 'sa-add-teacher-modal',
    title: '➕ Add New Teacher Workspace',
    subtitle: 'Generates a TCH workspace code and teacher PIN login',
    bodyHtml: uiTag('form', { onsubmit: 'handleSaAddTeacherSubmit(event)' }, bodyHtml),
    maxWidth: '480px'
  });
}

function resolveSaTeacherInstSelection(prefix) {
  const isFreelancer = !!document.getElementById(`${prefix}-freelance-chk`)?.checked;
  if (isFreelancer) {
    const freeName = (document.getElementById(`${prefix}-free-name`)?.value || '').trim() || 'Freelancer';
    const existingCode = (document.getElementById(`${prefix}-inst-code`)?.value || '').trim();
    const freelanceCode = existingCode.startsWith('FREE-')
      ? existingCode
      : (typeof store.generateFreelanceCode === 'function' ? store.generateFreelanceCode() : `FREE-${Math.floor(10000000 + Math.random() * 90000000)}`);
    return {
      isFreelancer: true,
      institutionId: null,
      institutionCode: freelanceCode,
      institution: freeName
    };
  }

  const instId = (document.getElementById(`${prefix}-inst-id`)?.value || '').trim();
  const inst = instId && typeof store.getInstitutionById === 'function' ? store.getInstitutionById(instId) : null;
  if (!inst) {
    showToast('Please select an Institution from the dropdown list, or check "Freelancer".', 'warning');
    document.getElementById(`${prefix}-inst-search`)?.focus();
    openSaInstPicker(prefix);
    return null;
  }

  return {
    isFreelancer: false,
    institutionId: inst.id,
    institutionCode: inst.code,
    institution: inst.name
  };
}

function handleSaAddTeacherSubmit(e) {
  e.preventDefault();
  const teacherName = document.getElementById('sa-tch-name').value.trim();
  const email = document.getElementById('sa-tch-email').value.trim();
  const pin = document.getElementById('sa-tch-pin').value.trim() || '1234';
  if (!teacherName) return;

  const instSel = resolveSaTeacherInstSelection('sa-tch');
  if (!instSel) return;

  const res = store.createTeacherWorkspace({
    teacherName,
    institution: instSel.institution,
    institutionId: instSel.institutionId,
    institutionCode: instSel.institutionCode,
    isFreelancer: instSel.isFreelancer,
    email,
    pin
  });
  uiCloseModal('sa-add-teacher-modal');
  showToast(`👩‍🏫 Teacher "${teacherName}" created! Code: ${res.family.code}`, 'success');
  renderApp();
}

function openSaEditTeacherModal(workspaceId, userId) {
  const ws = store.getFamilyById(workspaceId);
  if (!ws) return;
  const users = store.getUsers();
  const tUser = (userId && store.getUserById(userId)) || users.find(u => u.familyId === workspaceId && u.role === 'teacher') || {};

  const isFreelancer = Boolean(ws.isFreelancer || tUser.isFreelancer);
  const currentInstId = ws.institutionId || tUser.institutionId || '';
  const matchedInst = (!isFreelancer && currentInstId && typeof store.getInstitutionById === 'function')
    ? store.getInstitutionById(currentInstId)
    : (!isFreelancer && (ws.institutionCode || tUser.institutionCode) && typeof store.getInstitutionByCode === 'function'
      ? store.getInstitutionByCode(ws.institutionCode || tUser.institutionCode)
      : null);

  const bodyHtml = [
    uiFormGroup('Teacher Name *', uiInput({ id: 'sa-ed-tch-name', required: true, value: tUser.name || ws.name || '' })),
    renderSaInstitutionPicker({
      prefix: 'sa-ed-tch',
      selectedInstId: matchedInst ? matchedInst.id : '',
      selectedInstCode: matchedInst ? matchedInst.code : (ws.institutionCode || tUser.institutionCode || ''),
      selectedInstName: matchedInst ? matchedInst.name : (ws.institution || tUser.institution || ''),
      isFreelancer
    }),
    uiFormGroup('Email', uiInput({ id: 'sa-ed-tch-email', type: 'email', value: tUser.email || ws.parentEmail || '' })),
    uiFormGroup('Teacher Login PIN *', uiInput({ id: 'sa-ed-tch-pin', required: true, maxlength: 6, value: tUser.pin || '1234' })),
    uiTag('div', { style: 'display:flex;justify-content:flex-end;gap:8px;margin-top:16px;' }, [
      uiButton({ label: 'Cancel', variant: 'secondary', onclick: "uiCloseModal('sa-edit-teacher-modal')", style: 'width:auto;' }),
      uiButton({ label: '💾 Save Changes', type: 'submit', variant: 'primary', style: 'width:auto;' })
    ])
  ].join('');

  uiOpenModal({
    id: 'sa-edit-teacher-modal',
    title: '✏️ Edit Teacher & PIN',
    subtitle: `Workspace Code: ${ws.code}`,
    bodyHtml: uiTag('form', { onsubmit: `handleSaEditTeacherSubmit(event, '${escapeHtml(ws.id)}', '${escapeHtml(tUser.id || '')}')` }, bodyHtml),
    maxWidth: '480px'
  });
}

function handleSaEditTeacherSubmit(e, workspaceId, userId) {
  e.preventDefault();
  const teacherName = document.getElementById('sa-ed-tch-name').value.trim();
  const email = document.getElementById('sa-ed-tch-email').value.trim();
  const pin = document.getElementById('sa-ed-tch-pin').value.trim() || '1234';
  if (!teacherName) return;

  const instSel = resolveSaTeacherInstSelection('sa-ed-tch');
  if (!instSel) return;

  store.updateFamily(workspaceId, {
    name: instSel.institution || `${teacherName}'s Classes`,
    institution: instSel.institution,
    institutionId: instSel.institutionId,
    institutionCode: instSel.institutionCode,
    isFreelancer: instSel.isFreelancer,
    parentEmail: email || null
  });
  if (userId) {
    store.updateUser(userId, {
      name: teacherName,
      institution: instSel.institution,
      institutionId: instSel.institutionId,
      institutionCode: instSel.institutionCode,
      isFreelancer: instSel.isFreelancer,
      email: email || null,
      pin
    });
    if (typeof store.getClassrooms === 'function' && typeof store.updateClassroom === 'function') {
      store.getClassrooms()
        .filter(c => c.teacherId === userId && c.status !== 'deleted')
        .forEach(c => store.updateClassroom(c.id, {
          institution: instSel.institution,
          institutionId: instSel.institutionId,
          institutionCode: instSel.institutionCode,
          isFreelancer: instSel.isFreelancer
        }));
    }
  }
  uiCloseModal('sa-edit-teacher-modal');
  showToast('Teacher profile & PIN updated! ✅', 'success');
  renderApp();
}

function handleSaDeleteTeacher(workspaceId, teacherName) {
  showConfirmDialog({
    title: 'Delete Teacher Workspace?',
    message: `Permanently delete "${teacherName}" and their classrooms?`,
    icon: '🗑️',
    confirmText: 'Delete Teacher',
    isDanger: true,
    onConfirm: () => {
      const users = store.getUsersForFamily(workspaceId);
      const userIds = new Set(users.map(u => u.id));
      if (typeof store.setInstitutionAdmin === 'function') {
        users.forEach(u => {
          if (u.isInstitutionAdmin && u.adminInstitutionId) {
            store.setInstitutionAdmin(u.adminInstitutionId, u.id, false);
          }
        });
      }
      if (typeof store.getClassrooms === 'function' && typeof store.deleteClassroom === 'function') {
        store.getClassrooms().filter(c => userIds.has(c.teacherId)).forEach(c => store.deleteClassroom(c.id));
      }
      store.deleteFamily(workspaceId);
      showToast(`Teacher "${teacherName}" deleted.`, 'info');
      renderApp();
    }
  });
}

function openSaEditClassroomModal(classroomId) {
  const cls = store.getClassroomById(classroomId);
  if (!cls) return;

  const tUser = cls.teacherId && typeof store.getUserById === 'function' ? store.getUserById(cls.teacherId) : null;
  const isFreelancer = cls.isFreelancer !== undefined
    ? Boolean(cls.isFreelancer)
    : Boolean(tUser && tUser.isFreelancer);
  const instId = cls.institutionId || (tUser && tUser.institutionId) || '';
  const instCode = cls.institutionCode || (tUser && tUser.institutionCode) || '';
  const matchedInst = (!isFreelancer && instId && typeof store.getInstitutionById === 'function')
    ? store.getInstitutionById(instId)
    : (!isFreelancer && instCode && typeof store.getInstitutionByCode === 'function'
      ? store.getInstitutionByCode(instCode)
      : null);

  const bodyHtml = [
    uiFormGroup('Classroom Name *', uiInput({ id: 'sa-cls-name', required: true, value: cls.name || '' })),
    renderSaInstitutionPicker({
      prefix: 'sa-cls',
      selectedInstId: matchedInst ? matchedInst.id : '',
      selectedInstCode: matchedInst ? matchedInst.code : instCode,
      selectedInstName: matchedInst ? matchedInst.name : (cls.institution || ''),
      isFreelancer
    }),
    uiFormGroup('Subject', uiInput({ id: 'sa-cls-subj', value: cls.subject || 'General' })),
    uiFormGroup('Description', uiInput({ id: 'sa-cls-desc', value: cls.description || '' })),
    uiTag('div', { style: 'display:flex;justify-content:flex-end;gap:8px;margin-top:16px;' }, [
      uiButton({ label: 'Cancel', variant: 'secondary', onclick: "uiCloseModal('sa-edit-classroom-modal')", style: 'width:auto;' }),
      uiButton({ label: '💾 Save Classroom', type: 'submit', variant: 'primary', style: 'width:auto;' })
    ])
  ].join('');

  uiOpenModal({
    id: 'sa-edit-classroom-modal',
    title: '✏️ Edit Classroom',
    subtitle: `Join Code: ${cls.code}`,
    bodyHtml: uiTag('form', { onsubmit: `handleSaEditClassroomSubmit(event, '${escapeHtml(cls.id)}')` }, bodyHtml),
    maxWidth: '480px'
  });
}

function handleSaEditClassroomSubmit(e, classroomId) {
  e.preventDefault();
  const name = document.getElementById('sa-cls-name').value.trim();
  const subject = document.getElementById('sa-cls-subj').value.trim() || 'General';
  const description = document.getElementById('sa-cls-desc').value.trim();
  if (!name) return;

  const instSel = resolveSaTeacherInstSelection('sa-cls');
  if (!instSel) return;

  store.updateClassroom(classroomId, {
    name,
    institution: instSel.institution,
    institutionId: instSel.institutionId,
    institutionCode: instSel.institutionCode,
    isFreelancer: instSel.isFreelancer,
    subject,
    description
  });
  uiCloseModal('sa-edit-classroom-modal');
  showToast('Classroom updated! ✅', 'success');
  renderApp();
}

function handleSaToggleArchiveClassroom(classroomId, currentlyArchived) {
  if (currentlyArchived) {
    store.restoreClassroom(classroomId);
    showToast('♻️ Classroom restored to Active.', 'success');
  } else {
    store.archiveClassroom(classroomId);
    showToast('📦 Classroom archived.', 'info');
  }
  renderApp();
}

function handleSaDeleteClassroom(classroomId, classroomName) {
  showConfirmDialog({
    title: 'Delete Classroom?',
    message: `Permanently delete classroom "${classroomName}"?`,
    icon: '🗑️',
    confirmText: 'Delete Classroom',
    isDanger: true,
    onConfirm: () => {
      store.deleteClassroom(classroomId);
      showToast(`Classroom "${classroomName}" deleted.`, 'info');
      renderApp();
    }
  });
}

function openSaClassroomStudentsModal(classroomId) {
  const cls = store.getClassroomById(classroomId);
  if (!cls) return;
  const enrollments = store.getClassroomEnrollments(cls.id);

  const bodyHtml = enrollments.length === 0
    ? uiEmptyState('No students enrolled or pending in this classroom.')
    : uiTag('div', { style: 'display:flex;flex-direction:column;gap:8px;max-height:360px;overflow-y:auto;' }, enrollments.map(enr => {
        const isPending = enr.status === 'pending';
        const actions = [
          isPending ? uiButton({
            label: '✓ Approve',
            variant: 'primary',
            onclick: `store.approveEnrollment('${escapeHtml(enr.id)}'); openSaClassroomStudentsModal('${escapeHtml(cls.id)}'); renderApp();`,
            style: 'width:auto;padding:4px 10px;font-size:11.5px;'
          }) : '',
          uiButton({
            label: '🚪 Remove',
            variant: 'secondary',
            onclick: `store.rejectOrRemoveEnrollment('${escapeHtml(enr.id)}'); openSaClassroomStudentsModal('${escapeHtml(cls.id)}'); renderApp();`,
            style: 'width:auto;padding:4px 10px;font-size:11.5px;color:#dc2626;'
          })
        ].join('');

        return uiTag('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:8px;padding:9px 12px;border-radius:10px;border:1px solid var(--border-color);background:var(--bg-surface-alt);' }, [
          uiTag('div', {}, [
            uiTag('div', { style: 'font-size:13.5px;font-weight:800;color:var(--text-main);' }, `${escapeHtml(enr.studentName || 'Student')} ${isPending ? uiBadge('⏳ Pending', 'solid-amber') : uiBadge('✅ Active', 'emerald')}`),
            uiTag('div', { style: 'font-size:11.5px;color:var(--text-muted);' }, `Parent: ${escapeHtml(enr.parentName || 'Parent')}`)
          ]),
          uiTag('div', { style: 'display:flex;gap:6px;' }, actions)
        ]);
      }));

  uiOpenModal({
    id: 'sa-classroom-students-modal',
    title: `👥 Students — ${cls.name}`,
    subtitle: `${cls.code} • ${enrollments.length} Total Record(s)`,
    bodyHtml,
    maxWidth: '520px'
  });
}
