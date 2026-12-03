/**
 * Kids Study Tracker - Child Hub Widgets Module
 * - Points & Weekend Goal + Trophy Cabinet Gateway
 * - 7-Day Weekly Study Journey & Daily Streak
 * - Subject Study Focus Donut Chart
 * - Today's Activity Progress Ring & "Up Next" Focus Card
 */

function getStudyWeek7Days(mondayDate) {
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const fullNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const mon = new Date(mondayDate);
  return dayNames.map((name, i) => {
    const d = new Date(mon);
    d.setDate(mon.getDate() + i);
    return {
      index: i,
      name,
      fullName: fullNames[i],
      date: d,
      dateNum: d.getDate(),
      dateStr: getFormattedDate(d),
      isWeekend: i >= 5
    };
  });
}

function getChildStreakDays(allTasks) {
  if (!allTasks || allTasks.length === 0) return 0;
  const completedDates = new Set(allTasks.filter(t => t.status === 'completed' && t.date).map(t => t.date));
  let streak = 0;
  const checkDate = new Date();

  if (completedDates.has(getFormattedDate(checkDate))) {
    streak++;
    checkDate.setDate(checkDate.getDate() - 1);
  } else {
    checkDate.setDate(checkDate.getDate() - 1);
    if (!completedDates.has(getFormattedDate(checkDate))) return 0;
  }

  for (let i = 0; i < 30; i++) {
    if (!completedDates.has(getFormattedDate(checkDate))) break;
    streak++;
    checkDate.setDate(checkDate.getDate() - 1);
  }
  return streak;
}

function renderChildWidgetHeader(icon, title, subtitle, rightHtml = '') {
  return uiTag('div', { className: 'cw-card-head' }, [
    uiTag('div', { className: 'cw-card-title-wrap' }, [
      uiTag('span', { style: 'font-size: 20px;' }, icon),
      uiTag('div', {}, [
        uiTag('h3', { className: 'cw-card-title' }, title),
        uiTag('span', { className: 'cw-card-sub' }, subtitle)
      ])
    ]),
    rightHtml
  ]);
}

function renderChildPointsGoalWidget({ currentUser, reward, rewardHistory, streakDays }) {
  const weeklyPts = currentUser.weeklyPoints || 0;
  const targetPts = reward ? reward.targetPoints : 100;
  const progressPct = Math.min(100, Math.round((weeklyPts / targetPts) * 100));
  const syllabusLabel = currentUser.syllabus && currentUser.syllabus.includes('CBSE') ? '🏛️ CBSE' : '🌴 Kerala State Syllabus';

  const streakHtml = streakDays > 0
    ? uiTag('div', { className: 'cw-streak-pill', title: 'Consecutive days studying!' }, `<span>🔥</span><span>${streakDays}-Day Streak</span>`)
    : uiTag('div', { className: 'cw-streak-pill', style: 'font-weight: 700; font-size: 12px;' }, '<span>⚡</span><span>Study Time!</span>');

  return `
    <div class="points-banner" style="margin-bottom: 16px;">
      <div class="points-top">
        <div>
          <div class="points-greeting">Hi, ${escapeHtml(currentUser.name)}! 👋</div>
          <div class="points-subtitle">${getGradeLabel(currentUser.grade)} • ${syllabusLabel}</div>
        </div>
        <div style="display: flex; align-items: center; gap: 10px;">
          ${streakHtml}
          <div class="points-score-box">
            <div class="points-number">⭐ ${weeklyPts}</div>
            <div class="points-label">Points this week</div>
          </div>
        </div>
      </div>

      <div class="goal-progress-box" style="margin-top: 14px;">
        <div class="goal-desc">
          <span>🎯 Weekend Target: <strong>${reward ? escapeHtml(reward.prizeName) : 'Weekend Treat 🍦'}</strong></span>
          <span><strong>${weeklyPts}</strong> / ${targetPts} pts</span>
        </div>
        <div class="progress-bar-container"><div class="progress-bar-fill" style="width: ${progressPct}%;"></div></div>
        <div class="goal-footer">
          <span>${progressPct}% complete</span>
          <span>${weeklyPts >= targetPts ? '🎉 Target Unlocked!' : `${targetPts - weeklyPts} more points to win!`}</span>
        </div>

        <div class="trophy-cabinet-gateway">
          <div class="trophy-gateway-left">
            <span style="font-size: 18px; flex-shrink: 0;">🏆</span>
            <span class="trophy-gateway-title">Trophy Cabinet:</span>
            <span class="trophy-gateway-badge"><span>${rewardHistory.length} Won</span><span>🎉</span></span>
            ${rewardHistory.length > 0 ? `<span class="trophy-gateway-latest">(Latest: ${escapeHtml(rewardHistory[0].prizeName)})</span>` : ''}
          </div>
          <button type="button" class="btn-trophy-gateway" onclick="openChildTrophyModal()"><span>Open Trophy Case</span> 🥇</button>
        </div>
      </div>
    </div>
  `;
}

function renderChildWeeklyJourneyWidget({ currentWeek, week7Days, allTasks, completedThisWeekTasks, dashboardAllTasks }) {
  // Single-pass index by date for O(N) rendering
  const tasksByDate = new Map();
  (allTasks || []).forEach(t => {
    if (!t.date) return;
    if (!tasksByDate.has(t.date)) tasksByDate.set(t.date, []);
    tasksByDate.get(t.date).push(t);
  });

  const dayTiles = week7Days.map(day => {
    const dayTasks = tasksByDate.get(day.dateStr) || [];
    const dayDone = dayTasks.filter(t => t.status === 'completed').length;
    const isPast = day.dateStr < TODAY_STR;
    const isToday = day.dateStr === TODAY_STR;

    let badgeText = dayTasks.length > 0 ? `${dayDone}/${dayTasks.length}` : (day.isWeekend ? '🌴' : '—');
    let bg = 'var(--bg-surface-alt)', border = 'var(--border-color)', color = 'var(--text-muted)';

    if (isPast) {
      if (dayTasks.length > 0 && dayDone === dayTasks.length) {
        bg = 'var(--success-light)'; border = 'var(--success)'; color = 'var(--success-dark)'; badgeText = '✓ Done';
      } else if (dayTasks.length > 0) {
        bg = 'var(--warning-light)'; border = 'var(--warning)'; color = 'var(--warning-dark)'; badgeText = `${dayDone}/${dayTasks.length}`;
      } else {
        badgeText = day.isWeekend ? '🌴 Rest' : '—';
      }
    } else if (isToday) {
      bg = 'var(--primary-light)'; border = 'var(--primary)'; color = 'var(--primary)';
      badgeText = dayTasks.length > 0 ? `${dayDone}/${dayTasks.length}` : 'Today';
    }

    const tileStyle = `background:${bg};border:${isToday ? '2px solid var(--primary)' : `1px solid ${border}`};box-shadow:${isToday ? '0 0 0 3px var(--primary-glow)' : 'none'};`;
    return uiTag('div', { className: 'cw-day-tile', style: tileStyle }, [
      uiTag('span', { className: 'cw-day-name', style: `color:${color};` }, day.name),
      uiTag('span', { className: 'cw-day-num', style: `color:${isToday ? 'var(--primary)' : 'var(--text-main)'};` }, String(day.dateNum)),
      uiTag('span', { className: 'cw-day-badge', style: `color:${color};` }, badgeText)
    ]);
  }).join('');

  const rightPill = uiBadge(`⭐ ${completedThisWeekTasks.length} / ${dashboardAllTasks.length} Tasks Done`, 'emerald', { style: 'font-size:12px;padding:3px 10px;' });

  return uiTag('div', { className: 'cw-card' }, [
    renderChildWidgetHeader('📅', 'Weekly Study Journey', `Monday – Sunday (${escapeHtml(currentWeek.displayLabel)})`, rightPill),
    uiTag('div', { className: 'cw-day-grid' }, dayTiles),
    uiTag('div', { style: 'margin-top:10px;font-size:12px;color:var(--text-muted);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;' }, [
      uiTag('span', {}, '💡 <em>Consistency is key! Daily studies help unlock weekend prizes faster.</em>'),
      uiTag('span', { style: 'font-weight:700;color:var(--primary);' }, `Weekly Momentum: ${completedThisWeekTasks.length} Done`)
    ])
  ]);
}

function renderChildSubjectDonutWidget(completedThisWeekTasks) {
  const SLICE_COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#06b6d4', '#ec4899', '#8b5cf6', '#f97316', '#3b82f6', '#14b8a6', '#84cc16'];
  const subjectMap = {};
  (completedThisWeekTasks || []).forEach(t => {
    const key = t.subjectName || 'Other';
    if (!subjectMap[key]) subjectMap[key] = { name: key, icon: t.subjectIcon || '📚', count: 0, points: 0 };
    subjectMap[key].count++;
    subjectMap[key].points += (t.points || 0);
  });

  const subjectStudyList = Object.values(subjectMap).sort((a, b) => b.count - a.count || b.points - a.points);
  const totalDone = completedThisWeekTasks.length;
  const topSubject = subjectStudyList[0] || null;
  const topPill = topSubject
    ? uiTag('div', { style: 'font-size:11.5px;font-weight:700;color:var(--primary);background:var(--primary-light);border:1px solid var(--border-color);padding:3px 10px;border-radius:99px;' },
        `⭐ Top Focus: <strong>${escapeHtml(topSubject.name)}</strong> (${topSubject.count} closed)`)
    : '';

  if (subjectStudyList.length === 0) {
    return uiTag('div', { className: 'cw-card' }, [
      renderChildWidgetHeader('📊', 'Subject Study Distribution', 'Time &amp; tasks spent per subject this week', topPill),
      uiTag('div', { className: 'cw-empty-box' }, '📖 Complete your daily study tasks to unlock your Subject Pie Chart breakdown here!')
    ]);
  }

  let acc = 0;
  const circ = 289.027; // 2 * PI * 46
  const slicesSvg = subjectStudyList.map((s, idx) => {
    s.color = SLICE_COLORS[idx % SLICE_COLORS.length];
    const len = totalDone > 0 ? (s.count / totalDone) * circ : 0;
    const offset = -acc;
    acc += len;
    return `<circle cx="65" cy="65" r="46" fill="none" stroke="${s.color}" stroke-width="18" stroke-dasharray="${len} ${circ - len}" stroke-dashoffset="${offset}" style="transition:all 0.4s ease;"></circle>`;
  }).join('');

  const legendRows = subjectStudyList.map(s => {
    const pct = totalDone > 0 ? Math.round((s.count / totalDone) * 100) : 0;
    return `
      <div class="cw-legend-row">
        <div style="display:flex;align-items:center;gap:6px;min-width:0;flex:1;">
          <span style="width:8px;height:8px;border-radius:2px;background:${s.color};flex-shrink:0;"></span>
          <span style="font-size:12px;">${s.icon}</span>
          <span style="font-size:11.5px;font-weight:600;color:var(--text-main);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(s.name)}</span>
        </div>
        <div style="display:flex;align-items:center;gap:5px;flex-shrink:0;">
          <span style="font-size:10.5px;font-weight:600;color:var(--text-muted);">${s.count} (${pct}%)</span>
          <span style="font-size:10px;font-weight:800;color:#d97706;background:#fffbeb;border:1px solid #fde68a;padding:1px 5px;border-radius:99px;">+${s.points} pts</span>
        </div>
      </div>
    `;
  }).join('');

  const body = `
    <div class="cw-donut-layout">
      <div style="position:relative;width:130px;height:130px;flex-shrink:0;">
        <svg width="130" height="130" viewBox="0 0 130 130" style="transform:rotate(-90deg);">
          <circle cx="65" cy="65" r="46" fill="none" stroke="var(--border-color)" stroke-width="18"></circle>${slicesSvg}
        </svg>
        <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;">
          <span style="font-size:20px;font-weight:800;color:var(--text-main);line-height:1;">${totalDone}</span>
          <span style="font-size:10px;font-weight:700;color:var(--slate-700);text-transform:uppercase;letter-spacing:0.5px;margin-top:3px;">Tasks Done</span>
        </div>
      </div>
      <div class="cw-donut-legend">${legendRows}</div>
    </div>
  `;

  return uiTag('div', { className: 'cw-card', style: 'padding: 18px;' }, [
    renderChildWidgetHeader('📊', 'Subject Study Distribution', 'Time &amp; tasks spent per subject this week', topPill),
    body
  ]);
}

function renderChildTodayFocusWidget({ todayTasks, todayCompleted, todayPending, todayPct }) {
  const statusMsg = todayPending.length === 0 && todayTasks.length > 0
    ? '🎉 All finished for today! Excellent job!'
    : `${todayPending.length} pending task(s) left for today.`;

  return `
    <div class="cw-focus-card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h3 class="cw-card-title" style="display:flex;align-items:center;gap:6px;"><span>🎯</span><span>Today's Progress</span></h3>
      </div>
      <div style="display:flex;align-items:center;gap:16px;padding:10px 0;">
        <div style="position:relative;width:88px;height:88px;flex-shrink:0;">
          <svg width="88" height="88" viewBox="0 0 88 88" style="transform:rotate(-90deg);">
            <circle cx="44" cy="44" r="36" fill="none" stroke="var(--border-color)" stroke-width="8"></circle>
            <circle cx="44" cy="44" r="36" fill="none" stroke="var(--primary)" stroke-width="8" stroke-dasharray="226.2" stroke-dashoffset="${226.2 * (1 - todayPct / 100)}" stroke-linecap="round" style="transition:stroke-dashoffset 0.5s ease;"></circle>
          </svg>
          <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;">
            <span style="font-size:17px;font-weight:800;color:var(--text-main);">${todayPct}%</span>
          </div>
        </div>
        <div>
          <div style="font-size:14px;font-weight:800;color:var(--text-main);margin-bottom:4px;">${todayCompleted.length} of ${todayTasks.length} Completed</div>
          <div style="font-size:12px;color:var(--text-muted);line-height:1.4;margin-bottom:8px;">${statusMsg}</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <span class="ui-badge ui-badge-emerald" style="font-size:11px;padding:1px 7px;">✓ ${todayCompleted.length} Done</span>
            <span class="ui-badge" style="font-size:11px;padding:1px 7px;color:#b45309;background:#fffbeb;border:1px solid #fde68a;">⏳ ${todayPending.length} Pending</span>
          </div>
        </div>
      </div>
      <button type="button" onclick="setChildActiveTab('tasks', 'active')" style="background:none;border:1px dashed var(--primary);color:var(--primary);border-radius:var(--radius-sm);padding:8px 12px;font-size:12.5px;font-weight:700;cursor:pointer;text-align:center;margin-top:10px;transition:background 0.2s;" onmouseover="this.style.background='var(--primary-light)'" onmouseout="this.style.background='none'">
        View Today's Tasks Checklist ➔
      </button>
    </div>
  `;
}

function renderChildUpNextWidget(upNextTask) {
  const ptsPill = upNextTask
    ? `<span class="ui-badge" style="font-size:11px;color:#d97706;background:#fffbeb;border:1px solid #fde68a;padding:2px 8px;">⭐ +${upNextTask.points} Pts</span>`
    : '';

  let innerHtml = '';
  if (!upNextTask) {
    innerHtml = `
      <div class="cw-empty-box" style="padding:26px 12px;">
        <div style="font-size:32px;margin-bottom:6px;">🌟</div>
        <div style="font-size:14px;font-weight:800;color:var(--text-main);margin-bottom:2px;">All Caught Up!</div>
        <div style="font-size:12px;color:var(--text-muted);">You have completed all active study tasks. Great job!</div>
      </div>
    `;
  } else {
    const revBanner = upNextTask.status === 'pending' && upNextTask.revisionReason
      ? `<div style="background:#fffbeb;border:1.5px solid #fde68a;border-radius:var(--radius-sm);padding:9px 12px;margin-bottom:12px;display:flex;align-items:flex-start;gap:8px;">
           <span style="font-size:18px;line-height:1;">🔄</span>
           <div style="font-size:12px;text-align:left;">
             <div style="font-weight:800;color:#b45309;text-transform:uppercase;font-size:10px;letter-spacing:0.5px;">Parent Requested Revision:</div>
             <div style="color:#78350f;font-weight:700;margin-top:2px;">"${escapeHtml(upNextTask.revisionReason)}"</div>
           </div>
         </div>`
      : '';

    const actionHtml = upNextTask.status === 'submitted'
      ? `<div style="background:#faf5ff;border:1px solid #d8b4fe;border-radius:var(--radius-sm);padding:10px;font-size:12.5px;color:#6b21a8;font-weight:700;text-align:center;">🔔 Submitted! Awaiting Parent Approval (+${upNextTask.points} pts)</div>`
      : uiButton({ label: `✓ Complete & Submit for Approval (+${upNextTask.points} pts)`, variant: 'primary', onclick: `handleChildSubmitTask('${upNextTask.id}')`, style: 'width:100%;padding:11px;font-size:13.5px;font-weight:800;box-shadow:var(--shadow-sm);' });

    innerHtml = `
      <div style="background:var(--bg-surface-alt);border:1px solid var(--border-color);border-radius:var(--radius-sm);padding:12px;margin-bottom:12px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:12px;font-weight:700;color:var(--primary);margin-bottom:4px;">
          <div style="display:flex;align-items:center;gap:6px;">
            <span>${upNextTask.subjectIcon || '📚'}</span>
            <span>${escapeHtml(upNextTask.subjectName)}</span>
          </div>
          ${typeof uiTaskPriorityBadge === 'function' ? uiTaskPriorityBadge(upNextTask.priority) : ''}
        </div>
        <div style="font-size:14.5px;font-weight:800;color:var(--text-main);line-height:1.35;margin-bottom:6px;">${escapeHtml(upNextTask.title)}</div>
        <div style="font-size:11.5px;color:var(--text-muted);display:flex;align-items:center;gap:8px;">
          <span>📅 Due: <strong>${formatDisplayDate(upNextTask.date)}</strong></span>
          ${upNextTask.taskTypeName ? `<span>• ${escapeHtml(upNextTask.taskTypeName)}</span>` : ''}
        </div>
      </div>
      ${revBanner}
      ${actionHtml}
    `;
  }

  return `
    <div class="cw-focus-card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <h3 class="cw-card-title" style="display:flex;align-items:center;gap:6px;"><span>⚡</span><span>Up Next Focus</span></h3>
        ${ptsPill}
      </div>
      ${innerHtml}
    </div>
  `;
}

function renderChildWidgetsPage({ currentUser, taskData, enrolledClassrooms, hasJoinedClassroom, classroomNotices }) {
  const { currentWeek, activeTasks, completedThisWeekTasks, dashboardAllTasks, allTasks } = taskData;
  const reward = store.getRewardForChild(currentUser.id);
  const rewardHistory = store.getRewardHistoryForChild(currentUser.id);
  const streakDays = getChildStreakDays(allTasks);
  const week7Days = getStudyWeek7Days(currentWeek.monday);

  const todayTasks = (allTasks || []).filter(t => t.date === TODAY_STR);
  const todayCompleted = todayTasks.filter(t => t.status === 'completed');
  const todayPending = todayTasks.filter(t => t.status !== 'completed');
  const todayPct = todayTasks.length > 0
    ? Math.round((todayCompleted.length / todayTasks.length) * 100)
    : (completedThisWeekTasks.length > 0 ? 100 : 0);

  const sortByPriority = (list) => (typeof getTaskPriorityWeight === 'function')
    ? [...list].sort((a, b) => getTaskPriorityWeight(a.priority) - getTaskPriorityWeight(b.priority))
    : list;
  const upNextTask = sortByPriority(todayPending)[0] || sortByPriority(activeTasks)[0] || null;

  return [
    renderChildPointsGoalWidget({ currentUser, reward, rewardHistory, streakDays }),
    renderChildEnrolledClassroomsStrip(currentUser.id, activeTasks, enrolledClassrooms),
    renderChildClassroomNoticeBanner(hasJoinedClassroom, classroomNotices),
    renderChildWeeklyJourneyWidget({ currentWeek, week7Days, allTasks, completedThisWeekTasks, dashboardAllTasks }),
    renderChildSubjectDonutWidget(completedThisWeekTasks),
    uiTag('div', { className: 'cw-focus-deck' }, [
      renderChildTodayFocusWidget({ todayTasks, todayCompleted, todayPending, todayPct }),
      renderChildUpNextWidget(upNextTask)
    ])
  ].join('');
}
