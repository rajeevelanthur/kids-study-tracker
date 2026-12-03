/**
 * Kids Study Tracker - Child Modals Module
 * - Child Help / How-To Guide Modal
 * - Trophy Case & Won Rewards Modal
 */

function openChildHelpModal() {
  const modalHtml = `
    <div class="modal-overlay" id="child-help-modal" onclick="closeModalOnOutsideClick(event, 'child-help-modal')">
      <div class="modal-card" style="max-width: 440px;">
        <div class="modal-header">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 24px;">⭐</span>
            <h3 class="modal-title" style="margin: 0;">How Kids Study Tracker Works!</h3>
          </div>
          <button class="modal-close" onclick="closeModal('child-help-modal')">✕</button>
        </div>

        <div style="font-size: 13px; line-height: 1.5; color: var(--text-main); display: flex; flex-direction: column; gap: 10px; margin-top: 10px;">
          <div style="background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 11px 13px;">
            <div style="font-weight: 800; color: var(--primary); margin-bottom: 3px;">1. My Dashboard, Priority &amp; All Tasks 📊</div>
            <div>Use <strong>"My Dashboard"</strong> to check your 7-Day Study Journey, streak, and <strong>Up Next Focus</strong> (<code>🔴 High</code> priority tasks appear first!). Tap <strong>"All Tasks"</strong> for your full checklist.</div>
          </div>

          <div style="background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 11px 13px;">
            <div style="font-weight: 800; color: #f59e0b; margin-bottom: 3px;">2. Comments, @Mentions &amp; Classroom Likes 💬</div>
            <div>Tap <strong>"💬 Comments"</strong> on active tasks to ask doubts or reply—type <code>@</code> to mention your teacher or classmates, and tap <strong>"👍 Like"</strong> on Classroom tasks you enjoyed! (Completed tasks are read-only.)</div>
          </div>

          <div style="background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 11px 13px;">
            <div style="font-weight: 800; color: #16a34a; margin-bottom: 3px;">3. Submit for Approval &amp; Streaks 📬</div>
            <div>Studying every day builds your <strong>🔥 Streak</strong>! When you finish an assignment, tap <strong>"Submit for Approval"</strong> so your parent or teacher can award stars.</div>
          </div>

          <div style="background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 11px 13px;">
            <div style="font-weight: 800; color: #8b5cf6; margin-bottom: 3px;">4. Trophy Cabinet &amp; Weekend Prizes 🏆</div>
            <div>Reach your weekend star goal to unlock your prize! Click <strong>"Open Trophy Case"</strong> on your dashboard to see all your won rewards and praise stickers.</div>
          </div>
        </div>

        <div style="margin-top: 16px; text-align: center;">
          <button type="button" class="btn btn-primary" onclick="closeModal('child-help-modal')" style="width: 100%; padding: 10px; font-size: 13.5px; font-weight: 700;">
            🚀 Got It! Let's Study!
          </button>
        </div>
      </div>
    </div>
  `;

  showModal(modalHtml);
}

function openChildTrophyModal() {
  const currentUser = store.getCurrentUser();
  if (!currentUser) return;
  const rewardHistory = store.getRewardHistoryForChild(currentUser.id);

  try {
    triggerConfetti();
  } catch (e) {}

  const modalHtml = `
    <div class="modal-overlay" id="child-trophy-modal" onclick="closeModalOnOutsideClick(event, 'child-trophy-modal')">
      <div class="modal-card" style="max-width: 640px; width: 95%; max-height: 85vh; display: flex; flex-direction: column;">
        <div class="modal-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 12px;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <span style="font-size: 26px;">🏆</span>
            <div>
              <h3 class="modal-title" style="margin: 0; font-size: 17px; font-weight: 800;">My Trophy Case &amp; Won Rewards</h3>
              <span style="font-size: 12px; color: var(--text-muted); font-weight: 600;">
                ${escapeHtml(currentUser.name)}'s Achievements (${rewardHistory.length} Total Won)
              </span>
            </div>
          </div>
          <button class="modal-close" onclick="closeModal('child-trophy-modal')">✕</button>
        </div>

        <div style="padding: 16px 4px; overflow-y: auto; flex: 1;">
          ${rewardHistory.length === 0 ? `
            <div style="text-align: center; padding: 40px 16px;">
              <div style="font-size: 46px; margin-bottom: 12px;">🌟</div>
              <h4 style="font-size: 16px; font-weight: 800; color: var(--text-main); margin-bottom: 6px;">
                Trophy Case Awaiting Your First Reward!
              </h4>
              <p style="font-size: 13.5px; color: var(--text-muted); max-width: 420px; margin: 0 auto; line-height: 1.5;">
                Complete your daily study tasks, earn weekly stars, and reach your weekend goal to unlock shiny trophies &amp; treats here!
              </p>
            </div>
          ` : `
            <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 12px;">
              ${rewardHistory.map((h, idx) => {
                const dateStr = h.rewardedAt ? new Date(h.rewardedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : (h.weekLabel || 'Past Week');
                const badgeIcon = idx === 0 ? '🥇' : (idx === 1 ? '🥈' : '🎖️');
                return `
                  <div style="background: var(--bg-surface-alt); border: 1px solid #fde68a; border-radius: var(--radius-sm); padding: 14px; box-shadow: var(--shadow-sm); display: flex; flex-direction: column; justify-content: space-between; gap: 8px;">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 6px;">
                      <span style="font-size: 24px;">${badgeIcon}</span>
                      <span style="font-size: 11px; font-weight: 700; color: #059669; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 2px 7px; border-radius: 99px;">
                        🎁 Handed Over
                      </span>
                    </div>
                    <div>
                      <div style="font-size: 14.5px; font-weight: 800; color: var(--text-main); line-height: 1.35; margin-bottom: 4px;">
                        ${escapeHtml(h.prizeName || 'Weekend Reward')}
                      </div>
                      <div style="font-size: 12px; color: var(--text-muted); font-weight: 600;">
                        📅 ${escapeHtml(h.weekLabel || 'Week Goal Completed')}
                      </div>
                      <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">
                        Awarded on ${dateStr}
                      </div>
                    </div>
                    <div style="font-size: 12px; font-weight: 800; color: #d97706; padding-top: 6px; border-top: 1px dashed rgba(245, 158, 11, 0.3); display: flex; justify-content: space-between; align-items: center;">
                      <span>⭐ Stars Achieved:</span>
                      <span>${h.pointsAchieved || h.targetPoints || 100} / ${h.targetPoints || 100}</span>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>

        <div style="display: flex; justify-content: flex-end; padding-top: 12px; border-top: 1px solid var(--border-color); margin-top: 8px;">
          <button type="button" class="btn btn-primary" onclick="closeModal('child-trophy-modal')" style="width: auto; padding: 8px 22px; font-size: 13px;">
            Done &amp; Keep Studying ✨
          </button>
        </div>
      </div>
    </div>
  `;

  showModal(modalHtml);
}
