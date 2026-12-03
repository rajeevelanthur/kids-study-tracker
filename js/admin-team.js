/**
 * Kids Study Tracker - Super Admin Team, Cloud Backup/Restore & Security
 */

var cachedPlatformAdmins = [];

// ----------------------------------------------------
// Tab 3: Platform Admins & Team Management
// ----------------------------------------------------
function renderSuperAdminCloudCard() {
  const isDemo = (typeof CURRENT_ENV_KEY !== 'undefined' && CURRENT_ENV_KEY === 'demo');
  const envBadge = typeof CURRENT_ENV_CONFIG !== 'undefined' ? CURRENT_ENV_CONFIG.badge : '🟢 Live';
  const envProjectId = typeof CURRENT_ENV_CONFIG !== 'undefined' ? CURRENT_ENV_CONFIG.projectId : 'kids-study-tracker';
  const envName = typeof CURRENT_ENV_CONFIG !== 'undefined' ? CURRENT_ENV_CONFIG.name : 'Production';

  return uiTag('div', { class: 'sa-cloud-strip' }, [
    uiTag('div', { class: 'sa-row' }, [
      uiTag('div', { class: 'sa-cloud-icon' }, '☁️'),
      uiTag('div', {}, [
        uiTag('div', { class: 'sa-cloud-title-row' }, [
          uiTag('span', {}, 'Google Firebase Firestore'),
          uiTag('span', { class: `sa-env-pill ${isDemo ? 'is-demo' : 'is-live'}` }, envBadge)
        ]),
        uiTag('div', { class: 'sa-cloud-sub' }, `Active Project: <code>${escapeHtml(envProjectId)}</code> (${escapeHtml(envName)})`)
      ])
    ]),
    uiTag('div', { class: 'sa-cloud-actions' }, [
      uiTag('button', {
        type: 'button',
        id: 'sa-backup-json-btn',
        class: 'btn btn-outline-secondary sa-btn-cloud',
        onclick: 'exportSuperAdminBackup()',
        title: 'Download full platform backup directly from Firebase Cloud (or local cache if offline)'
      }, '📥 Backup JSON'),
      uiTag('button', {
        type: 'button',
        class: 'btn btn-outline-primary sa-btn-cloud',
        onclick: "document.getElementById('sa-restore-file-input').click()",
        title: 'Restore platform data from a saved Backup JSON file'
      }, '📤 Restore Backup'),
      uiTag('input', {
        type: 'file',
        id: 'sa-restore-file-input',
        accept: '.json,application/json',
        class: 'sa-hidden',
        onchange: 'handleSuperAdminRestoreFileSelect(event)'
      }),
      isDemo ? uiTag('button', {
        type: 'button',
        class: 'btn btn-outline-secondary sa-btn-cloud',
        onclick: 'handleSuperAdminLoadDemoData()',
        title: 'Reload sample demo families, teachers, classrooms and tasks for testing'
      }, '📦 Reset Demo Data') : '',
      uiTag('button', {
        type: 'button',
        class: 'btn btn-outline-danger sa-btn-cloud',
        onclick: 'handleSuperAdminWipeCloudData()',
        title: 'Permanently wipe data from active cloud database'
      }, '🔥 Wipe Cloud Data')
    ])
  ]);
}

function renderSuperAdminAdminsTab() {
  const currentAdmin = store.getSuperAdminProfile ? store.getSuperAdminProfile() : {};
  const isCurrentPrimaryOwner = (currentAdmin.email && currentAdmin.email.toLowerCase() === 'kidsstudytracker@gmail.com');

  return [
    renderSuperAdminCloudCard(),
    uiTag('div', { class: 'card sa-team-card' }, [
      uiTag('div', { class: 'sa-team-head' }, [
        uiTag('div', {}, [
          uiTag('h2', { class: 'sa-team-title' }, '👥 Platform Administrators &amp; Team'),
          uiTag('p', { class: 'sa-team-sub' }, 'Manage authorized administrator accounts, roles, and console access permissions.')
        ]),
        isCurrentPrimaryOwner ? uiTag('button', {
          type: 'button',
          class: 'btn btn-primary sa-btn-add-admin',
          onclick: 'openSuperAdminAddAdminModal()'
        }, '➕ Add Admin Member') : ''
      ]),
      uiTag('div', { id: 'platform-admins-list-container' }, renderPlatformAdminsList(cachedPlatformAdmins))
    ])
  ].join('');
}

function renderPlatformAdminsList(admins) {
  if (!admins || admins.length === 0) {
    return uiTag('div', { class: 'sa-loading-box' }, '⏳ Loading platform administrators...');
  }

  const currentAdmin = store.getSuperAdminProfile ? store.getSuperAdminProfile() : {};
  const isCurrentPrimaryOwner = (currentAdmin.email && currentAdmin.email.toLowerCase() === 'kidsstudytracker@gmail.com');

  return uiTag('div', { class: 'sa-stack-sm' }, admins.map(admin => {
    const isSelf = (currentAdmin.email && currentAdmin.email.toLowerCase() === (admin.email || '').toLowerCase());
    const isOwner = (admin.email === 'kidsstudytracker@gmail.com');
    const canChangePassword = isCurrentPrimaryOwner || isSelf;

    const actionsHtml = [
      canChangePassword ? uiTag('button', {
        type: 'button',
        class: 'btn btn-outline-primary sa-btn-xs-bold',
        onclick: `openAdminChangePasswordModal('${admin.id}', '${escapeHtml(admin.name || admin.email)}', '${escapeHtml(admin.email)}')`,
        title: 'Change login password'
      }, '🔑 Password') : '',
      !isOwner
        ? (isCurrentPrimaryOwner ? [
            uiTag('button', {
              type: 'button',
              class: 'btn btn-outline-secondary sa-btn-xs',
              onclick: `handleToggleAdminActive('${admin.id}', ${!admin.active})`
            }, admin.active ? 'Deactivate' : 'Activate'),
            uiTag('button', {
              type: 'button',
              class: 'btn btn-outline-danger sa-btn-xs',
              onclick: `handleDeleteAdminAccount('${admin.id}', '${escapeHtml(admin.email)}')`,
              title: 'Remove Admin'
            }, '🗑️')
          ].join('') : '')
        : uiTag('span', { class: 'sa-owner-note' }, 'Primary Platform Owner')
    ].join('');

    return uiTag('div', { class: 'sa-admin-row' }, [
      uiTag('div', { class: 'sa-row' }, [
        uiTag('div', { class: `sa-admin-avatar ${admin.active ? 'is-active' : 'is-inactive'}` }, isOwner ? '👑' : '🛡️'),
        uiTag('div', {}, [
          uiTag('div', { class: 'sa-row-tight' }, [
            uiTag('strong', { class: 'sa-admin-name' }, escapeHtml(admin.name || admin.email.split('@')[0])),
            isSelf ? uiTag('span', { class: 'sa-self-badge' }, 'You') : '',
            uiTag('span', { class: `sa-status-pill ${admin.active ? 'is-resolved' : 'is-open'}` }, admin.active ? 'Active' : 'Deactivated')
          ]),
          uiTag('div', { class: 'sa-admin-meta' }, `✉️ ${escapeHtml(admin.email)} &bull; Role: <strong>${escapeHtml(admin.role || 'Super Admin')}</strong>`)
        ])
      ]),
      uiTag('div', { class: 'sa-row-tight' }, actionsHtml)
    ]);
  }));
}

function openAdminChangePasswordModal(adminId, adminName, adminEmail) {
  const bodyHtml = [
    uiTag('p', { class: 'sa-modal-desc' },
      `Set a new cloud password for <strong>${escapeHtml(adminName)}</strong> (${uiTag('code', { class: 'sa-text-xs' }, escapeHtml(adminEmail))}). This will take effect across all devices immediately.`
    ),
    uiTag('form', { onsubmit: `handleAdminChangePasswordSubmit(event, '${adminId}', '${escapeHtml(adminEmail)}')` }, [
      uiTag('div', { class: 'form-group sa-mb-18' }, [
        uiTag('label', { class: 'sa-form-label-sm' }, 'New Password'),
        uiTag('input', {
          type: 'password',
          id: 'admin-new-password-input',
          class: 'form-input',
          placeholder: 'Enter new strong password',
          required: true,
          minlength: 4,
          autofocus: true
        }),
        uiTag('small', { class: 'sa-field-hint' }, 'Minimum 4 characters (letters, numbers, or symbols).')
      ]),
      uiTag('div', { class: 'sa-modal-actions-end' }, [
        uiTag('button', { type: 'button', class: 'btn btn-outline-secondary', onclick: "uiCloseModal('admin-change-pass-modal')" }, 'Cancel'),
        uiTag('button', { type: 'submit', class: 'btn btn-primary', id: 'save-admin-pass-btn' }, '💾 Save Cloud Password')
      ])
    ])
  ].join('');

  uiOpenModal({
    id: 'admin-change-pass-modal',
    title: '🔑 Change Admin Password',
    bodyHtml,
    maxWidth: '420px'
  });
}

async function handleAdminChangePasswordSubmit(e, adminId, adminEmail) {
  e.preventDefault();
  const input = document.getElementById('admin-new-password-input');
  const btn = document.getElementById('save-admin-pass-btn');
  if (!input) return;
  const newPass = input.value.trim();

  if (newPass.length < 4) {
    showToast('Password must be at least 4 characters long.', 'warning');
    return;
  }

  // Security Verification: Only primary owner OR the admin themselves can update this password
  const currentAdmin = store.getSuperAdminProfile ? store.getSuperAdminProfile() : {};
  const isPrimaryOwner = (currentAdmin.email && currentAdmin.email.toLowerCase() === 'kidsstudytracker@gmail.com');
  const isSelf = (currentAdmin.email && currentAdmin.email.toLowerCase() === (adminEmail || '').toLowerCase());

  if (!isPrimaryOwner && !isSelf) {
    showToast('Permission Denied: You can only change your own password.', 'error');
    return;
  }

  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '⏳ Saving to Cloud...';
  }

  try {
    await store.updateAdminPassword(adminId, newPass);
    cachedPlatformAdmins = await store.getPlatformAdmins();
    closeModal('admin-change-pass-modal');
    showToast(`Password updated for ${adminEmail}! 🔑`, 'success');
    renderApp();
  } catch (err) {
    showToast('Failed to update password: ' + err.message, 'error');
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = '💾 Save Cloud Password';
    }
  }
}

function openSuperAdminAddAdminModal() {
  const bodyHtml = [
    uiTag('p', { class: 'sa-modal-desc' }, 'Grant Super Admin dashboard access to another administrator account.'),
    uiTag('form', { onsubmit: 'handleSuperAdminAddAdminSubmit(event)' }, [
      uiTag('div', { class: 'form-group sa-mb-12' }, [
        uiTag('label', { class: 'sa-form-label-sm' }, 'Admin Full Name'),
        uiTag('input', { type: 'text', id: 'new-admin-name', class: 'form-input', placeholder: 'e.g. Anand', required: true })
      ]),
      uiTag('div', { class: 'form-group sa-mb-12' }, [
        uiTag('label', { class: 'sa-form-label-sm' }, 'Admin Email Address'),
        uiTag('input', { type: 'email', id: 'new-admin-email', class: 'form-input', placeholder: 'e.g. anand@gmail.com', required: true })
      ]),
      uiTag('div', { class: 'form-group sa-mb-12' }, [
        uiTag('label', { class: 'sa-form-label-sm' }, 'Admin Role'),
        uiTag('select', { id: 'new-admin-role', class: 'form-select' }, [
          uiTag('option', { value: 'Super Admin' }, 'Super Admin (Full Access)'),
          uiTag('option', { value: 'Support Admin' }, 'Support Admin (Tickets Only)')
        ])
      ]),
      uiTag('div', { class: 'form-group sa-mb-18' }, [
        uiTag('label', { class: 'sa-form-label-sm' }, 'Initial Login Password'),
        uiTag('input', { type: 'password', id: 'new-admin-password', class: 'form-input', placeholder: 'Set password for this admin', minlength: 4, required: true })
      ]),
      uiTag('div', { class: 'sa-modal-actions-end' }, [
        uiTag('button', { type: 'button', class: 'btn btn-outline-secondary', onclick: "uiCloseModal('super-admin-add-admin-modal')" }, 'Cancel'),
        uiTag('button', { type: 'submit', class: 'btn btn-primary', id: 'save-new-admin-btn' }, 'Add Admin')
      ])
    ])
  ].join('');

  uiOpenModal({
    id: 'super-admin-add-admin-modal',
    title: '➕ Add Platform Admin',
    bodyHtml,
    maxWidth: '440px'
  });
}

async function handleSuperAdminAddAdminSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('new-admin-name').value.trim();
  const email = document.getElementById('new-admin-email').value.trim().toLowerCase();
  const role = document.getElementById('new-admin-role').value;
  const password = document.getElementById('new-admin-password').value.trim();
  const btn = document.getElementById('save-new-admin-btn');

  if (!email) return;

  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '⏳ Saving...';
  }

  try {
    await store.addPlatformAdmin({ name, email, role, password });
    cachedPlatformAdmins = await store.getPlatformAdmins();
    closeModal('super-admin-add-admin-modal');
    showToast(`Admin ${email} added successfully! 🛡️`, 'success');
    renderApp();
  } catch (err) {
    showToast('Failed to add admin: ' + err.message, 'error');
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = 'Add Admin';
    }
  }
}

async function handleToggleAdminActive(adminId, newActive) {
  try {
    await store.updatePlatformAdmin(adminId, { active: newActive });
    cachedPlatformAdmins = await store.getPlatformAdmins();
    showToast(newActive ? 'Admin account activated.' : 'Admin account deactivated.', 'info');
    renderApp();
  } catch (err) {
    showToast('Failed to update admin: ' + err.message, 'error');
  }
}

function handleDeleteAdminAccount(adminId, adminEmail) {
  showConfirmDialog({
    title: 'Remove Platform Admin? 🛡️',
    message: `Are you sure you want to remove administrator "${adminEmail}"? They will lose access to the Super Admin console immediately.`,
    icon: '⚠️',
    confirmText: 'Yes, Remove Admin',
    isDanger: true,
    onConfirm: async () => {
      try {
        await store.deletePlatformAdmin(adminId);
        cachedPlatformAdmins = await store.getPlatformAdmins();
        showToast('Admin removed successfully.', 'info');
        renderApp();
      } catch (err) {
        showToast('Failed to delete admin: ' + err.message, 'error');
      }
    }
  });
}

// 5. Change Super Admin Password Modal
function openSuperAdminChangePasswordModal() {
  const modalHtml = `
    <div class="modal-overlay" id="sa-change-pass-modal" onclick="closeModalOnOutsideClick(event, 'sa-change-pass-modal')">
      <div class="modal-card">
        <div class="modal-header">
          <h3 class="modal-title">🔑 Change Super Admin Password</h3>
          <button class="modal-close" onclick="closeModal('sa-change-pass-modal')">✕</button>
        </div>

        <form onsubmit="handleSuperAdminSavePassword(event)">
          <div class="form-group">
            <label class="form-label">New Master Password</label>
            <input type="password" name="newPassword" class="form-input" placeholder="Enter new master password" required />
          </div>

          <div style="display: flex; gap: 10px; margin-top: 20px;">
            <button type="submit" class="btn btn-primary" style="flex: 1;">
              💾 Save New Password
            </button>
            <button type="button" class="btn btn-outline-secondary" onclick="closeModal('sa-change-pass-modal')">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

  const container = document.getElementById('modal-container') || document.body;
  const temp = document.createElement('div');
  temp.innerHTML = modalHtml;
  container.appendChild(temp.firstElementChild);
}

async function handleSuperAdminSavePassword(e) {
  e.preventDefault();
  const form = e.target;
  const newPass = form.newPassword.value.trim();
  if (newPass.length < 4) {
    showToast('Password must be at least 4 characters long.', 'warning');
    return;
  }
  const submitBtn = form.querySelector('button[type="submit"]');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '⏳ Saving to Cloud...';
  }
  try {
    store.setSuperAdminPassword(newPass);
    // Find primary owner in platform_admins and update cloud password
    const admins = await store.getPlatformAdmins();
    const primary = admins.find(a => a.email === 'kidsstudytracker@gmail.com') || admins[0];
    if (primary && primary.id) {
      await store.updateAdminPassword(primary.id, newPass);
    }
    cachedPlatformAdmins = await store.getPlatformAdmins();
    closeModal('sa-change-pass-modal');
    showToast('Super Admin Cloud Password updated successfully! 🔑', 'success');
    renderApp();
  } catch (err) {
    showToast('Failed to update password: ' + err.message, 'error');
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '💾 Save New Password';
    }
  }
}

// 6. Platform Cloud Backup Export & Restore
var pendingRestoreBackupData = null;

async function exportSuperAdminBackup() {
  const btn = document.getElementById('sa-backup-json-btn');
  if (btn) {
    btn.disabled = true;
    btn.textContent = '⏳ Exporting...';
  }
  try {
    const isCloud = typeof CloudSync !== 'undefined' && CloudSync.isReady();
    if (isCloud) showToast('⏳ Downloading fresh backup from Firebase Cloud...', 'info');
    const jsonStr = typeof store.exportCloudBackup === 'function'
      ? await store.exportCloudBackup()
      : store.exportBackup();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `KidsStudyTracker_SuperAdmin_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(isCloud ? 'Full Firebase Cloud Backup exported! 📥' : 'Full Platform Backup exported! 📥', 'success');
  } catch (err) {
    console.error('Backup export error:', err);
    showToast('Backup export failed: ' + err.message, 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = '📥 Backup JSON';
    }
  }
}

function handleSuperAdminRestoreFileSelect(event) {
  const file = event.target && event.target.files && event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (!parsed || !Array.isArray(parsed.users) || !Array.isArray(parsed.tasks)) {
        throw new Error('Missing required users or tasks data.');
      }
      pendingRestoreBackupData = parsed;
      openSuperAdminRestoreModal(parsed, file.name);
    } catch (err) {
      showToast('Invalid backup JSON file: ' + err.message, 'error');
    } finally {
      event.target.value = '';
    }
  };
  reader.readAsText(file);
}

function openSuperAdminRestoreModal(backupData, fileName) {
  const famCount = Array.isArray(backupData.families) ? backupData.families.filter(f => f.type !== 'teacher').length : 0;
  const tchCount = Array.isArray(backupData.families) ? backupData.families.filter(f => f.type === 'teacher').length : 0;
  const clsCount = Array.isArray(backupData.classrooms) ? backupData.classrooms.length : 0;
  const usrCount = Array.isArray(backupData.users) ? backupData.users.length : 0;
  const tskCount = Array.isArray(backupData.tasks) ? backupData.tasks.length : 0;

  const bodyHtml = uiTag('div', { class: 'sa-stack-sm' }, [
    uiTag('div', { class: 'sa-backup-summary' }, [
      uiTag('div', { class: 'sa-backup-file' }, `📄 ${escapeHtml(fileName || 'backup.json')}`),
      uiTag('div', { class: 'sa-backup-meta' }, [
        `🏡 Families: <strong>${famCount}</strong> • 👩‍🏫 Teachers: <strong>${tchCount}</strong> • 🏫 Classrooms: <strong>${clsCount}</strong><br/>`,
        `👥 Users: <strong>${usrCount}</strong> • 📋 Tasks: <strong>${tskCount}</strong>`,
        backupData.exportedAt ? ` • 📅 ${escapeHtml(new Date(backupData.exportedAt).toLocaleString())}` : ''
      ])
    ]),
    uiTag('form', { onsubmit: 'handleSuperAdminRestoreSubmit(event)', class: 'sa-stack-xs' }, [
      uiTag('div', { class: 'sa-restore-label' }, 'Choose Restore Mode:'),
      uiTag('label', { class: 'sa-restore-option is-merge' }, [
        uiTag('input', { type: 'radio', name: 'saRestoreMode', value: 'merge', checked: true, class: 'sa-radio-top' }),
        uiTag('div', { class: 'sa-text-xs' }, [
          uiTag('div', { class: 'sa-restore-opt-title' }, '🔀 Merge with Current Data (Recommended)'),
          uiTag('div', { class: 'sa-restore-opt-desc' }, 'Restores missing/backed-up records while keeping any newer data created since this backup.')
        ])
      ]),
      uiTag('label', { class: 'sa-restore-option is-replace' }, [
        uiTag('input', { type: 'radio', name: 'saRestoreMode', value: 'replace', class: 'sa-radio-top' }),
        uiTag('div', { class: 'sa-text-xs' }, [
          uiTag('div', { class: 'sa-restore-opt-title' }, '⚠️ Full Replace (Wipe &amp; Restore)'),
          uiTag('div', { class: 'sa-restore-opt-desc' }, 'Deletes all current data created after the backup and restores this exact snapshot.')
        ])
      ]),
      uiTag('div', { class: 'form-group sa-mb-0' }, [
        uiTag('label', { class: 'form-label' }, 'Confirm Super Admin Password *'),
        uiTag('input', { type: 'password', id: 'sa-restore-password', class: 'form-input', required: true, placeholder: 'Enter Super Admin password' })
      ]),
      uiTag('div', { class: 'sa-modal-actions-end sa-mt-6' }, [
        uiTag('button', { type: 'button', class: 'btn btn-secondary sa-w-auto', onclick: "uiCloseModal('sa-restore-backup-modal')" }, 'Cancel'),
        uiTag('button', { type: 'submit', id: 'sa-restore-submit-btn', class: 'btn btn-primary sa-w-auto sa-fw-800' }, '📤 Start Restore')
      ])
    ])
  ]);

  uiOpenModal({
    id: 'sa-restore-backup-modal',
    title: '📤 Restore Platform Backup',
    subtitle: 'Upload backup to Local & Firebase Cloud',
    bodyHtml,
    maxWidth: '500px',
    zIndex: 10050
  });
}

async function handleSuperAdminRestoreSubmit(e) {
  e.preventDefault();
  if (!pendingRestoreBackupData) return;
  const pass = document.getElementById('sa-restore-password')?.value || '';
  if (!store.verifySuperAdminPassword(pass)) {
    showToast('Incorrect Super Admin password.', 'error');
    return;
  }
  const modeRadio = document.querySelector('input[name="saRestoreMode"]:checked');
  const mode = modeRadio ? modeRadio.value : 'merge';
  const btn = document.getElementById('sa-restore-submit-btn');
  if (btn) {
    btn.disabled = true;
    btn.textContent = '⏳ Restoring...';
  }
  try {
    const res = await store.restoreCloudBackup(pendingRestoreBackupData, mode);
    pendingRestoreBackupData = null;
    uiCloseModal('sa-restore-backup-modal');
    showToast(`✅ Restored ${res.totalDocs} records (${mode} mode)!`, 'success');
    renderApp();
  } catch (err) {
    console.error('Restore error:', err);
    showToast('Restore failed: ' + err.message, 'error');
    if (btn) {
      btn.disabled = false;
      btn.textContent = '📤 Start Restore';
    }
  }
}

// 7. Phase 2: Wipe All Cloud Test Data with Strict Secondary Verification
function handleSuperAdminWipeCloudData() {
  openDestructiveActionVerificationModal({
    actionTitle: 'Wipe All Cloud Data 🔥',
    warningMessage: 'CRITICAL WARNING: This will permanently delete ALL registered families, teachers, classrooms, enrollments, notices, progress reports, support tickets, students, study tasks, and points history from Google Firebase Firestore and reset to an empty database. Real user data cannot be recovered once wiped.',
    confirmButtonText: 'Yes, Wipe All Cloud Data',
    onVerified: async () => {
      showToast('Wiping cloud database... please wait.', 'info');
      try {
        await store.wipeAllCloudData();
        showToast('Cloud database completely wiped! Ready for clean start. ✨', 'success');
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } catch (e) {
        showToast('Error wiping cloud data: ' + e.message, 'error');
      }
    }
  });
}

/**
 * Enhanced Security: Destructive Action Verification Modal
 * Requires entering current admin password to confirm
 */
function openDestructiveActionVerificationModal({
  actionTitle = 'Confirm Destructive Action',
  warningMessage = '',
  confirmButtonText = 'Confirm & Delete',
  onVerified
}) {
  const modalId = 'sa-destructive-verify-modal';
  const isDemo = (typeof CURRENT_ENV_KEY !== 'undefined' && CURRENT_ENV_KEY === 'demo');

  const modalHtml = uiTag('div', { class: 'modal-overlay', id: modalId, onclick: `closeModalOnOutsideClick(event, '${modalId}')` },
    uiTag('div', { class: 'modal-card sa-modal-danger' }, [
      uiTag('div', { class: 'modal-header sa-modal-header-center' }, [
        uiTag('h3', { class: 'modal-title sa-modal-title-danger' }, '⚠️ Admin Security Verification'),
        uiTag('button', { type: 'button', class: 'modal-close sa-modal-close-abs', onclick: `closeModal('${modalId}')` }, '✕')
      ]),
      uiTag('div', { class: 'sa-danger-box' }, warningMessage),
      uiTag('form', { id: 'destructive-verify-form', onsubmit: 'handleDestructiveActionVerifySubmit(event)' }, [
        uiTag('div', { class: 'form-group sa-form-group-left' }, [
          uiTag('label', { class: 'sa-form-label-lg' }, 'Re-enter Admin Password to Proceed'),
          uiTag('input', {
            type: 'password',
            id: 'destructive-admin-password',
            class: 'form-input',
            placeholder: 'Enter your admin password',
            value: '',
            autocomplete: 'new-password',
            required: true,
            autofocus: true
          }),
          uiTag('small', { class: 'sa-field-hint' }, 'Please enter your Super Admin password to authorize this action.')
        ]),
        uiTag('div', { class: 'sa-modal-actions-end' }, [
          uiTag('button', { type: 'button', class: 'btn btn-outline-secondary sa-btn-min-90', onclick: `closeModal('${modalId}')` }, 'Cancel'),
          uiTag('button', { type: 'submit', id: 'destructive-action-submit-btn', class: 'btn btn-danger sa-btn-danger-solid' }, `🔥 ${escapeHtml(confirmButtonText)}`)
        ])
      ])
    ])
  );

  showModal(modalHtml);

  // Attach submit handler
  window._currentDestructiveCallback = async (enteredPass) => {
    // Verify admin password
    const isDemo = (typeof CURRENT_ENV_KEY !== 'undefined' && CURRENT_ENV_KEY === 'demo');
    let passValid = false;

    // Check against current admin's cloud password
    const currentAdmin = store.getSuperAdminProfile ? store.getSuperAdminProfile() : {};
    const admins = await store.getPlatformAdmins();
    const matched = admins.find(a => (a.email || '').toLowerCase() === (currentAdmin.email || '').toLowerCase());

    if (matched && matched.password && enteredPass === matched.password) {
      passValid = true;
    } else if (store.verifySuperAdminPassword(enteredPass)) {
      passValid = true;
    } else if (isDemo && enteredPass === 'admin123') {
      passValid = true;
    } else if (typeof firebase !== 'undefined' && firebase.auth && firebase.auth().currentUser) {
      try {
        const user = firebase.auth().currentUser;
        const cred = firebase.auth.EmailAuthProvider.credential(user.email, enteredPass);
        await user.reauthenticateWithCredential(cred);
        passValid = true;
      } catch (e) {}
    }

    if (!passValid) {
      throw new Error('Incorrect Admin Password! Verification failed.');
    }

    closeModal(modalId);
    if (typeof onVerified === 'function') {
      onVerified();
    }
  };
}

async function handleDestructiveActionVerifySubmit(e) {
  e.preventDefault();
  const passInput = document.getElementById('destructive-admin-password');
  const submitBtn = document.getElementById('destructive-action-submit-btn');

  if (!passInput) return;
  const pass = passInput.value;

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '⏳ Verifying...';
  }

  try {
    if (typeof window._currentDestructiveCallback === 'function') {
      await window._currentDestructiveCallback(pass);
    }
  } catch (err) {
    showToast(err.message, 'error');
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '🔥 Try Again';
    }
  }
}

// 8. Phase 2: Explicitly Load Demo Test Data if desired
function handleSuperAdminLoadDemoData() {
  showConfirmDialog({
    title: 'Load Demo Test Data? 📦',
    message: 'This will seed sample test families (Rajeev, Anand), students, tasks, and reward goals into your cloud database for testing purposes. Do you want to proceed?',
    icon: 'ℹ️',
    confirmText: 'Yes, Load Demo Data',
    isDanger: false,
    onConfirm: async () => {
      showToast('Seeding demo data into cloud... please wait.', 'info');
      try {
        await store.seedDemoData();
        showToast('Demo test data successfully loaded! 🚀', 'success');
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } catch (e) {
        showToast('Error loading demo data: ' + e.message, 'error');
      }
    }
  });
}
