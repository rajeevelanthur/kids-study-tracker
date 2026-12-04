/**
 * Kids Study Tracker - Parent Modals (Child Profile, Task Edit/Approval, Settings)
 * Function-oriented UI built with ui-kit.js
 */

// ==========================================
// ADMIN EDIT TASK MODAL
// ==========================================
function openEditTaskModal(taskId) {
  const task = store.getTaskById(taskId);
  if (!task) {
    showToast('Task not found.', 'error');
    return;
  }
  const child = store.getUserById(task.childId) || { grade: 7 };
  const subjects = store.getSubjectsForGrade(child.grade, child.syllabus);
  const categories = store.getCategories();

  const subjectOpts = subjects.map((s, idx) =>
    uiTag('option', { value: idx, selected: s.name === task.subjectName }, `${s.icon || '📚'} ${escapeHtml(s.name)}`)
  );
  const categoryOpts = categories.map(c =>
    uiTag('option', {
      value: c.id,
      'data-pts': c.defaultPoints,
      selected: c.id === task.taskType
    }, `${c.icon || '🏷️'} ${escapeHtml(c.label)} (Default: ${c.defaultPoints} pts)`)
  );

  const bodyHtml = [
    uiFormGroup('Task Date', uiInput({ type: 'date', name: 'taskDate', value: task.date, required: true })),
    uiFormGroup('Subject', uiTag('select', { name: 'subjectIndex', className: 'form-select', required: true }, subjectOpts)),
    uiFormGroup('Task Category', uiTag('select', {
      name: 'taskType',
      className: 'form-select',
      required: true,
      onchange: "handleTaskTypeChange(this, 'edit-task-points-input')"
    }, categoryOpts)),
    uiFormGroup('Task Priority', uiTaskPrioritySelect({
      id: 'edit-task-priority-input',
      name: 'priority',
      value: task.priority || 'medium'
    })),
    uiFormGroup('Task Instructions / Details', uiTag('textarea', {
      name: 'title',
      className: 'form-textarea',
      rows: 3,
      required: true
    }, escapeHtml(task.title))),
    uiFormGroup('Reward Points (Editable)', uiInput({
      type: 'number',
      id: 'edit-task-points-input',
      name: 'points',
      value: task.points,
      min: 1,
      max: 100,
      required: true
    })),
    uiTag('div', { style: 'display: flex; gap: 10px; margin-top: 20px;' }, [
      uiButton({ label: '💾 Save Changes', type: 'submit', variant: 'primary' }),
      uiButton({
        label: 'Cancel',
        variant: '',
        onclick: "closeModal('edit-task-modal')",
        style: 'background: var(--slate-200); color: var(--slate-700); width: auto;'
      })
    ])
  ].join('');

  showModal(uiFormModal({
    id: 'edit-task-modal',
    title: '✏️ Edit Active Task',
    onsubmit: `handleSaveEditedTask(event, '${task.id}')`,
    bodyHtml
  }));
}

function handleSaveEditedTask(e, taskId) {
  e.preventDefault();
  const form = e.target;
  const task = store.getTaskById(taskId);
  if (!task) return;
  const child = store.getUserById(task.childId) || { grade: 7 };
  const subjects = store.getSubjectsForGrade(child.grade, child.syllabus);
  const categories = store.getCategories();

  const subject = subjects[parseInt(form.subjectIndex.value, 10)] || { name: task.subjectName, icon: task.subjectIcon };
  const cat = categories.find(c => c.id === form.taskType.value) || { id: task.taskType, label: task.taskTypeName };

  store.updateTask(taskId, {
    date: form.taskDate.value,
    subjectName: subject.name,
    subjectIcon: subject.icon,
    taskType: cat.id,
    taskTypeName: cat.label,
    priority: normalizeTaskPriority(form.priority ? form.priority.value : task.priority),
    title: form.title.value.trim(),
    points: parseInt(form.points.value, 10) || 10
  });
  closeModal('edit-task-modal');
  showToast('Task updated successfully! ✅', 'success');
  renderApp();
}

// ==========================================
// BOTTOM SHEET CHILD PROFILE SWITCHER
// ==========================================
function getChildSwitcherMetaText(c) {
  let subtitleText = `⭐ ${c.totalPoints || c.weeklyPoints || 0} pts`;
  if (typeof getChildWeeklyTaskData !== 'function') return subtitleText;

  const tData = getChildWeeklyTaskData(c.id);
  const submitted = tData.submittedTasks || [];
  const allT = tData.allTasks || [];
  const todayStr = typeof TODAY_STR !== 'undefined' ? TODAY_STR : (typeof getFormattedDate === 'function' ? getFormattedDate() : new Date().toISOString().split('T')[0]);
  const todayT = allT.filter(t => t.date === todayStr);
  const todayPending = todayT.filter(t => t.status !== 'completed');
  const pts = c.weeklyPoints || c.totalPoints || 0;

  if (submitted.length > 0) {
    return `🔔 ${submitted.length} task${submitted.length > 1 ? 's' : ''} needs review • ⭐ ${pts} pts`;
  }
  if (todayPending.length > 0) {
    return `⏳ ${todayPending.length} pending today • ⭐ ${pts} pts`;
  }
  if (todayT.length > 0) {
    return `✓ All ${todayT.length} tasks done today 🎉 • ⭐ ${pts} pts`;
  }
  return `No tasks scheduled today • ⭐ ${pts} pts`;
}

function openChildSwitcherSheet() {
  const children = store.getChildren() || [];
  const currentChild = children.find(c => c.id === activeChildId) || (children.length > 0 ? children[0] : null);

  const studentItems = children.map(c => {
    const isSelected = c.id === (currentChild ? currentChild.id : '');
    const left = uiTag('div', { className: 'bottom-sheet-student-left' }, [
      uiTag('div', { className: 'bottom-sheet-student-avatar' }, c.avatar || '🧒'),
      uiTag('div', { className: 'bottom-sheet-student-info' }, [
        uiTag('div', { className: 'bottom-sheet-student-name-row' }, [
          uiTag('span', { className: 'bottom-sheet-student-name' }, escapeHtml(c.name)),
          uiTag('span', { className: 'bottom-sheet-grade-badge' }, getGradeLabel(c.grade)),
          uiTag('span', { className: 'bottom-sheet-board-badge' }, c.syllabus && c.syllabus.includes('CBSE') ? 'CBSE' : 'Kerala')
        ]),
        uiTag('div', { className: 'bottom-sheet-student-meta' }, escapeHtml(getChildSwitcherMetaText(c)))
      ])
    ]);
    const rightBadge = isSelected
      ? uiTag('span', { className: 'bottom-sheet-active-badge' }, '✓ Active')
      : uiTag('span', { className: 'bottom-sheet-select-btn' }, 'Select');

    return uiTag('div', {
      className: `bottom-sheet-student-item ${isSelected ? 'active-item' : ''}`,
      onclick: `switchChildFromSheet('${c.id}')`,
      role: 'button',
      tabindex: 0
    }, [left, rightBadge]);
  });

  const modalHtml = uiTag('div', {
    className: 'modal-overlay sheet-overlay',
    id: 'child-switcher-sheet-modal',
    onclick: "closeModalOnOutsideClick(event, 'child-switcher-sheet-modal')"
  }, uiTag('div', { className: 'bottom-sheet-card', onclick: 'event.stopPropagation()' }, [
    uiTag('div', { className: 'bottom-sheet-drag-handle' }),
    uiTag('div', { className: 'bottom-sheet-header' }, [
      uiTag('div', { className: 'bottom-sheet-header-left' }, [
        uiTag('h3', { className: 'bottom-sheet-title' }, 'Switch Student Profile'),
        uiTag('p', { className: 'bottom-sheet-subtitle' }, 'Select a child to view daily tasks and progress')
      ]),
      uiTag('button', {
        type: 'button',
        className: 'bottom-sheet-close',
        onclick: "closeModal('child-switcher-sheet-modal')",
        title: 'Close'
      }, '✕')
    ]),
    uiTag('div', { className: 'bottom-sheet-students-list' }, studentItems),
    uiTag('div', { className: 'bottom-sheet-footer' },
      (() => {
        const cur = store.getCurrentUser();
        const q = (cur && typeof store.canAddStudentToFamily === 'function')
          ? store.canAddStudentToFamily(cur.familyId)
          : { allowed: true, currentCount: children.length, maxLimit: 5 };
        return uiTag('button', {
          type: 'button',
          className: 'btn-sheet-add-child',
          onclick: "closeModal('child-switcher-sheet-modal'); openAddChildModal();"
        }, [
          uiTag('span', {}, q.allowed ? '➕' : '🔒'),
          ' ',
          uiTag('span', {}, q.allowed
            ? `Add New Child Profile (${q.currentCount}/${q.maxLimit})`
            : `Student Limit Reached (${q.currentCount}/${q.maxLimit})`)
        ]);
      })()
    )
  ]));

  let container = document.getElementById('modal-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'modal-container';
    document.body.appendChild(container);
  }
  container.innerHTML = modalHtml;
}

function switchChildFromSheet(childId) {
  closeModal('child-switcher-sheet-modal');
  selectChild(childId);
}

// ==========================================
// ADMIN ADD & EDIT CHILD PROFILE MODALS
// ==========================================
function buildChildProfileFormFields(child = null) {
  const isEdit = Boolean(child);
  const isCbse = isEdit && child.syllabus && child.syllabus.includes('CBSE');
  const defaultPin = isEdit ? (child.pin || '1234') : ((typeof CURRENT_ENV_KEY !== 'undefined' && CURRENT_ENV_KEY === 'demo') ? '1234' : '');

  const gradeOptions = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(g => ({
    value: g,
    label: getGradeLabel(g)
  }));
  const syllabusOptions = [
    { value: 'Kerala State Syllabus', label: '🌴 Kerala State Syllabus' },
    { value: 'CBSE', label: '🏛️ CBSE (Central Board)' }
  ];
  const avatarOptions = [
    { value: '👦', label: '👦 Boy' },
    { value: '👧', label: '👧 Girl' },
    { value: '🧒', label: '🧒 Student' },
    { value: '⭐', label: '⭐ Star' },
    { value: '🚀', label: '🚀 Rocket' }
  ];

  return [
    uiFormGroup('Full Name', uiInput({
      type: 'text',
      name: 'name',
      value: isEdit ? child.name : '',
      placeholder: isEdit ? undefined : 'e.g. Rahul, Meera',
      required: true,
      autofocus: !isEdit
    })),
    uiFormGroup('Class / Standard (Classes 1 to 12 / Plus Two)', uiSelect({
      name: 'grade',
      options: gradeOptions,
      value: isEdit ? child.grade : 5,
      required: true
    })),
    uiFormGroup('Curriculum / Syllabus Board', uiSelect({
      name: 'syllabus',
      options: syllabusOptions,
      value: isCbse ? 'CBSE' : 'Kerala State Syllabus',
      required: true
    })),
    uiFormGroup('Avatar', uiSelect({
      name: 'avatar',
      options: avatarOptions,
      value: isEdit ? child.avatar : '🧒'
    })),
    uiFormGroup('4-digit PIN', uiInput({
      type: 'text',
      name: 'pin',
      value: defaultPin,
      placeholder: isEdit ? undefined : 'e.g. 1234',
      maxlength: 4,
      required: true
    }))
  ].join('');
}

function openAddChildModal() {
  const cur = store.getCurrentUser();
  const familyId = cur ? cur.familyId : 'fam_101';
  if (typeof store.canAddStudentToFamily === 'function') {
    const quota = store.canAddStudentToFamily(familyId);
    if (!quota.allowed) {
      showToast(`Maximum ${quota.maxLimit} student profiles allowed per family (${quota.currentCount}/${quota.maxLimit}).`, 'warning');
      return;
    }
  }

  const bodyHtml = buildChildProfileFormFields(null) + uiTag('div', { style: 'display: flex; gap: 10px; margin-top: 20px;' }, [
    uiButton({ label: '✨ Add Student', type: 'submit', variant: 'primary', style: 'flex: 1;' }),
    uiButton({ label: 'Cancel', variant: 'outline-secondary', onclick: "closeModal('add-child-modal')" })
  ]);

  const modalHtml = uiFormModal({
    id: 'add-child-modal',
    title: '➕ Add Student Profile',
    onsubmit: 'handleSaveNewChild(event)',
    bodyHtml
  });

  const container = document.getElementById('modal-container') || document.body;
  const temp = document.createElement('div');
  temp.innerHTML = modalHtml;
  container.appendChild(temp.firstElementChild);
}

function handleSaveNewChild(e) {
  e.preventDefault();
  const form = e.target;
  const name = form.name.value.trim();
  const grade = parseInt(form.grade.value, 10);
  const syllabus = form.syllabus ? form.syllabus.value : 'Kerala State Syllabus';
  const avatar = form.avatar.value;
  const pin = form.pin.value.trim() || '1234';
  const cur = store.getCurrentUser();
  const familyId = cur ? cur.familyId : 'fam_101';

  const newChild = {
    id: 'user_' + Date.now(),
    familyId,
    name,
    role: 'child',
    grade,
    syllabus,
    avatar,
    pin,
    weeklyPoints: 0,
    totalPoints: 0
  };

  const created = store.addUser(newChild);
  if (!created) {
    const limit = typeof store.getFamilyStudentLimit === 'function' ? store.getFamilyStudentLimit() : 5;
    showToast(`Maximum ${limit} student profiles allowed per family.`, 'warning');
    return;
  }
  store.saveRewardGoal(newChild.id, 'Weekend Treat & Prize 🎬🍿', 100);
  activeChildId = newChild.id;

  closeModal('add-child-modal');
  showToast(`Student profile "${name}" (${syllabus.includes('CBSE') ? 'CBSE' : 'Kerala State'}) added! 🎉`, 'success');
  renderApp();
}

function openEditChildModal(childId) {
  const child = store.getUserById(childId);
  if (!child) {
    showToast('Child profile not found.', 'error');
    return;
  }

  const bodyHtml = buildChildProfileFormFields(child) + uiTag('div', { style: 'display: flex; gap: 10px; margin-top: 20px;' }, [
    uiButton({ label: '💾 Save Changes', type: 'submit', variant: 'primary' }),
    uiButton({
      label: '🗑️ Delete Profile',
      variant: 'outline-danger',
      onclick: `handleDeleteChildProfile('${child.id}', '${escapeHtml(child.name)}')`
    })
  ]);

  showModal(uiFormModal({
    id: 'edit-child-modal',
    title: `✏️ Edit Profile: ${child.name}`,
    onsubmit: `handleSaveEditedChild(event, '${child.id}')`,
    bodyHtml
  }));
}

function handleSaveEditedChild(e, childId) {
  e.preventDefault();
  const form = e.target;
  store.updateUser(childId, {
    name: form.name.value.trim(),
    grade: parseInt(form.grade.value, 10),
    syllabus: form.syllabus ? form.syllabus.value : 'Kerala State Syllabus',
    avatar: form.avatar.value,
    pin: form.pin.value.trim()
  });
  closeModal('edit-child-modal');
  showToast('Profile updated successfully! ✅', 'success');
  renderApp();
}

function handleDeleteChildProfile(childId, childName) {
  showConfirmDialog({
    title: 'Delete Child Profile?',
    message: `Are you sure you want to permanently delete profile "${childName}" and all associated study tasks? This action cannot be undone.`,
    icon: '⚠️',
    confirmText: 'Delete Profile',
    isDanger: true,
    onConfirm: () => {
      store.deleteUser(childId);
      activeChildId = null;
      closeModal('edit-child-modal');
      showToast(`Profile "${childName}" was deleted.`, 'info');
      renderApp();
    }
  });
}

// ==========================================
// IN-APP SUBJECT MODALS & HANDLERS
// ==========================================
function buildSubjectFormFields({ nameLabel, nameValue = '', iconValue = '📚', showHint = false }) {
  const iconControl = uiInput({ type: 'text', name: 'icon', value: iconValue, style: 'font-size: 18px;', required: true }) +
    (showHint ? uiTag('small', { style: 'color: var(--text-muted); font-size: 11px;' }, 'Pick an emoji icon like 📖, 🔬, 📐, ✍️, 🎨, 💻') : '');

  return [
    uiFormGroup(nameLabel, uiInput({
      type: 'text',
      name: 'name',
      value: nameValue,
      placeholder: nameValue ? undefined : 'e.g. Sanskrit, Coding, Environmental Studies',
      required: true,
      autofocus: true
    })),
    uiFormGroup('Icon / Emoji', iconControl)
  ].join('');
}

function openAddSubjectModal(grade, syllabusType = 'kerala') {
  const boardName = syllabusType === 'cbse' ? 'CBSE' : 'Kerala State';
  const bodyHtml = buildSubjectFormFields({ nameLabel: 'Subject Name', showHint: true }) +
    uiTag('div', { style: 'display: flex; gap: 10px; justify-content: flex-end; margin-top: 18px;' }, [
      uiButton({ label: 'Cancel', variant: '', onclick: "closeModal('add-subject-modal')", style: 'background: var(--slate-200); color: var(--slate-700); width: auto;' }),
      uiButton({ label: '➕ Add Subject', type: 'submit', variant: 'primary', style: 'width: auto;' })
    ]);

  showModal(uiFormModal({
    id: 'add-subject-modal',
    title: `➕ Add Subject (${boardName} Class ${grade})`,
    onsubmit: `handleSaveNewSubject(event, ${grade}, '${syllabusType}')`,
    maxWidth: '440px',
    bodyHtml
  }));
}

function handleSaveNewSubject(e, grade, syllabusType = 'kerala') {
  e.preventDefault();
  const form = e.target;
  const name = form.name.value.trim();
  const icon = form.icon.value.trim() || '📚';
  if (!name) return;

  store.addSubject(grade, { id: 'sub_' + Date.now(), name, icon, color: '#4f46e5' }, syllabusType);
  closeModal('add-subject-modal');
  showToast(`Subject "${name}" added to Class ${grade}! ✅`);
  renderApp();
}

function openEditSubjectModal(grade, subjectId, syllabusType = 'kerala') {
  const subjects = store.getSubjectsForGrade(grade, syllabusType);
  const subj = subjects.find(s => s.id === subjectId);
  if (!subj) return;

  const bodyHtml = buildSubjectFormFields({
    nameLabel: `Subject Name (Class ${grade})`,
    nameValue: subj.name,
    iconValue: subj.icon || '📚'
  }) + uiTag('div', { style: 'display: flex; gap: 10px; justify-content: flex-end; margin-top: 18px;' }, [
    uiButton({ label: 'Cancel', variant: '', onclick: "closeModal('edit-subject-modal')", style: 'background: var(--slate-200); color: var(--slate-700); width: auto;' }),
    uiButton({ label: '💾 Save Changes', type: 'submit', variant: 'primary', style: 'width: auto;' })
  ]);

  showModal(uiFormModal({
    id: 'edit-subject-modal',
    title: `✏️ Edit Subject: ${subj.name}`,
    onsubmit: `handleSaveEditedSubject(event, ${grade}, '${subj.id}', '${syllabusType}')`,
    maxWidth: '440px',
    bodyHtml
  }));
}

function handleSaveEditedSubject(e, grade, subjectId, syllabusType = 'kerala') {
  e.preventDefault();
  const form = e.target;
  const name = form.name.value.trim();
  const icon = form.icon.value.trim() || '📚';
  if (!name) return;

  store.updateSubject(grade, subjectId, { name, icon }, syllabusType);
  closeModal('edit-subject-modal');
  showToast(`Subject "${name}" updated! ✅`);
  renderApp();
}

function handleDeleteSubject(grade, subjectId, syllabusType = 'kerala') {
  const subjects = store.getSubjectsForGrade(grade, syllabusType);
  const subj = subjects.find(s => s.id === subjectId);
  const name = subj ? subj.name : 'this subject';

  showConfirmDialog({
    title: 'Delete Subject?',
    message: `Are you sure you want to remove "${name}" from Class ${grade} curriculum?`,
    icon: '🗑️',
    confirmText: 'Delete Subject',
    isDanger: true,
    onConfirm: () => {
      store.deleteSubject(grade, subjectId, syllabusType);
      showToast(`Subject "${name}" deleted from Class ${grade}.`, 'info');
      renderApp();
    }
  });
}

function handleResetSubjectsForGrade(grade, syllabusType = 'kerala') {
  const boardName = syllabusType === 'cbse' ? 'CBSE' : 'Kerala State Syllabus';
  showConfirmDialog({
    title: `Reset ${boardName} Class ${grade} Subjects?`,
    message: `This will reset all subjects for Class ${grade} back to the official default ${boardName} catalog. Custom added subjects for this class will be cleared.`,
    icon: '🔄',
    confirmText: 'Reset to Defaults',
    isDanger: true,
    onConfirm: () => {
      store.resetSubjectsForGrade(grade, syllabusType);
      showToast(`Class ${grade} (${boardName}) subjects reset to defaults! 🔄`);
      renderApp();
    }
  });
}

// ==========================================
// IN-APP CATEGORY MODALS & HANDLERS
// ==========================================
function buildCategoryFormFields(cat = null) {
  const isEdit = Boolean(cat);
  const pointsControl = uiInput({
    type: 'number',
    name: 'points',
    min: 1,
    max: 100,
    value: isEdit ? (cat.defaultPoints || 10) : 10,
    required: true
  }) + uiTag('small', { style: 'color: var(--text-muted); font-size: 11px;' }, 'Points awarded for completing tasks in this category');

  return [
    uiFormGroup('Category Name', uiInput({
      type: 'text',
      name: 'label',
      value: isEdit ? cat.label : '',
      placeholder: isEdit ? undefined : 'e.g. Handwriting, Project, Spell Bee, Quran',
      required: true,
      autofocus: true
    })),
    uiFormGroup('Default Reward Points', pointsControl),
    uiFormGroup('Icon / Emoji', uiInput({
      type: 'text',
      name: 'icon',
      value: isEdit ? (cat.icon || '🏷️') : '🏷️',
      style: 'font-size: 18px;',
      required: true
    }))
  ].join('');
}

function openAddCategoryModal() {
  const bodyHtml = buildCategoryFormFields(null) + uiTag('div', { style: 'display: flex; gap: 10px; justify-content: flex-end; margin-top: 18px;' }, [
    uiButton({ label: 'Cancel', variant: '', onclick: "closeModal('add-category-modal')", style: 'background: var(--slate-200); color: var(--slate-700); width: auto;' }),
    uiButton({ label: '➕ Add Category', type: 'submit', variant: 'primary', style: 'width: auto;' })
  ]);

  showModal(uiFormModal({
    id: 'add-category-modal',
    title: '➕ Add Task Category',
    onsubmit: 'handleSaveNewCategory(event)',
    maxWidth: '440px',
    bodyHtml
  }));
}

function handleSaveNewCategory(e) {
  e.preventDefault();
  const form = e.target;
  const label = form.label.value.trim();
  const defaultPoints = parseInt(form.points.value, 10) || 10;
  const icon = form.icon.value.trim() || '🏷️';
  if (!label) return;

  store.addCategory({ id: 'cat_' + Date.now(), label, icon, defaultPoints });
  closeModal('add-category-modal');
  showToast(`Category "${label}" added! ✅`);
  renderApp();
}

function openEditCategoryModal(id) {
  const cat = store.getCategories().find(c => c.id === id);
  if (!cat) return;

  const bodyHtml = buildCategoryFormFields(cat) + uiTag('div', { style: 'display: flex; gap: 10px; justify-content: flex-end; margin-top: 18px;' }, [
    uiButton({ label: 'Cancel', variant: '', onclick: "closeModal('edit-category-modal')", style: 'background: var(--slate-200); color: var(--slate-700); width: auto;' }),
    uiButton({ label: '💾 Save Changes', type: 'submit', variant: 'primary', style: 'width: auto;' })
  ]);

  showModal(uiFormModal({
    id: 'edit-category-modal',
    title: `✏️ Edit Category: ${cat.label}`,
    onsubmit: `handleSaveEditedCategory(event, '${cat.id}')`,
    maxWidth: '440px',
    bodyHtml
  }));
}

function handleSaveEditedCategory(e, id) {
  e.preventDefault();
  const form = e.target;
  const label = form.label.value.trim();
  const defaultPoints = parseInt(form.points.value, 10) || 10;
  const icon = form.icon.value.trim() || '🏷️';
  if (!label) return;

  store.updateCategory(id, { label, defaultPoints, icon });
  closeModal('edit-category-modal');
  showToast(`Category "${label}" updated! ✅`);
  renderApp();
}

function handleDeleteCategory(id) {
  const cat = store.getCategories().find(c => c.id === id);
  const label = cat ? cat.label : 'this category';

  showConfirmDialog({
    title: 'Delete Category?',
    message: `Are you sure you want to delete category "${label}"?`,
    icon: '🗑️',
    confirmText: 'Delete Category',
    isDanger: true,
    onConfirm: () => {
      store.deleteCategory(id);
      showToast(`Category "${label}" deleted.`, 'info');
      renderApp();
    }
  });
}

function handleResetCategories() {
  showConfirmDialog({
    title: 'Reset Categories?',
    message: 'Reset all task categories back to the default catalog (Homework, Project, Revision, Reading, Extracurricular)?',
    icon: '🔄',
    confirmText: 'Reset to Defaults',
    isDanger: true,
    onConfirm: () => {
      store.resetCategories();
      showToast('Task categories reset to defaults.', 'info');
      renderApp();
    }
  });
}

// ==========================================
// PARENT TASK APPROVAL MODAL & STICKERS
// ==========================================
const ENCOURAGEMENT_STICKERS = [
  { icon: '⭐', label: 'Star Student!' },
  { icon: '🚀', label: 'Super Fast!' },
  { icon: '✍️', label: 'Neat Work!' },
  { icon: '💯', label: '100% Perfect!' },
  { icon: '🧠', label: 'Brilliant!' },
  { icon: '🏆', label: 'Champion!' }
];

const QUICK_REMARK_TEMPLATES = [
  'Excellent handwriting! ⭐',
  'Super fast and focused! 🚀',
  'Very neat and accurate work! ✍️',
  'Proud of your effort! Keep it up! 🌟',
  'Great job finishing on time! 👏'
];

function handleParentApproveTask(taskId) {
  openParentApproveModal(taskId);
}

function openParentApproveModal(taskId) {
  const task = store.getTaskById(taskId);
  if (!task) return;
  if (task.source === 'classroom') {
    if (typeof showToast === 'function') showToast('Classroom tasks can only be approved by the Teacher.', 'warning');
    return;
  }
  const child = store.getUserById(task.childId) || { name: 'Student' };

  const headerHtml = uiTag('div', { className: 'modal-header', style: 'border-bottom: 1px solid var(--border-color); padding-bottom: 12px;' }, [
    uiTag('div', { style: 'display: flex; align-items: center; gap: 8px;' }, [
      uiTag('span', { style: 'font-size: 26px;' }, '⭐'),
      uiTag('div', {}, [
        uiTag('h3', { className: 'modal-title', style: 'margin: 0; font-size: 17px; font-weight: 800;' }, 'Approve Task & Send Sticker'),
        uiTag('span', { style: 'font-size: 12px; color: var(--text-muted); font-weight: 600;' }, `For ${escapeHtml(child.name)}`)
      ])
    ]),
    uiTag('button', { type: 'button', className: 'modal-close', onclick: "closeModal('parent-approve-modal')" }, '✕')
  ]);

  const preFormHtml = uiTag('div', { style: 'background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 12px 14px; margin: 14px 0;' }, [
    uiTag('div', { style: 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;' }, [
      uiTag('span', { style: 'font-size: 12px; font-weight: 700; color: var(--primary);' }, escapeHtml(task.subjectName)),
      uiTag('span', { className: 'task-points-pill', style: 'font-size: 12px; font-weight: 700;' }, `+${task.points} Points`)
    ]),
    uiTag('div', { style: 'font-size: 14px; font-weight: 700; color: var(--text-main);' }, escapeHtml(task.title))
  ]);

  const stickerCards = ENCOURAGEMENT_STICKERS.map((s, idx) =>
    uiTag('div', {
      className: 'sticker-select-card',
      id: `sticker-opt-${idx}`,
      onclick: `selectApprovalSticker('${s.icon}', '${s.label}', ${idx})`,
      style: `cursor: pointer; border: 2px solid ${idx === 0 ? 'var(--primary)' : 'var(--border-color)'}; background: ${idx === 0 ? 'rgba(79, 70, 229, 0.08)' : 'var(--bg-surface)'}; border-radius: var(--radius-sm); padding: 8px 6px; text-align: center; transition: all 0.15s ease;`
    }, [
      uiTag('div', { style: 'font-size: 26px; line-height: 1; margin-bottom: 4px;' }, s.icon),
      uiTag('div', { style: 'font-size: 11px; font-weight: 700; color: var(--text-main); line-height: 1.2;' }, escapeHtml(s.label))
    ])
  );

  const stickerSection = uiTag('div', { className: 'form-group' }, [
    uiTag('label', { className: 'form-label', style: 'display: flex; justify-content: space-between; align-items: center;' }, [
      uiTag('span', {}, '1. Choose a Digital Reward Sticker 🎨'),
      uiTag('span', {
        id: 'selected-sticker-badge',
        style: 'font-size: 11px; font-weight: 700; color: #047857; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 2px 8px; border-radius: 99px;'
      }, '⭐ Star Student!')
    ]),
    uiTag('input', { type: 'hidden', name: 'sticker', id: 'approve-sticker-icon', value: '⭐' }),
    uiTag('input', { type: 'hidden', name: 'stickerText', id: 'approve-sticker-text', value: 'Star Student!' }),
    uiTag('div', { style: 'display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 6px;' }, stickerCards)
  ]);

  const remarkChips = QUICK_REMARK_TEMPLATES.map(tmpl =>
    uiTag('button', {
      type: 'button',
      onclick: `setApprovalRemark('${tmpl}')`,
      style: 'background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: 99px; padding: 3px 9px; font-size: 11px; color: var(--text-muted); cursor: pointer; transition: all 0.15s;',
      onmouseover: "this.style.borderColor='var(--primary)'; this.style.color='var(--primary)';",
      onmouseout: "this.style.borderColor='var(--border-color)'; this.style.color='var(--text-muted)';"
    }, `+ ${escapeHtml(tmpl)}`)
  );

  const remarkSection = uiTag('div', { className: 'form-group', style: 'margin-top: 14px;' }, [
    uiTag('label', { className: 'form-label' }, `2. Encouragement Note for ${escapeHtml(child.name)} 💬`),
    uiInput({
      type: 'text',
      id: 'approve-remark-input',
      name: 'remark',
      value: 'Excellent work! Proud of you! ⭐',
      placeholder: 'e.g. Excellent handwriting!, Super fast!',
      maxlength: 150
    }),
    uiTag('div', { style: 'display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px;' }, remarkChips)
  ]);

  const prevRevisionBox = task.revisionReason
    ? uiTag('div', { style: 'background: #fffbeb; border: 1px solid #fde68a; border-radius: var(--radius-sm); padding: 8px 12px; margin-bottom: 12px; font-size: 12px; color: #92400e;' }, [
        uiTag('strong', {}, 'Previous Revision Note: '),
        `"${escapeHtml(task.revisionReason)}"`
      ])
    : '';

  const actionsRow = uiTag('div', { style: 'display: flex; gap: 8px; margin-top: 20px; flex-wrap: wrap;' }, [
    uiButton({
      label: `✨ Approve & Award +${task.points} Pts`,
      type: 'submit',
      variant: 'primary',
      style: 'flex: 1; min-width: 160px; padding: 10px 18px; font-size: 13.5px; font-weight: 700;'
    }),
    uiButton({
      label: '🔄 Needs Revision',
      variant: '',
      onclick: `closeModal('parent-approve-modal'); openParentRejectModal('${task.id}')`,
      style: 'background: #fffbeb; color: #b45309; border: 1.5px solid #fde68a; font-weight: 700; padding: 10px 14px; font-size: 13px;'
    }),
    uiButton({
      label: 'Cancel',
      variant: 'outline-secondary',
      onclick: "closeModal('parent-approve-modal')"
    })
  ]);

  showModal(uiFormModal({
    id: 'parent-approve-modal',
    headerHtml,
    preFormHtml,
    onsubmit: `handleSaveTaskApproval(event, '${task.id}')`,
    maxWidth: '520px',
    cardStyle: 'width: 95%;',
    bodyHtml: [stickerSection, remarkSection, prevRevisionBox, actionsRow].join('')
  }));
}

function selectApprovalSticker(icon, label, selectedIdx) {
  const iconInput = document.getElementById('approve-sticker-icon');
  const textInput = document.getElementById('approve-sticker-text');
  const badge = document.getElementById('selected-sticker-badge');
  if (iconInput) iconInput.value = icon;
  if (textInput) textInput.value = label;
  if (badge) badge.innerText = `${icon} ${label}`;

  ENCOURAGEMENT_STICKERS.forEach((_, idx) => {
    const card = document.getElementById(`sticker-opt-${idx}`);
    if (card) {
      card.style.borderColor = idx === selectedIdx ? 'var(--primary)' : 'var(--border-color)';
      card.style.background = idx === selectedIdx ? 'rgba(79, 70, 229, 0.08)' : 'var(--bg-surface)';
    }
  });
}

function setApprovalRemark(text) {
  const input = document.getElementById('approve-remark-input');
  if (input) {
    input.value = text;
    input.focus();
  }
}

function handleSaveTaskApproval(e, taskId) {
  e.preventDefault();
  const form = e.target;
  const updated = store.approveTask(taskId, {
    sticker: form.sticker.value,
    stickerText: form.stickerText.value,
    remark: form.remark.value
  });
  closeModal('parent-approve-modal');
  if (updated) {
    triggerConfetti();
    showToast(`Task approved! ⭐ ${updated.points} points & sticker awarded!`, 'success');
    renderApp();
  }
}

const REVISION_QUICK_SUGGESTIONS = [
  'Handwriting needs to be neater ✍️',
  'Incomplete homework - finish all questions 📖',
  'Re-check calculations and corrections ➗',
  'Please read the lesson once more 📚',
  'Answer the questions in full sentences 📝'
];

function openParentRejectModal(taskId) {
  const task = store.getTaskById(taskId);
  if (!task) return;
  const child = store.getUserById(task.childId) || { name: 'Student' };

  const headerHtml = uiTag('div', { className: 'modal-header', style: 'border-bottom: 1px solid var(--border-color); padding-bottom: 12px;' }, [
    uiTag('div', { style: 'display: flex; align-items: center; gap: 8px;' }, [
      uiTag('span', { style: 'font-size: 26px;' }, '🔄'),
      uiTag('div', {}, [
        uiTag('h3', { className: 'modal-title', style: 'margin: 0; font-size: 17px; font-weight: 800; color: #b45309;' }, 'Request Task Revision'),
        uiTag('span', { style: 'font-size: 12px; color: var(--text-muted); font-weight: 600;' }, `For ${escapeHtml(child.name)} • ${task.subjectIcon || '📚'} ${escapeHtml(task.title)}`)
      ])
    ]),
    uiTag('button', { type: 'button', className: 'modal-close', onclick: "closeModal('parent-reject-modal')" }, '✕')
  ]);

  const preFormHtml = uiTag('div', { style: 'background: #fffbeb; border: 1px solid #fde68a; border-radius: var(--radius-sm); padding: 10px 14px; margin: 14px 0; display: flex; align-items: center; gap: 10px;' }, [
    uiTag('span', { style: 'font-size: 20px;' }, 'ℹ️'),
    uiTag('span', { style: 'font-size: 12.5px; color: #92400e; font-weight: 600; line-height: 1.35;' }, [
      'This homework will be sent back to ',
      uiTag('strong', {}, escapeHtml(child.name)),
      "'s pending list with your revision instructions."
    ])
  ]);

  const suggestionChips = REVISION_QUICK_SUGGESTIONS.map(tmpl =>
    uiTag('button', {
      type: 'button',
      onclick: `setRevisionReason('${tmpl}')`,
      style: 'background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: 99px; padding: 4px 10px; font-size: 11.5px; color: var(--text-main); font-weight: 600; cursor: pointer; transition: all 0.15s;',
      onmouseover: "this.style.borderColor='#f59e0b'; this.style.color='#b45309'; this.style.background='#fffbeb';",
      onmouseout: "this.style.borderColor='var(--border-color)'; this.style.color='var(--text-main)'; this.style.background='var(--bg-surface-alt)';"
    }, `+ ${escapeHtml(tmpl)}`)
  );

  const bodyHtml = [
    uiTag('div', { className: 'form-group' }, [
      uiTag('label', { className: 'form-label', style: 'font-weight: 800; color: var(--text-main);' }, `Reason for Revision / Note for ${escapeHtml(child.name)} *`),
      uiTag('textarea', {
        id: 'reject-reason-input',
        name: 'reason',
        className: 'form-input',
        rows: 3,
        style: 'width: 100%; resize: vertical; min-height: 80px; font-size: 13.5px; line-height: 1.4; box-sizing: border-box;',
        placeholder: 'e.g. Please finish question 4 and 5, and write answers neatly...',
        required: true
      }),
      uiTag('div', { style: 'margin-top: 10px;' }, [
        uiTag('div', { style: 'font-size: 11px; font-weight: 700; color: var(--text-muted); margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.5px;' }, '💡 Quick suggestions (Click to add):'),
        uiTag('div', { style: 'display: flex; flex-wrap: wrap; gap: 6px;' }, suggestionChips)
      ])
    ]),
    uiTag('div', { style: 'display: flex; gap: 10px; margin-top: 20px;' }, [
      uiButton({
        label: '🔄 Send Back for Revision',
        type: 'submit',
        variant: '',
        style: 'flex: 1; padding: 11px 18px; font-size: 13.5px; font-weight: 800; background: #f59e0b; color: #ffffff; border: none; box-shadow: 0 2px 4px rgba(245, 158, 11, 0.3); border-radius: var(--radius-sm);'
      }),
      uiButton({
        label: 'Cancel',
        variant: 'outline-secondary',
        onclick: "closeModal('parent-reject-modal')"
      })
    ])
  ].join('');

  showModal(uiFormModal({
    id: 'parent-reject-modal',
    headerHtml,
    preFormHtml,
    onsubmit: `handleSaveTaskRevision(event, '${task.id}')`,
    maxWidth: '520px',
    cardStyle: 'width: 95%;',
    bodyHtml
  }));
  setTimeout(() => {
    const el = document.getElementById('reject-reason-input');
    if (el) el.focus();
  }, 100);
}

function setRevisionReason(text) {
  const input = document.getElementById('reject-reason-input');
  if (input) {
    input.value = input.value.trim() ? `${input.value.trim()}, ${text}` : text;
    input.focus();
  }
}

function handleSaveTaskRevision(e, taskId) {
  e.preventDefault();
  const reason = e.target.reason.value.trim();
  if (!reason) {
    showToast('Please enter a revision reason.', 'warning');
    return;
  }

  const updated = store.rejectTask(taskId, reason);
  closeModal('parent-reject-modal');
  if (updated) {
    showToast('Task sent back to student for revision with your instructions! 🔄', 'info');
    renderApp();
  }
}

function handleParentRejectTask(taskId) {
  openParentRejectModal(taskId);
}
