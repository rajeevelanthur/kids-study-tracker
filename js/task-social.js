/**
 * Kids Study Tracker - Task Social Module (Comments, @Mentions & Likes)
 * - Public batch discussion for Classroom tasks; private thread for Home tasks
 * - Author self-delete & Teacher moderator delete permissions
 * - Read-only lock once a task is completed
 */

var taskMentionState = { participants: [], matches: [], activeIndex: 0, mentionStart: -1, mentionEnd: -1 };

function getTaskDiscussionData(task) {
  if (!task) return { comments: [], likesCount: 0, isClassroom: false };
  const isClassroom = task.source === 'classroom' && !!task.classroomId;

  if (isClassroom && typeof store.getTasksForClassroom === 'function' && typeof getClassroomTaskBatchKey === 'function') {
    const batchKey = getClassroomTaskBatchKey(task);
    const batchTasks = store.getTasksForClassroom(task.classroomId).filter(t => getClassroomTaskBatchKey(t) === batchKey);
    const merged = [];
    let likesCount = 0;

    batchTasks.forEach(t => {
      if (t.likedByChild) likesCount++;
      (t.comments || []).forEach(c => merged.push({ ...c, sourceTaskId: t.id }));
    });

    merged.sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
    return { comments: merged, likesCount, isClassroom: true };
  }

  return {
    comments: (task.comments || []).map(c => ({ ...c, sourceTaskId: task.id })),
    likesCount: task.likedByChild ? 1 : 0,
    isClassroom: false
  };
}

function renderTaskCommentPillButton(taskId, count = 0) {
  const n = Number(count) || 0;
  return uiTag('button', {
    type: 'button',
    className: 'ts-pill-btn',
    onclick: `openTaskCommentsModal('${escapeHtml(taskId)}')`
  }, `💬 ${n} Comment${n === 1 ? '' : 's'}`);
}

function renderTaskSocialBar(task, isParent) {
  const { comments, likesCount, isClassroom } = getTaskDiscussionData(task);
  const commentBtn = renderTaskCommentPillButton(task.id, comments.length);
  if (!isClassroom) return commentBtn;

  let likeHtml = '';
  if (!isParent) {
    const countSuffix = likesCount > 0 ? ` (${likesCount})` : '';
    likeHtml = uiTag('button', {
      type: 'button',
      className: `ts-like-btn${task.likedByChild ? ' liked' : ''}`,
      onclick: `handleToggleTaskLike('${escapeHtml(task.id)}')`
    }, `👍 ${task.likedByChild ? 'Liked' : 'Like'}${countSuffix}`);
  } else if (task.likedByChild) {
    likeHtml = uiTag('span', { className: 'ts-like-btn liked', style: 'cursor:default;font-size:11px;padding:2px 8px;' }, '👍 Liked');
  }

  return commentBtn + likeHtml;
}

function handleToggleTaskLike(taskId) {
  if (typeof store.toggleTaskLike !== 'function') return;
  const updated = store.toggleTaskLike(taskId);
  if (updated) {
    showToast(updated.likedByChild ? '👍 Task liked!' : 'Like removed', 'info');
    renderApp();
  }
}

function handleDeleteTaskComment(sourceTaskId, commentId, modalTaskId) {
  if (typeof store.deleteTaskComment !== 'function') return;
  const updated = store.deleteTaskComment(sourceTaskId, commentId);
  if (updated) {
    showToast('🗑️ Comment deleted', 'info');
    renderApp();
    if (typeof refreshOpenTeacherBatchModal === 'function') refreshOpenTeacherBatchModal();
    openTaskCommentsModal(modalTaskId || sourceTaskId);
  }
}

function handleAddTaskComment(event, taskId) {
  event.preventDefault();
  const task = store.getTaskById(taskId);
  if (!task || task.status === 'completed') {
    showToast('Comments are closed for completed tasks.', 'warning');
    return;
  }
  const input = document.getElementById('task-comment-input');
  const text = input ? input.value.trim() : '';
  if (!text) return;
  const updated = store.addTaskComment(taskId, text);
  if (updated) {
    showToast('💬 Comment added!', 'success');
    renderApp();
    if (typeof refreshOpenTeacherBatchModal === 'function') refreshOpenTeacherBatchModal();
    openTaskCommentsModal(taskId);
  }
}

function getTaskMentionParticipants(task) {
  if (!task) return [];
  const map = new Map();
  const add = (id, name, role) => {
    const clean = String(name || '').trim();
    if (!clean) return;
    const key = id || `${role}:${clean.toLowerCase()}`;
    if (!map.has(key)) map.set(key, { id: key, name: clean, role });
  };

  if (task.source === 'classroom' && task.classroomId && typeof store.getTasksForClassroom === 'function') {
    if (task.teacherId || task.teacherName) add(task.teacherId, task.teacherName || 'Teacher', 'teacher');
    const batchKey = typeof getClassroomTaskBatchKey === 'function' ? getClassroomTaskBatchKey(task) : '';
    const batchTasks = batchKey
      ? store.getTasksForClassroom(task.classroomId).filter(t => getClassroomTaskBatchKey(t) === batchKey)
      : [task];
    batchTasks.forEach(t => {
      const st = store.getUserById(t.childId);
      if (st) add(st.id, st.name, 'child');
      else if (typeof store.getClassroomEnrollments === 'function') {
        const enr = store.getClassroomEnrollments(task.classroomId).find(e => e.studentId === t.childId);
        if (enr) add(t.childId, enr.studentName, 'child');
      }
    });
  } else {
    const child = store.getUserById(task.childId);
    if (child) add(child.id, child.name, 'child');
    const famId = task.familyId || (child && child.familyId);
    if (famId && typeof store.getUsersByFamily === 'function') {
      store.getUsersByFamily(famId).filter(u => u.role === 'parent').forEach(p => add(p.id, p.name, 'parent'));
    }
  }
  return Array.from(map.values());
}

function formatCommentTextWithMentions(text, participants) {
  const html = escapeHtml(text || '');
  const sortedNames = (participants || []).map(p => p.name).filter(Boolean).sort((a, b) => b.length - a.length);
  if (sortedNames.length === 0) return html;
  const regex = new RegExp(`@(${sortedNames.map(n => escapeHtml(n).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?=\\s|$|[.,!?;:])`, 'gi');
  return html.replace(regex, m => uiTag('span', { className: 'ts-mention-pill' }, m));
}

function closeTaskMentionDropdown() {
  const dd = document.getElementById('task-mention-dropdown');
  if (dd) dd.style.display = 'none';
  taskMentionState.matches = [];
  taskMentionState.activeIndex = 0;
}

function renderTaskMentionDropdown() {
  const dd = document.getElementById('task-mention-dropdown');
  if (!dd) return;
  if (!taskMentionState.matches || taskMentionState.matches.length === 0) {
    dd.style.display = 'none';
    dd.innerHTML = '';
    return;
  }
  const roleIcons = { teacher: '👩‍🏫 Teacher', child: '🧒 Student', parent: '👨‍👩‍👧 Parent' };
  dd.innerHTML = taskMentionState.matches.map((p, idx) =>
    uiTag('button', {
      type: 'button',
      className: `ts-mention-item${idx === taskMentionState.activeIndex ? ' active' : ''}`,
      onmousedown: `event.preventDefault(); insertTaskMention('${escapeHtml(p.name)}')`
    }, [
      uiTag('span', {}, `@${escapeHtml(p.name)}`),
      uiTag('span', { style: 'font-size:10.5px;color:var(--text-muted);font-weight:700;' }, roleIcons[p.role] || '')
    ])
  ).join('');
  dd.style.display = 'flex';
}

function handleTaskCommentInput(textarea) {
  if (!textarea) return;
  const cursor = textarea.selectionStart || 0;
  const before = textarea.value.slice(0, cursor);
  const match = before.match(/(?:^|\s)@([^\s@]*)$/);
  if (!match) return closeTaskMentionDropdown();

  taskMentionState.mentionStart = before.lastIndexOf('@');
  taskMentionState.mentionEnd = cursor;
  const query = match[1].toLowerCase();
  taskMentionState.matches = taskMentionState.participants.filter(p => p.name.toLowerCase().includes(query)).slice(0, 6);
  taskMentionState.activeIndex = 0;
  renderTaskMentionDropdown();
}

function handleTaskCommentKeydown(event) {
  const len = taskMentionState.matches ? taskMentionState.matches.length : 0;
  if (!len) return;
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    taskMentionState.activeIndex = (taskMentionState.activeIndex + (event.key === 'ArrowDown' ? 1 : len - 1)) % len;
    renderTaskMentionDropdown();
  } else if (event.key === 'Enter' || event.key === 'Tab') {
    event.preventDefault();
    const chosen = taskMentionState.matches[taskMentionState.activeIndex];
    if (chosen) insertTaskMention(chosen.name);
  } else if (event.key === 'Escape') {
    event.preventDefault();
    closeTaskMentionDropdown();
  }
}

function insertTaskMention(name) {
  const textarea = document.getElementById('task-comment-input');
  if (!textarea || taskMentionState.mentionStart < 0) return;
  const inserted = `@${name} `;
  textarea.value = textarea.value.slice(0, taskMentionState.mentionStart) + inserted + textarea.value.slice(taskMentionState.mentionEnd);
  const pos = taskMentionState.mentionStart + inserted.length;
  textarea.focus();
  textarea.setSelectionRange(pos, pos);
  closeTaskMentionDropdown();
}

function renderTaskCommentItem(c, currentUser, task, participants) {
  const roleCfg = {
    child: { icon: '🧒', label: 'Student', bg: '#eef2ff', color: '#4338ca' },
    parent: { icon: '👨‍👩‍👧', label: 'Parent', bg: '#fffbeb', color: '#b45309' },
    teacher: { icon: '👩‍🏫', label: 'Teacher', bg: '#ecfdf5', color: '#047857' }
  };
  const r = roleCfg[c.authorRole] || roleCfg.parent;
  const canDelete = currentUser && (
    currentUser.role === 'teacher' ||
    (c.authorId && currentUser.id && c.authorId === currentUser.id) ||
    (!c.authorId && currentUser.role === c.authorRole)
  );

  return uiTag('div', { className: 'ts-comment-card' }, [
    uiTag('div', { className: 'ts-comment-head' }, [
      uiTag('span', { className: 'ts-role-pill', style: `color:${r.color};background:${r.bg};` },
        `${r.icon} ${escapeHtml(c.authorName || r.label)} <span style="opacity:0.75;font-weight:700;">(${r.label})</span>`),
      uiTag('div', { style: 'display:flex;align-items:center;gap:6px;' }, [
        c.createdAt ? uiTag('span', { style: 'font-size:10.5px;color:var(--text-muted);font-weight:600;' }, escapeHtml(formatDisplayDateTime(c.createdAt))) : '',
        canDelete ? uiTag('button', {
          type: 'button',
          className: 'ts-delete-btn',
          onclick: `handleDeleteTaskComment('${escapeHtml(c.sourceTaskId || task.id)}', '${escapeHtml(c.id)}', '${escapeHtml(task.id)}')`,
          title: 'Delete comment'
        }, '🗑️') : ''
      ])
    ]),
    uiTag('div', { className: 'ts-comment-body' }, formatCommentTextWithMentions(c.text, participants))
  ]);
}

function openTaskCommentsModal(taskId) {
  const task = store.getTaskById(taskId);
  if (!task) return;
  const currentUser = store.getCurrentUser();
  const isCompleted = task.status === 'completed';
  const { comments, likesCount, isClassroom } = getTaskDiscussionData(task);
  const participants = getTaskMentionParticipants(task);
  taskMentionState.participants = participants;
  taskMentionState.matches = [];

  const threadHtml = comments.length === 0
    ? uiEmptyState(`💬 No comments yet. ${isCompleted ? 'This task is already completed.' : 'Start a conversation about this task!'}`, 'background:var(--bg-surface-alt);border:1px dashed var(--border-color);border-radius:10px;')
    : uiTag('div', { className: 'ts-thread-list' }, comments.map(c => renderTaskCommentItem(c, currentUser, task, participants)));

  const footerOrForm = isCompleted
    ? uiTag('div', { className: 'ts-readonly-bar' }, [
        uiTag('span', { style: 'font-size:12px;font-weight:700;color:var(--text-muted);' }, '🔒 Task Completed — Comments are read-only.'),
        uiButton({ label: 'Close', variant: 'secondary', onclick: "uiCloseModal('task-comments-modal')", style: 'padding:6px 14px;font-size:12px;' })
      ])
    : uiTag('form', { className: 'ts-comment-form', onsubmit: `handleAddTaskComment(event, '${escapeHtml(task.id)}')` }, [
        uiTag('div', { id: 'task-mention-dropdown', className: 'ts-mention-dd' }),
        uiTag('textarea', {
          id: 'task-comment-input',
          className: 'ts-comment-input',
          rows: 2,
          required: true,
          oninput: 'handleTaskCommentInput(this)',
          onkeydown: 'handleTaskCommentKeydown(event)',
          placeholder: 'Write a comment, note, or type @ to mention...'
        }),
        uiTag('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;' }, [
          uiTag('span', { style: 'font-size:11px;color:var(--text-muted);font-weight:600;' }, `💡 Type <strong>@</strong> to mention ${isClassroom ? 'teacher or classmates' : 'parent or student'}`),
          uiTag('div', { style: 'display:flex;gap:8px;margin-left:auto;' }, [
            uiButton({ label: 'Close', variant: 'secondary', onclick: "uiCloseModal('task-comments-modal')", style: 'padding:7px 14px;font-size:12.5px;' }),
            uiButton({ label: '💬 Post Comment', type: 'submit', variant: 'primary', style: 'padding:7px 16px;font-size:12.5px;font-weight:800;' })
          ])
        ])
      ]);

  const metaBar = uiTag('div', { className: 'ts-modal-meta' }, [
    uiTag('div', { style: 'font-size:12.5px;font-weight:700;color:var(--text-main);' },
      `${task.subjectIcon || '📚'} ${escapeHtml(task.subjectName || '')} ${isClassroom ? '<span style="font-size:10.5px;color:#059669;margin-left:4px;">• 🌐 Class Discussion</span>' : ''}`),
    uiTag('div', { style: 'display:flex;align-items:center;gap:6px;' }, [
      typeof uiTaskPriorityBadge === 'function' ? uiTaskPriorityBadge(task.priority) : '',
      isClassroom && likesCount > 0 ? uiTag('span', { className: 'ts-like-btn liked', style: 'cursor:default;font-size:11px;padding:2px 8px;' }, `👍 ${likesCount} Like${likesCount === 1 ? '' : 's'}`) : ''
    ])
  ]);

  uiOpenModal({
    id: 'task-comments-modal',
    title: '💬 Task Comments',
    subtitle: task.title || '',
    bodyHtml: uiTag('div', { style: 'display:flex;flex-direction:column;gap:12px;' }, [metaBar, threadHtml, footerOrForm]),
    maxWidth: '520px',
    zIndex: 10060
  });

  if (!isCompleted) {
    setTimeout(() => {
      const input = document.getElementById('task-comment-input');
      if (input) input.focus();
    }, 50);
  }
}
