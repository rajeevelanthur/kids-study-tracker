/**
 * Kids Study Tracker - Parent Weekend Rewards & Trophy Case
 * Function-oriented UI built with ui-kit.js
 */

function renderParentRewardsTab(child) {
  if (!child) {
    return uiTag('div', { className: 'empty-state' }, [
      uiTag('div', { className: 'empty-state-icon' }, '🏆'),
      uiTag('div', { className: 'empty-state-title' }, 'No child profile selected'),
      uiTag('p', {}, 'Please select or add a student profile to configure weekend reward goals.')
    ]);
  }

  const currentReward = store.getRewardForChild(child.id);
  const rewardHistory = store.getRewardHistoryForChild(child.id);
  const weeklyPts = child.weeklyPoints || 0;
  const targetPts = currentReward ? currentReward.targetPoints : 100;
  const progressPct = Math.min(100, Math.round((weeklyPts / targetPts) * 100));
  const isAchieved = weeklyPts >= targetPts;

  const goalBox = uiTag('div', { style: 'background: var(--slate-100); border-radius: var(--radius-md); padding: 16px; margin-bottom: 18px;' }, [
    uiTag('div', { style: 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; flex-wrap: wrap; gap: 8px;' }, [
      uiTag('span', { style: 'font-size: 14px; font-weight: 700; color: var(--slate-800);' }, 'Active Weekend Goal:'),
      uiTag('div', { style: 'display: flex; align-items: center; gap: 8px;' }, [
        uiTag('span', { className: 'task-points-pill' }, `⭐ ${weeklyPts} / ${targetPts} Points`),
        uiButton({
          label: '🔄 Reset Stars',
          variant: 'outline-danger',
          onclick: `handleResetWeeklyStars('${child.id}', '${escapeHtml(child.name)}')`,
          style: 'font-size: 11px; padding: 4px 9px; border-radius: var(--radius-sm);',
          title: 'Reset weekly points to 0 at any time'
        })
      ])
    ]),
    uiTag('p', { style: 'font-size: 16px; font-weight: 700; color: var(--primary); margin-bottom: 10px;' },
      currentReward ? escapeHtml(currentReward.prizeName) : 'No reward set yet'
    ),
    uiTag('div', { className: 'progress-bar-container', style: 'background: var(--slate-300);' },
      uiTag('div', { className: 'progress-bar-fill', style: `width: ${progressPct}%; background: ${isAchieved ? '#10b981' : '#4f46e5'};` })
    ),
    uiTag('div', { style: 'display: flex; justify-content: space-between; font-size: 12px; font-weight: 600; margin-top: 4px; color: var(--slate-600);' }, [
      uiTag('span', {}, `${progressPct}% Completed`),
      uiTag('span', {}, isAchieved ? '🎯 Target Achieved!' : `${targetPts - weeklyPts} points remaining`)
    ])
  ]);

  const achievedBanner = isAchieved
    ? uiTag('div', { style: 'background: var(--success-light); border: 1px solid #a7f3d0; border-radius: var(--radius-sm); padding: 14px; margin-bottom: 16px; text-align: center;' }, [
        uiTag('div', { style: 'font-size: 24px; margin-bottom: 4px;' }, '🏆🎉'),
        uiTag('h4', { style: 'font-size: 15px; font-weight: 700; color: #065f46;' }, 'Target Reached! Weekend Reward Earned!'),
        uiTag('p', { style: 'font-size: 13px; color: #047857; margin-bottom: 12px;' }, 'You can hand over the prize and reset the weekly points for next week.'),
        uiButton({
          label: '🎁 Mark Reward Given & Reset Week',
          variant: 'success',
          onclick: `handleClaimReward('${child.id}')`,
          style: 'width: auto; padding: 8px 18px; margin: 0 auto;'
        })
      ])
    : '';

  const goalForm = uiTag('form', { onsubmit: 'handleSaveReward(event)' }, [
    uiTag('input', { type: 'hidden', name: 'childId', value: child.id }),
    uiFormGroup('Promised Weekend Reward / Prize', uiInput({
      type: 'text',
      name: 'prizeName',
      value: currentReward ? currentReward.prizeName : 'Weekend Ice Cream & Park Outing 🍦',
      placeholder: 'e.g. Favorite Dinner, New Book, Trip to Beach...',
      required: true
    })),
    uiFormGroup('Target Points for This Week', uiInput({
      type: 'number',
      name: 'targetPoints',
      value: targetPts,
      min: 20,
      max: 500,
      required: true
    })),
    uiButton({ label: '💾 Save Weekend Reward Goal', type: 'submit', variant: 'primary', style: 'margin-top: 10px;' })
  ]);

  const goalCard = uiTag('div', { className: 'card', style: 'border-top: 4px solid var(--primary);' }, [
    uiTag('div', { className: 'section-head' }, [
      uiTag('h3', { className: 'section-title' }, 'Weekend Prize & Goals'),
      uiTag('span', { style: 'font-size: 13px; font-weight: 600; color: var(--primary);' }, escapeHtml(child.name))
    ]),
    goalBox,
    achievedBanner,
    uiTag('h4', { style: 'font-size: 15px; font-weight: 700; margin-bottom: 12px; color: var(--slate-900);' }, 'Update Weekend Goal / Prize'),
    goalForm
  ]);

  const historyRows = rewardHistory.map(h => {
    const dateStr = h.rewardedAt
      ? new Date(h.rewardedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
      : (h.weekLabel || 'Past Week');
    return uiTag('tr', {}, [
      uiTag('td', { style: 'padding: 12px 14px; font-weight: 700; color: var(--primary);' }, escapeHtml(h.prizeName || 'Weekend Reward')),
      uiTag('td', { style: 'padding: 12px 14px; font-size: 12px; color: var(--text-muted);' }, [
        uiTag('div', { style: 'font-weight: 600; color: var(--text-main);' }, escapeHtml(h.weekLabel || 'Week Goal Completed')),
        uiTag('div', { style: 'font-size: 11px;' }, `Awarded on ${escapeHtml(dateStr)}`)
      ]),
      uiTag('td', { style: 'padding: 12px 14px; text-align: center;' },
        uiTag('span', { className: 'task-points-pill', style: 'font-size: 12px; font-weight: 700;' }, `⭐ ${h.pointsAchieved || h.targetPoints || 100} / ${h.targetPoints || 100}`)
      ),
      uiTag('td', { style: 'padding: 12px 14px; text-align: center;' },
        uiTag('span', { style: 'display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; border-radius: 99px; font-size: 11px; font-weight: 700;' }, '🎁 Handed Over')
      ),
      uiTag('td', { style: 'padding: 12px 14px; text-align: right;' },
        uiButton({
          label: '🗑️',
          variant: 'outline-danger',
          onclick: `handleDeleteRewardHistory('${h.id}', '${escapeHtml(h.prizeName || 'Prize')}')`,
          style: 'padding: 4px 8px; font-size: 11px;',
          title: 'Delete this entry'
        })
      )
    ]);
  });

  const historyBody = rewardHistory.length === 0
    ? uiTag('div', { style: 'text-align: center; padding: 24px 16px; background: var(--bg-surface-alt); border-radius: var(--radius-md); border: 1px dashed var(--border-color);' }, [
        uiTag('div', { style: 'font-size: 28px; margin-bottom: 6px;' }, '🎁'),
        uiTag('div', { style: 'font-size: 14px; font-weight: 700; color: var(--text-main);' }, `No prizes awarded yet for ${escapeHtml(child.name)}`),
        uiTag('div', { style: 'font-size: 12px; color: var(--text-muted); margin-top: 4px;' }, 'When target stars are reached and you click "Mark Reward Given", awarded prizes will be recorded here!')
      ])
    : uiTag('div', { className: 'report-table-wrapper', style: 'border: 1px solid var(--border-color); border-radius: var(--radius-sm); overflow-x: auto;' },
        uiTag('table', { className: 'report-table', style: 'min-width: 580px; width: 100%; margin: 0;' }, [
          uiTag('thead', {}, uiTag('tr', { style: 'background: var(--bg-surface-alt);' }, [
            uiTag('th', { style: 'padding: 10px 14px; color: var(--text-main);' }, '🏆 Prize Awarded'),
            uiTag('th', { style: 'padding: 10px 14px; color: var(--text-main);' }, '📅 Week / Date'),
            uiTag('th', { style: 'padding: 10px 14px; color: var(--text-main); text-align: center;' }, '⭐ Stars Reached'),
            uiTag('th', { style: 'padding: 10px 14px; color: var(--text-main); text-align: center;' }, 'Status'),
            uiTag('th', { style: 'padding: 10px 14px; color: var(--text-main); text-align: right;' }, 'Action')
          ])),
          uiTag('tbody', {}, historyRows)
        ])
      );

  const historyCard = uiTag('div', { className: 'card', style: 'margin-top: 18px;' }, [
    uiTag('div', { className: 'section-head', style: 'margin-bottom: 12px;' }, [
      uiTag('div', { style: 'display: flex; align-items: center; gap: 8px;' }, [
        uiTag('span', { style: 'font-size: 20px;' }, '📜'),
        uiTag('h3', { className: 'section-title' }, 'Prize &amp; Reward History')
      ]),
      uiTag('span', { style: 'font-size: 12px; font-weight: 600; color: var(--text-muted);' }, `${rewardHistory.length} Record${rewardHistory.length === 1 ? '' : 's'}`)
    ]),
    historyBody
  ]);

  return goalCard + historyCard;
}

function handleSaveReward(e) {
  e.preventDefault();
  const form = e.target;
  const childId = form.childId.value;
  const prizeName = form.prizeName.value.trim();
  const targetPoints = parseInt(form.targetPoints.value, 10);

  if (!targetPoints || targetPoints < 10) {
    showToast('Please enter a valid target points value (min 10 points).', 'warning');
    return;
  }

  store.saveRewardGoal(childId, prizeName, targetPoints);
  showToast(`Weekend Reward Goal updated (${targetPoints} pts)! 🎯`, 'success');
  renderApp();
}

function handleClaimReward(childId) {
  showConfirmDialog({
    title: 'Claim Weekend Reward? 🎉',
    message: 'Mark this weekend reward as awarded and reset weekly points for a fresh new study week?',
    icon: '🎁',
    confirmText: 'Award Reward',
    isDanger: false,
    onConfirm: () => {
      store.markRewardGiven(childId);
      triggerConfetti();
      showToast('Weekend reward marked as awarded! 🌟', 'success');
      renderApp();
    }
  });
}

function handleResetWeeklyStars(childId, childName) {
  showConfirmDialog({
    title: 'Reset Weekly Stars? 🔄',
    message: `Are you sure you want to reset ${childName}'s weekly stars to 0? (Lifetime total points will be preserved).`,
    icon: '⭐',
    confirmText: 'Yes, Reset Stars',
    isDanger: true,
    onConfirm: () => {
      store.resetChildWeeklyPoints(childId);
      showToast(`Weekly stars reset to 0 for ${childName}.`, 'info');
      renderApp();
    }
  });
}

function handleDeleteRewardHistory(rewardId, prizeName) {
  showConfirmDialog({
    title: 'Delete History Entry? 🗑️',
    message: `Remove "${prizeName}" from the prize history?`,
    icon: '🗑️',
    confirmText: 'Delete',
    isDanger: true,
    onConfirm: () => {
      store.deleteRewardHistory(rewardId);
      showToast('Prize history record removed.', 'info');
      renderApp();
    }
  });
}
