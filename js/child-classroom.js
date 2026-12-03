/**
 * Kids Study Tracker - Child Classroom Module
 * - Enrolled Classrooms Strip & Modal
 * - Classroom Announcements Banner
 * - Classroom Task Source Filtering
 */

var childTaskSourceFilter = 'all'; // 'all' | 'home' | 'tuition'
var childTaskClassroomFilter = 'all'; // 'all' | classroomId

function setChildTaskSourceFilter(src) {
  childTaskSourceFilter = src;
  childTaskClassroomFilter = 'all';
  renderApp();
}

function openChildClassroomTasks(classroomId = 'all') {
  childTaskSourceFilter = 'tuition';
  childTaskClassroomFilter = classroomId || 'all';
  setChildActiveTab('tasks', 'active');
}

function openChildEnrolledClassroomsModal(childId) {
  const enrolledClassrooms = (typeof store.getStudentClassrooms === 'function')
    ? store.getStudentClassrooms(childId, 'active')
    : [];
  const taskData = getChildWeeklyTaskData(childId);
  const activeClsTasks = (taskData.activeTasks || []).filter(t => t.source === 'classroom');

  const items = enrolledClassrooms.map(cls => ({
    cls,
    dueCount: activeClsTasks.filter(t => t.classroomId === cls.id).length
  })).sort((a, b) => b.dueCount - a.dueCount);

  const existing = document.getElementById('child-enrolled-classrooms-modal');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'child-enrolled-classrooms-modal';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.58);backdrop-filter:blur(3px);z-index:10045;display:flex;align-items:center;justify-content:center;padding:14px;';
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
  overlay.innerHTML = `
    <div class="card" style="width:100%;max-width:460px;max-height:85vh;padding:0;border-radius:16px;background:var(--bg-surface);box-shadow:0 24px 48px rgba(15,23,42,0.26);border:1px solid var(--border-color);display:flex;flex-direction:column;overflow:hidden;" onclick="event.stopPropagation()">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:14px 18px;border-bottom:1px solid var(--border-color);">
        <div>
          <h3 style="margin:0;font-size:16px;font-weight:800;color:var(--text-main);">🏫 My Classrooms (${items.length})</h3>
          <div style="font-size:11.5px;color:var(--text-muted);font-weight:600;">Tap any classroom to see your active homework</div>
        </div>
        <button type="button" onclick="document.getElementById('child-enrolled-classrooms-modal').remove()" style="width:30px;height:30px;border-radius:50%;border:1px solid var(--border-color);background:var(--bg-surface-alt);color:var(--text-muted);font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;">✕</button>
      </div>
      <div style="padding:14px 18px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;">
        ${items.map(({ cls, dueCount }) => `
          <button type="button" onclick="document.getElementById('child-enrolled-classrooms-modal').remove(); openChildClassroomTasks('${escapeHtml(cls.id)}');" style="width:100%;text-align:left;padding:11px 13px;border-radius:12px;border:1px solid #a7f3d0;background:#ecfdf5;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:10px;font-family:inherit;">
            <div style="min-width:0;flex:1;">
              <div style="font-size:13.5px;font-weight:800;color:#065f46;">🏫 ${escapeHtml(cls.name)}</div>
              <div style="font-size:11.5px;color:#047857;margin-top:2px;">${escapeHtml(cls.institution || cls.teacherName || 'Classroom')} • ${escapeHtml(cls.code)}</div>
            </div>
            <span style="font-size:11.5px;font-weight:800;padding:4px 10px;border-radius:99px;background:#ffffff;color:${dueCount > 0 ? '#059669' : '#64748b'};border:1px solid #a7f3d0;white-space:nowrap;flex-shrink:0;">
              ${dueCount > 0 ? `📝 ${dueCount} active` : '✓ 0 due'} ➔
            </span>
          </button>
        `).join('')}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 18px;background:var(--bg-surface-alt);border-top:1px solid var(--border-color);">
        <button type="button" onclick="document.getElementById('child-enrolled-classrooms-modal').remove(); openChildClassroomTasks('all');" class="btn btn-secondary" style="height:34px;padding:0 12px;font-size:12px;font-weight:700;">All Classroom Tasks (${activeClsTasks.length})</button>
        <button type="button" onclick="document.getElementById('child-enrolled-classrooms-modal').remove()" class="btn btn-primary" style="height:34px;padding:0 16px;font-size:12.5px;font-weight:700;">Close</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
}

function renderChildEnrolledClassroomsStrip(childId, activeTasks, enrolledClassrooms) {
  if (!enrolledClassrooms || enrolledClassrooms.length === 0) return '';
  const activeClsTasks = (activeTasks || []).filter(t => t.source === 'classroom');
  const totalActiveCount = activeClsTasks.length;
  const enriched = enrolledClassrooms.map(cls => ({
    cls,
    dueCount: activeClsTasks.filter(t => t.classroomId === cls.id).length
  })).sort((a, b) => b.dueCount - a.dueCount);

  const visiblePills = enriched.slice(0, 2);
  const extraCount = enriched.length - visiblePills.length;

  return `
    <div style="padding:10px 14px;margin-bottom:16px;border-radius:12px;background:linear-gradient(90deg,#ecfdf5 0%,#f0fdfa 100%);border:1px solid #a7f3d0;border-left:4px solid #059669;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;box-shadow:var(--shadow-sm);">
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;min-width:0;">
        <button type="button" onclick="openChildEnrolledClassroomsModal('${escapeHtml(childId)}')" style="background:#059669;color:#ffffff;border:none;border-radius:99px;padding:4px 10px;font-size:11.5px;font-weight:800;cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;">
          🏫 ${enrolledClassrooms.length} Classroom${enrolledClassrooms.length === 1 ? '' : 's'}
        </button>
        ${visiblePills.map(({ cls, dueCount }) => `
          <button type="button" onclick="openChildClassroomTasks('${escapeHtml(cls.id)}')" title="View tasks from ${escapeHtml(cls.name)}" style="background:#ffffff;color:#065f46;border:1px solid #a7f3d0;border-radius:99px;padding:4px 10px;font-size:11.5px;font-weight:700;cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;">
            <span>${escapeHtml(cls.name)}</span>
            <span style="font-size:10.5px;font-weight:800;color:${dueCount > 0 ? '#059669' : '#64748b'};">• ${dueCount} due</span>
          </button>
        `).join('')}
        ${extraCount > 0 ? `
          <button type="button" onclick="openChildEnrolledClassroomsModal('${escapeHtml(childId)}')" style="background:#ffffff;color:#047857;border:1px dashed #34d399;border-radius:99px;padding:4px 10px;font-size:11.5px;font-weight:800;cursor:pointer;font-family:inherit;white-space:nowrap;">
            +${extraCount} more ▾
          </button>
        ` : ''}
      </div>
      <button type="button" onclick="openChildClassroomTasks('all')" style="background:#ffffff;color:#059669;border:1px solid #a7f3d0;border-radius:99px;padding:5px 12px;font-size:11.5px;font-weight:800;cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;flex-shrink:0;">
        📝 ${totalActiveCount} Active Task${totalActiveCount === 1 ? '' : 's'} ➔
      </button>
    </div>
  `;
}

function renderChildClassroomNoticeBanner(hasJoinedClassroom, classroomNotices) {
  if (!hasJoinedClassroom || !classroomNotices || classroomNotices.length === 0) return '';
  const latest = classroomNotices[0];
  return `
    <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:var(--radius-md);padding:12px 14px;margin-bottom:16px;display:flex;flex-direction:column;gap:4px;">
      <div style="font-size:12px;font-weight:800;color:#92400e;">📢 ${escapeHtml(latest.classroomName)} Announcement:</div>
      <div style="font-size:13px;font-weight:600;color:#78350f;">${escapeHtml(latest.message)}</div>
      ${latest.attachmentUrl ? `<a href="${escapeHtml(latest.attachmentUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:12px;font-weight:700;color:var(--primary);">📎 Open Study Material</a>` : ''}
    </div>
  `;
}
