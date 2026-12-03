/**
 * Kids Study Tracker - Task Social Module (Comments & Likes)
 * - Public batch discussion for Classroom tasks; private thread for Home tasks
 * - Author self-delete & Teacher moderator delete permissions
 * - Read-only lock once a task is completed
 * - Classroom task Likes
 */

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
      if (Array.isArray(t.comments)) {
        t.comments.forEach(c => {
          merged.push({ ...c, sourceTaskId: t.id });
        });
      }
    });

    merged.sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
    return { comments: merged, likesCount, isClassroom: true };
  }

  const ownComments = (Array.isArray(task.comments) ? task.comments : []).map(c => ({
    ...c,
    sourceTaskId: task.id
  }));
  return {
    comments: ownComments,
    likesCount: task.likedByChild ? 1 : 0,
    isClassroom: false
  };
}

function renderTaskCommentPillButton(taskId, count = 0) {
  const n = Number(count) || 0;
  const label = `💬 ${n} Comment${n === 1 ? '' : 's'}`;
  return `
    <button type="button" onclick="openTaskCommentsModal('${escapeHtml(taskId)}')" style="display:inline-flex;align-items:center;gap:4px;background:var(--bg-surface-alt);color:var(--text-main);border:1px solid var(--border-color);border-radius:99px;padding:3px 10px;font-size:11.5px;font-weight:700;cursor:pointer;font-family:inherit;white-space:nowrap;">
      ${label}
    </button>
  `;
}

function renderTaskSocialBar(task, isParent) {
  const { comments, likesCount, isClassroom } = getTaskDiscussionData(task);
  const commentBtn = renderTaskCommentPillButton(task.id, comments.length);

  let likeHtml = '';
  if (isClassroom) {
    if (!isParent) {
      const countSuffix = likesCount > 0 ? ` (${likesCount})` : '';
      likeHtml = `
        <button type="button" onclick="handleToggleTaskLike('${escapeHtml(task.id)}')" style="display:inline-flex;align-items:center;gap:4px;background:${task.likedByChild ? '#eff6ff' : 'var(--bg-surface-alt)'};color:${task.likedByChild ? '#2563eb' : 'var(--text-muted)'};border:1px solid ${task.likedByChild ? '#93c5fd' : 'var(--border-color)'};border-radius:99px;padding:3px 9px;font-size:11.5px;font-weight:800;cursor:pointer;font-family:inherit;">
          👍 ${task.likedByChild ? 'Liked' : 'Like'}${countSuffix}
        </button>
      `;
    } else if (task.likedByChild) {
      likeHtml = `
        <span style="display:inline-flex;align-items:center;gap:3px;background:#eff6ff;color:#2563eb;border:1px solid #bfdbfe;border-radius:99px;padding:2px 8px;font-size:11px;font-weight:800;">👍 Liked</span>
      `;
    }
  }

  return `${commentBtn}${likeHtml}`;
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
    if (typeof refreshOpenTeacherBatchModal === 'function') {
      refreshOpenTeacherBatchModal();
    }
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
    if (typeof refreshOpenTeacherBatchModal === 'function') {
      refreshOpenTeacherBatchModal();
    }
    openTaskCommentsModal(taskId);
  }
}

var taskMentionState = {
  participants: [],
  matches: [],
  activeIndex: 0,
  mentionStart: -1,
  mentionEnd: -1
};

function getTaskMentionParticipants(task) {
  if (!task) return [];
  const map = new Map();
  const addParticipant = (id, name, role) => {
    const cleanName = String(name || '').trim();
    if (!cleanName) return;
    const key = id || `${role}:${cleanName.toLowerCase()}`;
    if (!map.has(key)) {
      map.set(key, { id: key, name: cleanName, role });
    }
  };

  if (task.source === 'classroom' && task.classroomId && typeof store.getTasksForClassroom === 'function') {
    if (task.teacherId || task.teacherName) {
      addParticipant(task.teacherId, task.teacherName || 'Teacher', 'teacher');
    }
    const batchKey = typeof getClassroomTaskBatchKey === 'function' ? getClassroomTaskBatchKey(task) : '';
    const batchTasks = batchKey
      ? store.getTasksForClassroom(task.classroomId).filter(t => getClassroomTaskBatchKey(t) === batchKey)
      : [task];
    batchTasks.forEach(t => {
      const st = store.getUserById(t.childId);
      if (st) {
        addParticipant(st.id, st.name, 'child');
      } else if (typeof store.getClassroomEnrollments === 'function') {
        const enr = store.getClassroomEnrollments(task.classroomId).find(e => e.studentId === t.childId);
        if (enr) addParticipant(t.childId, enr.studentName, 'child');
      }
    });
  } else {
    const child = store.getUserById(task.childId);
    if (child) addParticipant(child.id, child.name, 'child');
    const famId = task.familyId || (child && child.familyId);
    if (famId && typeof store.getUsersByFamily === 'function') {
      store.getUsersByFamily(famId)
        .filter(u => u.role === 'parent')
        .forEach(p => addParticipant(p.id, p.name, 'parent'));
    }
  }

  return Array.from(map.values());
}

function formatCommentTextWithMentions(text, participants) {
  let html = escapeHtml(text || '');
  if (!participants || participants.length === 0) return html;
  const sortedNames = [...participants]
    .map(p => p.name)
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);
  if (sortedNames.length === 0) return html;

  const escapedRegexParts = sortedNames.map(n => escapeHtml(n).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const mentionRegex = new RegExp(`@(${escapedRegexParts.join('|')})(?=\\s|$|[.,!?;:])`, 'gi');
  return html.replace(mentionRegex, (match) =>
    `<span style="background:#eef2ff;color:#4f46e5;font-weight:800;padding:1px 5px;border-radius:6px;">${match}</span>`
  );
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
  dd.innerHTML = taskMentionState.matches.map((p, idx) => {
    const isAct = idx === taskMentionState.activeIndex;
    return `
      <button type="button" onmousedown="event.preventDefault(); insertTaskMention('${escapeHtml(p.name)}')" style="width:100%;text-align:left;padding:7px 10px;border:none;border-radius:7px;background:${isAct ? '#eef2ff' : 'transparent'};color:${isAct ? '#4f46e5' : 'var(--text-main)'};font-family:inherit;font-size:12.5px;font-weight:${isAct ? '800' : '600'};cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <span>@${escapeHtml(p.name)}</span>
        <span style="font-size:10.5px;color:var(--text-muted);font-weight:700;">${roleIcons[p.role] || ''}</span>
      </button>
    `;
  }).join('');
  dd.style.display = 'flex';
}

function handleTaskCommentInput(textarea) {
  if (!textarea) return;
  const cursor = textarea.selectionStart || 0;
  const beforeCursor = textarea.value.slice(0, cursor);
  const match = beforeCursor.match(/(?:^|\s)@([^\s@]*)$/);
  if (!match) {
    closeTaskMentionDropdown();
    return;
  }
  const query = match[1].toLowerCase();
  const atPos = beforeCursor.lastIndexOf('@');
  taskMentionState.mentionStart = atPos;
  taskMentionState.mentionEnd = cursor;
  taskMentionState.matches = taskMentionState.participants
    .filter(p => p.name.toLowerCase().includes(query))
    .slice(0, 6);
  taskMentionState.activeIndex = 0;
  renderTaskMentionDropdown();
}

function handleTaskCommentKeydown(event) {
  if (!taskMentionState.matches || taskMentionState.matches.length === 0) return;
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    taskMentionState.activeIndex = (taskMentionState.activeIndex + 1) % taskMentionState.matches.length;
    renderTaskMentionDropdown();
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    taskMentionState.activeIndex = (taskMentionState.activeIndex - 1 + taskMentionState.matches.length) % taskMentionState.matches.length;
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
  if (!textarea) return;
  const start = taskMentionState.mentionStart;
  const end = taskMentionState.mentionEnd;
  if (start < 0) return;
  const before = textarea.value.slice(0, start);
  const after = textarea.value.slice(end);
  const inserted = `@${name} `;
  textarea.value = before + inserted + after;
  const nextCursor = before.length + inserted.length;
  textarea.focus();
  textarea.setSelectionRange(nextCursor, nextCursor);
  closeTaskMentionDropdown();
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

  const roleCfg = {
    child: { icon: '🧒', label: 'Student', bg: '#eef2ff', color: '#4338ca' },
    parent: { icon: '👨‍👩‍👧', label: 'Parent', bg: '#fffbeb', color: '#b45309' },
    teacher: { icon: '👩‍🏫', label: 'Teacher', bg: '#ecfdf5', color: '#047857' }
  };

  const threadHtml = comments.length === 0
    ? `<div style="text-align:center;padding:22px 12px;color:var(--text-muted);font-size:13px;background:var(--bg-surface-alt);border:1px dashed var(--border-color);border-radius:10px;">💬 No comments yet. ${isCompleted ? 'This task is already completed.' : 'Start a conversation about this task!'}</div>`
    : `<div style="display:flex;flex-direction:column;gap:8px;max-height:280px;overflow-y:auto;padding-right:2px;">
        ${comments.map(c => {
          const r = roleCfg[c.authorRole] || roleCfg.parent;
          const timeText = c.createdAt ? formatDisplayDateTime(c.createdAt) : '';
          const canDelete = currentUser && (
            currentUser.role === 'teacher' ||
            (c.authorId && currentUser.id && c.authorId === currentUser.id) ||
            (!c.authorId && currentUser.role === c.authorRole)
          );
          return `
            <div style="background:var(--bg-surface-alt);border:1px solid var(--border-color);border-radius:10px;padding:9px 11px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;flex-wrap:wrap;">
                <span style="display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:800;color:${r.color};background:${r.bg};padding:2px 8px;border-radius:99px;">
                  <span>${r.icon}</span>
                  <span>${escapeHtml(c.authorName || r.label)}</span>
                  <span style="opacity:0.75;font-weight:700;">(${r.label})</span>
                </span>
                <div style="display:flex;align-items:center;gap:6px;">
                  ${timeText ? `<span style="font-size:10.5px;color:var(--text-muted);font-weight:600;">${escapeHtml(timeText)}</span>` : ''}
                  ${canDelete ? `<button type="button" onclick="handleDeleteTaskComment('${escapeHtml(c.sourceTaskId || task.id)}', '${escapeHtml(c.id)}', '${escapeHtml(task.id)}')" title="Delete comment" style="background:none;border:none;color:#dc2626;cursor:pointer;font-size:12px;padding:2px 4px;line-height:1;">🗑️</button>` : ''}
                </div>
              </div>
              <div style="font-size:13px;color:var(--text-main);line-height:1.4;white-space:pre-wrap;">${formatCommentTextWithMentions(c.text, participants)}</div>
            </div>
          `;
        }).join('')}
      </div>`;

  const footerOrForm = isCompleted
    ? `
      <div style="background:#f8fafc;border:1px solid var(--border-color);border-radius:10px;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <span style="font-size:12px;font-weight:700;color:var(--text-muted);">🔒 Task Completed — Comments are read-only.</span>
        <button type="button" class="btn btn-secondary" onclick="uiCloseModal('task-comments-modal')" style="padding:6px 14px;font-size:12px;">Close</button>
      </div>
    `
    : `
      <form onsubmit="handleAddTaskComment(event, '${escapeHtml(task.id)}')" style="position:relative;display:flex;flex-direction:column;gap:8px;margin-top:2px;">
        <div id="task-mention-dropdown" style="display:none;position:absolute;bottom:100%;left:0;right:0;margin-bottom:6px;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:10px;box-shadow:0 12px 28px rgba(15,23,42,0.18);padding:4px;flex-direction:column;gap:2px;max-height:180px;overflow-y:auto;z-index:20;"></div>
        <textarea id="task-comment-input" rows="2" required oninput="handleTaskCommentInput(this)" onkeydown="handleTaskCommentKeydown(event)" placeholder="Write a comment, note, or type @ to mention..." style="width:100%;padding:9px 11px;border-radius:10px;border:1.5px solid var(--border-color);background:var(--bg-surface);color:var(--text-main);font-family:inherit;font-size:13px;resize:vertical;box-sizing:border-box;"></textarea>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <span style="font-size:11px;color:var(--text-muted);font-weight:600;">💡 Type <strong>@</strong> to mention ${isClassroom ? 'teacher or classmates' : 'parent or student'}</span>
          <div style="display:flex;gap:8px;margin-left:auto;">
            <button type="button" class="btn btn-secondary" onclick="uiCloseModal('task-comments-modal')" style="padding:7px 14px;font-size:12.5px;">Close</button>
            <button type="submit" class="btn btn-primary" style="padding:7px 16px;font-size:12.5px;font-weight:800;">💬 Post Comment</button>
          </div>
        </div>
      </form>
    `;

  const bodyHtml = `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;background:var(--bg-surface-alt);border:1px solid var(--border-color);border-radius:10px;padding:8px 12px;">
        <div style="font-size:12.5px;font-weight:700;color:var(--text-main);">${task.subjectIcon || '📚'} ${escapeHtml(task.subjectName || '')} ${isClassroom ? '<span style="font-size:10.5px;color:#059669;margin-left:4px;">• 🌐 Class Discussion</span>' : ''}</div>
        <div style="display:flex;align-items:center;gap:6px;">
          ${typeof uiTaskPriorityBadge === 'function' ? uiTaskPriorityBadge(task.priority) : ''}
          ${isClassroom && likesCount > 0 ? `<span style="font-size:11px;font-weight:800;color:#2563eb;background:#eff6ff;border:1px solid #bfdbfe;padding:2px 8px;border-radius:99px;">👍 ${likesCount} Like${likesCount === 1 ? '' : 's'}</span>` : ''}
        </div>
      </div>

      ${threadHtml}

      ${footerOrForm}
    </div>
  `;

  uiOpenModal({
    id: 'task-comments-modal',
    title: `💬 Task Comments`,
    subtitle: task.title || '',
    bodyHtml,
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
