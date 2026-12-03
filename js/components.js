/**
 * Kids Study Tracker - Reusable UI Components
 * - Common Task Card Renderer (Parent View vs Child View)
 */

function renderTaskCard(task, isParent) {
  const isClassroomTask = task.source === 'classroom';
  const isCompleted = task.status === 'completed';
  const isSubmitted = task.status === 'submitted';
  const currentWeek = getCurrentStudyWeek();
  const isCarriedOver = !isCompleted && task.date < currentWeek.mondayStr;
  const isOverdue = !isCompleted && !isSubmitted && task.date < TODAY_STR;
  const activeSticker = task.sticker || task.praiseSticker;
  const activeStickerText = task.stickerText || task.praiseStickerText;
  const activeRemark = task.parentRemark || task.praiseNote || task.teacherRemarks;
  const approvedDateVal = task.completedAt || task.approvedAt;

  return `
    <div class="task-card ${isCompleted ? 'completed' : ''} ${isSubmitted ? 'submitted' : ''} ${isOverdue ? 'overdue' : ''}" id="task-${task.id}">
      <div class="task-card-header">
        <span class="task-subject">
          <span>${task.subjectIcon || '📚'}</span>
          <span>${task.subjectName}</span>
        </span>

        <div class="task-card-header-badges">
          ${typeof uiTaskPriorityBadge === 'function' ? uiTaskPriorityBadge(task.priority) : ''}
          ${isCompleted ? `
            <span class="badge-status completed">✓ Approved</span>
          ` : (
            isSubmitted ? `
              <span class="badge-status submitted">🔔 Awaiting Approval</span>
            ` : (
              task.revisionReason ? `
                <span class="badge-status" style="background: #fef3c7; color: #b45309; border: 1px solid #fde68a;">🔄 Revision Needed</span>
              ` : (
                isCarriedOver ? `
                  <span class="badge-status overdue">⚠️ Carried Over (${formatDisplayDate(task.date)})</span>
                ` : (
                  isOverdue ? `
                    <span class="badge-status overdue">⚠️ Pending from ${formatDisplayDate(task.date)}</span>
                  ` : `
                    <span class="badge-status pending-today">⏳ Due Today</span>
                  `
                )
              )
            )
          )}
          <span class="task-points-pill">
            ⭐ +${task.points} Pts
          </span>
        </div>
      </div>

      <!-- Task Title (Strictly no strikethrough) -->
      <div class="task-title">
        ${task.title}
      </div>

      ${task.description ? `
        <div style="font-size: 12.5px; color: var(--text-muted); margin: 4px 0 6px; line-height: 1.4;">
          ${escapeHtml(task.description)}
        </div>
      ` : ''}

      ${!isCompleted && !isSubmitted && task.revisionReason ? `
        <div style="background: #fffbeb; border: 1.5px solid #fde68a; border-radius: var(--radius-sm); padding: 9px 12px; margin: 8px 0; display: flex; align-items: flex-start; gap: 8px;">
          <span style="font-size: 20px; line-height: 1;">🔄</span>
          <div style="flex: 1; font-size: 12.5px;">
            <div style="font-size: 11px; font-weight: 800; color: #b45309; text-transform: uppercase; letter-spacing: 0.5px;">
              ${isClassroomTask ? 'Teacher Requested Revision:' : 'Parent Requested Revision:'}
            </div>
            <div style="font-size: 13px; font-weight: 700; color: #78350f; margin-top: 2px;">
              "${escapeHtml(task.revisionReason)}"
            </div>
          </div>
        </div>
      ` : ''}

      <div class="task-date-info">
        <span>📅 Assigned for: <strong>${formatDisplayDate(task.date)}</strong></span>
        ${isCarriedOver ? `<span style="color: var(--danger); font-weight: 700;">(Previous Week Task)</span>` : ''}
      </div>

      ${isSubmitted && task.submittedAt ? `
        <div class="task-submitted-info">
          <span>📬 Submitted by student on ${formatDisplayDateTime(task.submittedAt)}</span>
        </div>
      ` : ''}

      ${isCompleted && approvedDateVal ? `
        <div class="task-completed-info">
          <span>✅ ${isClassroomTask ? 'Teacher Approved on:' : 'Parent Approved on:'} ${formatDisplayDateTime(approvedDateVal)}</span>
        </div>
      ` : ''}

      ${isCompleted && (activeSticker || activeRemark) ? `
        <div style="background: linear-gradient(135deg, rgba(254, 243, 199, 0.55) 0%, rgba(253, 230, 138, 0.28) 100%); border: 1px solid #fde68a; border-radius: var(--radius-sm); padding: 9px 12px; margin: 8px 0 6px 0; display: flex; align-items: flex-start; gap: 10px;">
          <div style="font-size: 26px; line-height: 1; filter: drop-shadow(0 2px 3px rgba(0,0,0,0.1));">
            ${activeSticker || '⭐'}
          </div>
          <div style="flex: 1;">
            <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
              <span style="font-size: 11px; font-weight: 800; color: #b45309; text-transform: uppercase; letter-spacing: 0.5px;">${isClassroomTask ? "Teacher's Sticker:" : "Parent's Sticker:"}</span>
              <span style="font-size: 11px; font-weight: 700; color: #047857; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 1px 7px; border-radius: 99px;">
                ${escapeHtml(activeStickerText || 'Great Job!')}
              </span>
            </div>
            ${activeRemark ? `
              <div style="font-size: 13px; font-weight: 700; color: #78350f; margin-top: 3px; font-style: italic;">
                "${escapeHtml(activeRemark)}"
              </div>
            ` : ''}
          </div>
        </div>
      ` : ''}

      <!-- Parent Approval Control Bar (Home Tasks only; Classroom Tasks are approved by Teacher) -->
      ${isParent && isSubmitted && !isClassroomTask ? `
        <div class="parent-approval-box">
          <span style="font-size: 13px; font-weight: 700; color: #6b21a8;">
            Student finished this task! Ready to approve?
          </span>
          <div style="display: flex; gap: 8px;">
            <button class="btn-approve" onclick="openParentApproveModal('${task.id}')">
              ✅ Approve (+${task.points} pts)
            </button>
            <button class="btn-reject" onclick="handleParentRejectTask('${task.id}')" title="Ask child to redo task">
              🔄 Needs Revision
            </button>
          </div>
        </div>
      ` : ''}
      ${isParent && isSubmitted && isClassroomTask ? `
        <div style="background: #f5f3ff; border: 1px dashed #c4b5fd; border-radius: var(--radius-sm); padding: 8px 12px; margin: 8px 0; font-size: 12.5px; font-weight: 700; color: #6d28d9; display: flex; align-items: center; gap: 8px;">
          <span>🔔</span>
          <span>Submitted by student • Awaiting Teacher Approval</span>
        </div>
      ` : ''}

      <div class="task-meta">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span class="task-type-badge">
            🏷️ ${task.taskTypeName || task.taskType}
          </span>
          ${typeof renderTaskSocialBar === 'function' ? renderTaskSocialBar(task, isParent) : ''}
        </div>

        ${isParent ? (
          !isClassroomTask ? `
            <div class="task-actions-group">
              <button class="btn" style="width: auto; padding: 4px 10px; font-size: 12px; background: var(--bg-surface-alt); color: var(--text-main); border: 1px solid var(--border-color);" onclick="handleDuplicateTask('${task.id}')" title="Copy subject and details to Assign Task form">
                📋 Duplicate
              </button>
              ${!isCompleted ? `
                <button class="btn" style="width: auto; padding: 4px 10px; font-size: 12px; background: var(--slate-100); color: var(--slate-800); border: 1px solid var(--slate-300);" onclick="openEditTaskModal('${task.id}')">
                  ✏️ Edit Task
                </button>
              ` : ''}
              <button class="btn-outline-danger" style="padding: 4px 10px; font-size: 12px;" onclick="handleDeleteTask('${task.id}')">
                🗑️ Delete
              </button>
            </div>
          ` : `
            <span style="font-size: 11px; font-weight: 700; color: var(--text-muted);">🏫 Managed by Teacher</span>
          `
        ) : (
          !isCompleted && !isSubmitted ? `
            <button class="btn btn-submit-approval" style="width: auto;" onclick="handleChildSubmitTask('${task.id}')">
              📬 Submit for ${isClassroomTask ? 'Teacher' : 'Parent'} Approval (+${task.points} pts)
            </button>
          ` : (
            isSubmitted ? `
              <span style="color: #6b21a8; font-weight: 700; font-size: 13px;">
                ⏳ Sent to ${isClassroomTask ? 'Teacher' : 'Parent'} (Pending Approval)
              </span>
            ` : `
              <span style="color: var(--success-dark); font-weight: 700; font-size: 13px;">
                ✓ Points Awarded
              </span>
            `
          )
        )}
      </div>
    </div>
  `;
}

/**
 * Wraps a Classroom Task card with a distinct Emerald Classroom identification ribbon.
 */
function renderClassroomTaskWrapper(t, cardHtml, linkLabel = '📎 Worksheet ↗') {
  const clsObj = (typeof store.getClassroomById === 'function' && t.classroomId)
    ? store.getClassroomById(t.classroomId)
    : null;
  const clsInst = t.institutionName || (clsObj && clsObj.institution) || t.teacherName || 'Teacher';
  const clsName = t.classroomName || 'Classroom';
  const cleanCardHtml = cardHtml.replace(
    'class="task-card ',
    'style="margin-bottom:0;border:none;border-radius:0;box-shadow:none;" class="task-card '
  );

  return `
    <div style="border:1.5px solid #a7f3d0;border-left:4px solid #059669;border-radius:14px;overflow:hidden;margin-bottom:12px;background:var(--bg-surface);box-shadow:0 2px 8px rgba(5,150,105,0.06);">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;background:linear-gradient(90deg,#ecfdf5 0%,#f0fdfa 100%);border-bottom:1px solid #a7f3d0;padding:7px 12px;">
        <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;min-width:0;">
          <span style="display:inline-flex;align-items:center;gap:4px;background:#059669;color:#ffffff;font-size:10px;font-weight:800;letter-spacing:0.5px;padding:2px 8px;border-radius:99px;white-space:nowrap;">🏫 CLASSROOM</span>
          <span style="font-size:12px;font-weight:800;color:#065f46;">${escapeHtml(clsName)}</span>
          <span style="font-size:11.5px;font-weight:600;color:#047857;">• ${escapeHtml(clsInst)}</span>
        </div>
        ${t.attachmentUrl ? `<a href="${escapeHtml(t.attachmentUrl)}" target="_blank" rel="noopener noreferrer" style="background:#ffffff;color:#059669;border:1px solid #a7f3d0;padding:2px 9px;border-radius:99px;font-size:11px;font-weight:700;text-decoration:none;white-space:nowrap;">${linkLabel}</a>` : ''}
      </div>
      ${cleanCardHtml}
    </div>
  `;
}
