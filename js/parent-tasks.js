/**
 * Kids Study Tracker - Parent Tasks & Assign Task Views
 * Function-oriented UI built with ui-kit.js
 */

var pendingDuplicateTask = null;

function setTaskViewMode(mode) {
  taskViewMode = mode;
  renderApp();
}

function handleDuplicateTask(taskId) {
  const task = store.getTaskById(taskId);
  if (!task) return;
  pendingDuplicateTask = { ...task };
  activeChildId = task.childId;
  activeTab = 'add';
  toggleMobileSidebar(false);
  renderApp();
  showToast('Task details copied! Subject & Points pre-filled. 📋', 'info');
}

function clearDuplicateDraft() {
  pendingDuplicateTask = null;
  renderApp();
}

function renderParentTasksTab(child) {
  if (!child) {
    return uiTag('div', { className: 'empty-state' }, [
      uiTag('div', { className: 'empty-state-icon' }, '🧒'),
      uiTag('div', { className: 'empty-state-title' }, 'No child profiles found'),
      uiTag('p', {}, 'Click "Add Child" to add a student profile (Classes 1 to 12 / Plus Two).')
    ]);
  }

  const taskData = getChildWeeklyTaskData(child.id);
  const { currentWeek, carriedOverTasks, activeTasks, completedThisWeekTasks, dashboardAllTasks, submittedTasks } = taskData;

  let displayedTasks = activeTasks;
  if (taskViewMode === 'completed') displayedTasks = completedThisWeekTasks;
  else if (taskViewMode === 'all') displayedTasks = dashboardAllTasks;
  else if (typeof getTaskPriorityWeight === 'function') {
    displayedTasks = [...displayedTasks].sort((a, b) => getTaskPriorityWeight(a.priority) - getTaskPriorityWeight(b.priority));
  }

  const hasClassroomTasks = dashboardAllTasks.some(t => t.source === 'classroom') ||
    (typeof store.isStudentEnrolledInAnyClassroom === 'function' && store.isStudentEnrolledInAnyClassroom(child.id));

  if (hasClassroomTasks) {
    if (parentTaskSourceFilter === 'home') {
      displayedTasks = displayedTasks.filter(t => !t.source || t.source === 'home');
    } else if (parentTaskSourceFilter === 'tuition') {
      displayedTasks = displayedTasks.filter(t => t.source === 'classroom');
      if (parentTaskClassroomFilter && parentTaskClassroomFilter !== 'all') {
        displayedTasks = displayedTasks.filter(t => t.classroomId === parentTaskClassroomFilter);
      }
    }
  } else {
    parentTaskSourceFilter = 'all';
    parentTaskClassroomFilter = 'all';
  }

  const weekBanner = uiTag('div', { className: 'study-week-banner' }, [
    uiTag('div', { className: 'study-week-badge' }, [
      uiTag('span', { className: 'week-icon' }, '📅'),
      uiTag('div', {}, [
        uiTag('span', { className: 'week-title' }, 'Current Study Week (Mon – Fri)'),
        uiTag('span', { className: 'week-dates' }, `${escapeHtml(currentWeek.displayLabel)} • <strong style="color: var(--primary);">Today: ${escapeHtml(getTodayFormattedLong())}</strong>`)
      ])
    ]),
    uiTag('div', { className: 'week-stats-pill' }, `⭐ ${completedThisWeekTasks.length} / ${dashboardAllTasks.length} Done this week`)
  ]);

  const parentSubTasks = submittedTasks.filter(t => t.source !== 'classroom');
  const approvalAlert = parentSubTasks.length > 0
    ? uiTag('div', { style: 'background: #fdf4ff; border: 1.5px solid #d8b4fe; border-radius: var(--radius-sm); padding: 12px 16px; margin-bottom: 14px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px;' }, [
        uiTag('div', { style: 'display: flex; align-items: center; gap: 8px;' }, [
          uiTag('span', { style: 'font-size: 20px;' }, '🔔'),
          uiTag('div', {}, [
            uiTag('div', { style: 'font-size: 14px; font-weight: 700; color: #6b21a8;' }, `${escapeHtml(child.name)} submitted ${parentSubTasks.length} task(s) for your approval!`),
            uiTag('div', { style: 'font-size: 12px; color: #7e22ce;' }, 'Review and approve to award their reward points.')
          ])
        ]),
        uiButton({
          label: 'Review Submissions',
          variant: 'primary',
          onclick: "setTaskViewMode('active')",
          style: 'width: auto; padding: 6px 12px; font-size: 12px; background: #9333ea;'
        })
      ])
    : '';

  const carryoverNotice = taskViewMode === 'active' && carriedOverTasks.length > 0
    ? uiTag('div', { style: 'background: var(--danger-light); border: 1px solid #fecaca; border-radius: var(--radius-sm); padding: 10px 14px; margin-bottom: 14px; display: flex; align-items: center; gap: 8px;' }, [
        uiTag('span', { style: 'font-size: 18px;' }, '⚠️'),
        uiTag('div', { style: 'font-size: 13px; color: #991b1b; font-weight: 600;' }, `Notice: ${carriedOverTasks.length} unfinished task(s) carried over from previous week are still <strong>Pending</strong>!`)
      ])
    : '';

  const viewModeBar = uiTag('div', { className: 'view-mode-bar' }, [
    ['active', `⚡ Active &amp; Pending (${activeTasks.length})`],
    ['completed', `✅ This Week's Completed (${completedThisWeekTasks.length})`],
    ['all', `📋 All Tasks (${dashboardAllTasks.length})`]
  ].map(([mode, lbl]) =>
    uiTag('button', {
      className: `view-mode-pill ${taskViewMode === mode ? 'active' : ''}`,
      onclick: `setTaskViewMode('${mode}')`
    }, lbl)
  ));

  let sourceFilterBar = '';
  if (hasClassroomTasks) {
    const srcBtns = [
      ['all', '📋 All'],
      ['home', '🏡 Home'],
      ['tuition', '🏫 Classroom']
    ].map(([src, lbl]) =>
      uiButton({
        label: lbl,
        variant: parentTaskSourceFilter === src ? 'primary' : 'secondary',
        onclick: `setParentTaskSourceFilter('${src}')`,
        style: 'font-size:12px;padding:6px 8px;'
      })
    );
    sourceFilterBar = uiTag('div', { style: 'display:grid;grid-template-columns:repeat(3,1fr);gap:6px;background:var(--bg-surface-alt);padding:4px;border-radius:12px;border:1px solid var(--border-color);margin-bottom:12px;' }, srcBtns);

    if (parentTaskSourceFilter === 'tuition' && parentTaskClassroomFilter !== 'all') {
      const clsObj = (typeof store.getClassroomById === 'function') ? store.getClassroomById(parentTaskClassroomFilter) : null;
      sourceFilterBar += uiTag('div', {
        style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;padding:7px 12px;margin-bottom:12px;font-size:12px;font-weight:700;color:#065f46;'
      }, [
        uiTag('span', {}, `🏫 Showing tasks from: <strong>${escapeHtml(clsObj ? clsObj.name : 'Selected Classroom')}</strong>`),
        uiTag('button', {
          type: 'button',
          onclick: "parentTaskClassroomFilter='all';renderApp();",
          style: 'background:#ffffff;color:#059669;border:1px solid #a7f3d0;border-radius:99px;padding:3px 9px;font-size:11px;font-weight:800;cursor:pointer;font-family:inherit;'
        }, '✕ Show All Classrooms')
      ]);
    }
  }

  const completedInfoNote = taskViewMode === 'completed'
    ? uiTag('div', { style: 'font-size: 12px; color: var(--text-muted); margin-bottom: 12px; display: flex; align-items: center; gap: 4px;' }, [
        uiTag('span', {}, "ℹ️ Showing tasks completed during this study week. Older weeks' records are archived in"),
        uiTag('button', {
          onclick: "switchTab('report')",
          style: 'background: none; border: none; color: var(--primary); font-weight: 700; cursor: pointer; text-decoration: underline; font-size: 12px; padding: 0;'
        }, 'Detailed Reports'),
        '.'
      ])
    : '';

  const emptyTitle = taskViewMode === 'completed'
    ? 'No completed tasks yet this week'
    : (taskViewMode === 'active' ? 'All caught up! No active pending tasks' : 'No tasks assigned for this week');
  const emptySub = taskViewMode === 'active'
    ? 'Great job! Click "Assign Task" to schedule new study tasks for this week.'
    : 'Tasks completed and approved during this week will appear here.';

  const tasksBody = displayedTasks.length === 0
    ? uiTag('div', { className: 'empty-state' }, [
        uiTag('div', { className: 'empty-state-icon' }, taskViewMode === 'completed' ? '🌟' : '🎉'),
        uiTag('div', { className: 'empty-state-title' }, emptyTitle),
        uiTag('p', { style: 'font-size: 14px; color: var(--text-muted);' }, emptySub)
      ])
    : displayedTasks.map(t => {
        const cardHtml = renderTaskCard(t, true);
        return t.source === 'classroom' ? renderClassroomTaskWrapper(t, cardHtml, '📎 Worksheet ↗') : cardHtml;
      }).join('');

  return [weekBanner, approvalAlert, carryoverNotice, viewModeBar, sourceFilterBar, completedInfoNote, tasksBody].join('');
}

function renderParentAddTaskTab(child) {
  if (!child) {
    return uiTag('div', { className: 'empty-state' }, [
      uiTag('div', { className: 'empty-state-icon' }, '🧒'),
      uiTag('div', { className: 'empty-state-title' }, 'No child profile selected'),
      uiTag('p', {}, 'Please add a student profile first by clicking "Add Child" in the top bar.')
    ]);
  }

  const subjects = store.getSubjectsForGrade(child.grade, child.syllabus);
  const categories = store.getCategories();
  const isDuplicating = pendingDuplicateTask && pendingDuplicateTask.childId === child.id;

  let defaultSubjectIdx = 0;
  if (isDuplicating && pendingDuplicateTask.subjectName) {
    const matchedIdx = subjects.findIndex(s => s.name.toLowerCase() === pendingDuplicateTask.subjectName.toLowerCase());
    if (matchedIdx !== -1) defaultSubjectIdx = matchedIdx;
  }
  const defaultCatId = (isDuplicating && pendingDuplicateTask.taskType) || (categories[0] ? categories[0].id : 'homework');
  const defaultPoints = (isDuplicating && pendingDuplicateTask.points) || (categories[0] ? categories[0].defaultPoints : 10);
  const defaultPriority = (isDuplicating && pendingDuplicateTask.priority) || 'medium';
  const defaultTitle = isDuplicating ? (pendingDuplicateTask.title || '') : '';

  const dupBanner = isDuplicating
    ? uiTag('div', { style: 'background: rgba(79, 70, 229, 0.08); border: 1px dashed var(--primary); border-radius: var(--radius-sm); padding: 10px 14px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center; font-size: 13px;' }, [
        uiTag('div', { style: 'display: flex; align-items: center; gap: 8px;' }, [
          uiTag('span', { style: 'font-size: 18px;' }, '📋'),
          uiTag('span', {}, '<strong>Duplicating Task:</strong> Subject, Category &amp; Points pre-filled. Edit instructions and assign!')
        ]),
        uiTag('button', {
          type: 'button',
          onclick: 'clearDuplicateDraft()',
          style: 'background: none; border: none; color: var(--danger); font-size: 12px; font-weight: 700; cursor: pointer; text-decoration: underline;'
        }, '✕ Clear Pre-fill')
      ])
    : '';

  const boardLabel = child.syllabus && child.syllabus.includes('CBSE') ? '🏛️ CBSE' : '🌴 Kerala Syllabus';
  const subjectOpts = subjects.map((s, idx) =>
    uiTag('option', { value: idx, selected: idx === defaultSubjectIdx }, `${s.icon || '📚'} ${escapeHtml(s.name)}`)
  );
  const categoryOpts = categories.map(t =>
    uiTag('option', { value: t.id, 'data-pts': t.defaultPoints, selected: t.id === defaultCatId }, `${t.icon || '🏷️'} ${escapeHtml(t.label)} (Default: ${t.defaultPoints} pts)`)
  );

  const formEl = uiTag('form', { onsubmit: 'handleCreateTask(event)' }, [
    uiTag('input', { type: 'hidden', name: 'childId', value: child.id }),
    uiTag('div', { className: 'form-group' }, [
      uiTag('label', { className: 'form-label' }, 'Task Date (Scheduled Date)'),
      uiInput({ type: 'date', name: 'taskDate', value: TODAY_STR, required: true }),
      uiTag('span', { style: 'font-size: 12px; color: var(--text-muted);' }, 'Tasks scheduled for Monday–Friday form the weekly study goal. If unfinished, they automatically carry over to the next week.')
    ]),
    uiTag('div', { className: 'form-group' }, [
      uiTag('div', { style: 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;' }, [
        uiTag('label', { className: 'form-label', style: 'margin: 0;' }, `Subject (Class ${child.grade} • ${boardLabel})`),
        uiTag('a', { href: 'javascript:void(0)', onclick: "switchTab('settings')", style: 'font-size: 12px; color: var(--primary); font-weight: 600;' }, '⚙️ Edit Subjects')
      ]),
      uiTag('select', { name: 'subjectIndex', className: 'form-select', required: true }, subjectOpts)
    ]),
    uiTag('div', { className: 'form-group' }, [
      uiTag('div', { style: 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;' }, [
        uiTag('label', { className: 'form-label', style: 'margin: 0;' }, 'Task Category'),
        uiTag('a', { href: 'javascript:void(0)', onclick: "switchTab('settings')", style: 'font-size: 12px; color: var(--primary); font-weight: 600;' }, '⚙️ Edit Categories')
      ]),
      uiTag('select', { name: 'taskType', className: 'form-select', required: true, onchange: 'handleTaskTypeChange(this)' }, categoryOpts)
    ]),
    uiFormGroup('Task Priority', uiTaskPrioritySelect({ id: 'task-priority-input', name: 'priority', value: defaultPriority })),
    uiFormGroup('Task Instructions / Details', uiTag('textarea', {
      name: 'title',
      className: 'form-textarea',
      rows: 3,
      placeholder: 'e.g. Read Lesson 3, complete exercise questions 1-5, or revise for unit test...',
      required: true
    }, escapeHtml(defaultTitle))),
    uiTag('div', { className: 'form-group' }, [
      uiTag('div', { style: 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;' }, [
        uiTag('label', { className: 'form-label', style: 'margin: 0;' }, 'Reward Points (Customizable)'),
        uiTag('span', { style: 'font-size: 12px; color: var(--primary); font-weight: 700;' }, '⭐ Editable Points')
      ]),
      uiInput({ type: 'number', id: 'task-points-input', name: 'points', value: defaultPoints, min: 1, max: 100, required: true }),
      uiTag('span', { style: 'font-size: 12px; color: var(--slate-600);' }, 'You can set any custom points for this task. Points are awarded upon parent approval.')
    ]),
    uiTag('div', { style: 'display: flex; gap: 10px; margin-top: 20px;' }, [
      uiButton({ label: '✅ Assign Task', type: 'submit', variant: 'primary' }),
      uiButton({ label: 'Cancel', variant: '', onclick: "switchTab('tasks')", style: 'background: var(--slate-200); color: var(--slate-700); width: auto;' })
    ])
  ]);

  return uiTag('div', { className: 'card' }, [
    uiTag('div', { className: 'section-head' }, [
      uiTag('h3', { className: 'section-title' }, 'Assign New Study Task'),
      uiTag('span', { style: 'font-size: 13px; color: var(--slate-600);' }, `${escapeHtml(child.name)} (${getGradeLabel(child.grade)})`)
    ]),
    dupBanner,
    formEl
  ]);
}

function handleTaskTypeChange(selectElem, targetInputId = 'task-points-input') {
  const selectedOption = selectElem.options[selectElem.selectedIndex];
  if (!selectedOption) return;
  const pts = selectedOption.getAttribute('data-pts');
  const pointsInput = document.getElementById(targetInputId);
  if (pointsInput && pts) pointsInput.value = pts;
}

function handleCreateTask(e) {
  e.preventDefault();
  const form = e.target;
  const childId = form.childId.value;
  const child = store.getUserById(childId);
  const subjects = store.getSubjectsForGrade(child.grade, child.syllabus);
  const subject = subjects[parseInt(form.subjectIndex.value, 10)] || subjects[0];
  const categories = store.getCategories();
  const taskTypeObj = categories.find(t => t.id === form.taskType.value) || categories[0];

  store.addTask({
    id: 't_' + Date.now(),
    childId,
    subjectName: subject.name,
    subjectIcon: subject.icon,
    taskType: taskTypeObj.id,
    taskTypeName: taskTypeObj.label,
    priority: form.priority ? form.priority.value : 'medium',
    title: form.title.value.trim(),
    points: parseInt(form.points.value, 10) || 10,
    date: form.taskDate.value || TODAY_STR,
    status: 'pending',
    submittedAt: null,
    completedAt: null
  });
  pendingDuplicateTask = null;
  activeTab = 'tasks';
  taskViewMode = 'active';
  showToast('Study task assigned successfully! 📋', 'success');
  renderApp();
}

function handleDeleteTask(taskId) {
  showConfirmDialog({
    title: 'Delete Task?',
    message: 'Are you sure you want to permanently delete this study task?',
    icon: '🗑️',
    confirmText: 'Delete Task',
    isDanger: true,
    onConfirm: () => {
      store.deleteTask(taskId);
      showToast('Task deleted successfully.', 'info');
      renderApp();
    }
  });
}
