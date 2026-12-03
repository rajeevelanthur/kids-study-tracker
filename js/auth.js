/**
 * Kids Study Tracker - Authentication & Profile Management
 * - Production-Grade Multi-Family Login Flow
 * - Private Family Code Entry (Zero visibility between different families)
 * - Remembers active Family Code per device/browser
 * - Register New Family Workspace (Children added strictly from Parent Dashboard)
 */

var authTab = 'signin';  // 'signin' | 'register_family'
var activeAuthFamilyCode = null;
var selectedLoginUserId = null;
var pendingRegistration = null; // { familyName, parentName, parentEmail, pin, avatar, firebaseUser }
var verificationPollingInterval = null;

function getStoredDeviceFamilyCode() {
  try {
    const key = (typeof CURRENT_ENV_KEY !== 'undefined' && CURRENT_ENV_KEY === 'demo') 
      ? 'kst_device_family_code_demo' 
      : 'kst_device_family_code_prod';
    return localStorage.getItem(key) || null;
  } catch (e) {
    return null;
  }
}

function setStoredDeviceFamilyCode(code) {
  try {
    const key = (typeof CURRENT_ENV_KEY !== 'undefined' && CURRENT_ENV_KEY === 'demo') 
      ? 'kst_device_family_code_demo' 
      : 'kst_device_family_code_prod';
    if (code) {
      localStorage.setItem(key, code);
    } else {
      localStorage.removeItem(key);
    }
  } catch (e) {}
}

function renderLandingAuthPage(container) {
  if (!activeAuthFamilyCode) {
    activeAuthFamilyCode = getStoredDeviceFamilyCode();
  }

  let currentFamily = activeAuthFamilyCode ? store.getFamilyByCode(activeAuthFamilyCode) : null;

  // If stored family is invalid, reset it
  if (!currentFamily && activeAuthFamilyCode) {
    setStoredDeviceFamilyCode(null);
    activeAuthFamilyCode = null;
  }

  const familyUsers = currentFamily ? store.getUsersForFamily(currentFamily.id) : [];

  if (!selectedLoginUserId || !familyUsers.some(u => u.id === selectedLoginUserId)) {
    selectedLoginUserId = familyUsers[0] ? familyUsers[0].id : null;
  }
  const selectedUser = store.getUserById(selectedLoginUserId) || familyUsers[0] || null;

  const isCreateMode = authTab === 'register_family' || authTab === 'register_teacher';
  const classroomEnabled = typeof isClassroomFeatureEnabled === 'function' && isClassroomFeatureEnabled();

  container.innerHTML = `
    <div class="auth-page-container">
      <div class="auth-wrapper">
        ${(typeof CURRENT_ENV_KEY !== 'undefined' && CURRENT_ENV_KEY === 'demo') ? `
          <div class="auth-m-demo-badge-row">
            <span class="auth-m-demo-badge">🧪 Demo Environment</span>
          </div>
        ` : ''}

        <div class="auth-m-brand">
          <div class="auth-m-logo">🎓</div>
          <h2 class="auth-m-title">Kids Study Tracker</h2>
          <p class="auth-m-tagline">Smart Study &amp; Classroom Portal &bull; Classes 1&ndash;12</p>
        </div>

        <div class="auth-m-card">
          ${pendingRegistration ? '' : `
            <div class="auth-m-seg">
              <button type="button" class="auth-m-seg-btn ${!isCreateMode ? 'active' : ''}" onclick="switchAuthTab('signin')">
                Sign In
              </button>
              <button type="button" class="auth-m-seg-btn ${isCreateMode ? 'active' : ''}" onclick="switchAuthTab('${authTab === 'register_teacher' && classroomEnabled ? 'register_teacher' : 'register_family'}')">
                Create Account
              </button>
            </div>
          `}

          ${pendingRegistration
            ? renderEmailVerificationPendingCard()
            : (authTab === 'signin'
                ? renderSignInView(currentFamily, familyUsers, selectedUser)
                : (authTab === 'register_teacher' && classroomEnabled
                    ? renderRegisterTeacherCard()
                    : renderRegisterFamilyCard()))
          }
        </div>

        <div class="auth-m-footer-row">
          <button type="button" class="btn-theme-pill auth-m-theme-btn" onclick="openThemeModal()" title="Switch Color Theme">
            🎨 <span>Theme</span>
          </button>
          <span class="auth-m-footer-sep">&bull;</span>
          <button type="button" class="auth-m-super-admin-btn" onclick="openSuperAdminLoginModal()">
            Platform Super Admin
          </button>
        </div>

        <p class="auth-m-support-note" style="margin: 10px 0 0; text-align: center; font-size: 12px; color: var(--text-muted);">
          For support &amp; enquiries, please contact
          <a href="mailto:kidsstudytracker@gmail.com" style="color: var(--primary); font-weight: 600; text-decoration: none;">kidsstudytracker@gmail.com</a>
        </p>
      </div>
    </div>
  `;
}

function renderSignInView(currentFamily, familyUsers, selectedUser) {
  // If no family code has been verified on this device, prompt for Family Code
  if (!currentFamily) {
    return renderFamilyCodeEntryCard();
  }

  // Once Family Code is verified, show that family's private login card
  return renderFamilyProfilesCard(currentFamily, familyUsers, selectedUser);
}

/**
 * Clean & Private Family Code Verification Screen
 * Ensures zero leakage of other families' names or data.
 */
function renderFamilyCodeEntryCard() {
  const families = store.getFamilies();
  const isDemo = (typeof CURRENT_ENV_KEY !== 'undefined' && CURRENT_ENV_KEY === 'demo');
  const cloudReady = (typeof CloudSync !== 'undefined' && CloudSync.isReady());

  if (!cloudReady && (!families || families.length === 0)) {
    return `
      <div style="text-align: center;">
        <h3 class="auth-m-heading">Welcome!</h3>
        <p class="auth-m-sub">No workspaces registered yet. Create your Family or Teacher account to get started.</p>
        <button type="button" class="auth-m-cta" onclick="switchAuthTab('register_family')">
          Create Account &rarr;
        </button>
      </div>
    `;
  }

  return `
    <div>
      <h3 class="auth-m-heading">Welcome back</h3>
      <p class="auth-m-sub">Enter your Workspace Code (starts with KIDS or TCH)</p>

      <form onsubmit="handleVerifyFamilyCode(event)">
        <div class="form-group">
          <label class="form-label">Workspace Code</label>
          <input
            type="text"
            id="family-code-input-field"
            class="form-input auth-m-code-input"
            placeholder="${isDemo ? 'KIDS101 or TCH464' : 'Enter KIDS or TCH code'}"
            required
            autofocus
          />
        </div>

        <button type="submit" class="auth-m-cta">
          Continue &rarr;
        </button>
      </form>

      ${isDemo ? `
        <div class="auth-m-demo-row">
          <span class="auth-m-demo-lbl">Demo:</span>
          <button type="button" class="auth-m-demo-chip" onclick="quickDemoCodeLogin('KIDS101')">KIDS101</button>
          <button type="button" class="auth-m-demo-chip" onclick="quickDemoCodeLogin('KIDS202')">KIDS202</button>
          <button type="button" class="auth-m-demo-chip" onclick="quickDemoCodeLogin('TCH464')">TCH464</button>
        </div>
      ` : ''}
    </div>
  `;
}

function quickDemoCodeLogin(code) {
  const input = document.getElementById('family-code-input-field');
  if (input) input.value = code;
  handleVerifyFamilyCode({ preventDefault: () => {} });
}

/**
 * Private Family & Teacher Member Profiles PIN Screen
 */
function renderFamilyProfilesCard(currentFamily, familyUsers, selectedUser) {
  const isTeacherWs = currentFamily.type === 'teacher';
  const isDemo = (typeof CURRENT_ENV_KEY !== 'undefined' && CURRENT_ENV_KEY === 'demo');
  const teacherSubtitle = isTeacherWs && selectedUser
    ? (selectedUser.isFreelancer || currentFamily.isFreelancer
        ? 'Freelance Educator'
        : (currentFamily.institutionCode ? 'Verified Institution Teacher' : 'Teacher Workspace'))
    : '';

  return `
    <div>
      <div class="auth-m-ws-head">
        <div class="auth-m-ws-title">
          <span>${isTeacherWs ? '🏫' : '🏡'}</span>
          <span class="auth-m-ws-name">${escapeHtml(currentFamily.name)}</span>
          <span class="auth-m-ws-code ${isTeacherWs ? 'is-teacher' : ''}">${escapeHtml(currentFamily.code)}</span>
        </div>
        <button type="button" class="auth-m-switch-link" onclick="handleChangeFamilyCode()" title="Switch Family or Teacher Code">
          Switch
        </button>
      </div>

      ${familyUsers.length === 0 ? `
        <div style="text-align: center; padding: 16px 12px; background: var(--slate-50); border-radius: 12px; border: 1px dashed var(--slate-300); margin: 8px 0;">
          <p style="font-size: 12px; color: var(--slate-500); margin: 0;">No profiles found for this workspace.</p>
        </div>
      ` : (isTeacherWs && selectedUser ? `
        <div class="auth-m-teacher-card">
          <div class="auth-m-teacher-avatar">${selectedUser.avatar || '🧑‍🏫'}</div>
          <div>
            <div class="auth-m-teacher-name">${escapeHtml(selectedUser.name)}</div>
            <div class="auth-m-teacher-role">${escapeHtml(teacherSubtitle)}</div>
          </div>
        </div>
      ` : `
        <div style="font-size: 12.5px; font-weight: 700; color: #0f172a; margin-bottom: 6px;">Select Profile</div>
        <div class="user-select-grid">
          ${familyUsers.map(u => `
            <div class="user-select-card ${selectedUser && u.id === selectedUser.id ? 'selected' : ''}" onclick="selectLoginUser('${u.id}')">
              <div class="user-select-avatar">${u.avatar || '👤'}</div>
              <div class="user-select-name">${escapeHtml(u.name)}</div>
              <span class="user-select-badge">${u.role === 'parent' ? 'Parent' : `Class ${u.grade}`}</span>
            </div>
          `).join('')}
        </div>
      `)}

      ${selectedUser ? (() => {
        const pinLock = getPinAttemptState(selectedUser.id);
        const secsLeft = pinLock.lockedUntil > Date.now() ? Math.ceil((pinLock.lockedUntil - Date.now()) / 1000) : 0;
        return `
        <form onsubmit="handleSignInSubmit(event)">
          <div class="auth-m-pin-head">
            <span class="auth-m-pin-label">Enter 4-Digit PIN</span>
            ${isDemo ? `
              <span style="font-size: 11px; color: #b45309; background: #fffbeb; padding: 2px 7px; border-radius: 99px; border: 1px dashed #f59e0b;">
                Demo PIN: <strong>${escapeHtml(selectedUser.pin || '1234')}</strong>
              </span>
            ` : ''}
          </div>

          ${secsLeft > 0 ? `
            <div id="auth-pin-lock-banner" style="margin-bottom: 10px; padding: 8px 12px; border-radius: 10px; background: var(--danger-light, #fef2f2); border: 1px solid rgba(239,68,68,0.35); color: #dc2626; font-size: 12px; font-weight: 700; text-align: center;">
              🔒 Too many incorrect PIN attempts. Please wait ${secsLeft}s.
            </div>
          ` : ''}

          <input
            type="password"
            id="login-pin-input"
            class="auth-m-pin-input"
            maxlength="4"
            inputmode="numeric"
            placeholder="••••"
            value="${isDemo ? escapeHtml(selectedUser.pin || '') : ''}"
            required
            autofocus
          />

          <button type="submit" class="auth-m-cta">
            ${isTeacherWs ? 'Unlock Teacher Portal &rarr;' : 'Unlock Dashboard &rarr;'}
          </button>
        </form>
      `;
      })() : ''}
    </div>
  `;
}

function renderAuthRoleSelector(activeRole) {
  const classroomEnabled = typeof isClassroomFeatureEnabled === 'function' && isClassroomFeatureEnabled();
  if (!classroomEnabled) return '';
  return `
    <div class="auth-m-role-grid">
      <button type="button" class="auth-m-role-btn ${activeRole === 'family' ? 'active' : ''}" onclick="switchAuthTab('register_family')">
        <span>🏡</span> <span>Family / Parent</span>
      </button>
      <button type="button" class="auth-m-role-btn ${activeRole === 'teacher' ? 'active' : ''}" onclick="switchAuthTab('register_teacher')">
        <span>🧑‍🏫</span> <span>Teacher / Educator</span>
      </button>
    </div>
  `;
}

/**
 * Register New Family Screen
 */
function renderRegisterFamilyCard() {
  return `
    <div>
      ${renderAuthRoleSelector('family')}
      <form onsubmit="handleRegisterFamilySubmit(event)">
        <div class="form-group">
          <label class="form-label">Family Name <span style="color: #dc2626;">*</span></label>
          <input type="text" name="familyName" class="form-input" placeholder="e.g. Suresh's Family, The Varmas" required />
        </div>

        <div class="form-group">
          <label class="form-label">Parent / Admin Full Name <span style="color: #dc2626;">*</span></label>
          <input type="text" name="parentName" class="form-input" placeholder="e.g. Suresh Kumar" required />
        </div>

        <div class="form-group">
          <label class="form-label">Parent Profile Avatar</label>
          <select name="avatar" class="form-select">
            <option value="👨‍👩‍👧‍👦">👨‍👩‍👧‍👦 Family / Parents</option>
            <option value="👨">👨 Father</option>
            <option value="👩">👩 Mother</option>
            <option value="👨‍🏫">👨‍🏫 Teacher / Parent</option>
            <option value="⭐">⭐ Star</option>
          </select>
        </div>

        <div class="auth-m-two-col">
          <div class="form-group">
            <label class="form-label">Email Address <span style="color: #dc2626;">*</span></label>
            <input type="email" name="parentEmail" class="form-input" placeholder="e.g. parent@gmail.com" required />
          </div>
          <div class="form-group">
            <label class="form-label">4-Digit PIN <span style="color: #dc2626;">*</span></label>
            <input
              type="password"
              name="pin"
              class="form-input"
              maxlength="4"
              inputmode="numeric"
              placeholder="e.g. 5678"
              value="${(typeof CURRENT_ENV_KEY !== 'undefined' && CURRENT_ENV_KEY === 'demo') ? '1234' : ''}"
              required
            />
          </div>
        </div>

        <button type="submit" id="reg-submit-btn" class="auth-m-cta" style="margin-top: 4px;">
          Verify Email &amp; Create Account &rarr;
        </button>
      </form>
    </div>
  `;
}

function renderRegisterTeacherCard() {
  return `
    <div>
      ${renderAuthRoleSelector('teacher')}
      <form onsubmit="handleRegisterTeacherSubmit(event)">
        <div class="form-group">
          <label class="form-label">Full Name <span style="color: #dc2626;">*</span></label>
          <input type="text" name="teacherName" class="form-input" placeholder="e.g. Deepa Menon" required />
        </div>

        <div class="form-group" id="reg-teacher-inst-code-group">
          <label class="form-label">Institution ID <span id="reg-teacher-inst-code-req" style="color: #dc2626;">*</span></label>
          <input
            type="text"
            id="reg-teacher-inst-code"
            name="institutionCode"
            class="form-input"
            style="text-transform: uppercase; font-weight: 700; letter-spacing: 0.8px;"
            placeholder="e.g. INST-366898"
            oninput="handleTeacherInstCodeInput(this.value)"
            required
          />
          <div id="reg-teacher-inst-status" style="font-size: 11px; margin-top: 4px; min-height: 15px; color: var(--slate-500);">
            Enter the 6-digit Institution Code provided by your school/centre.
          </div>

          <div style="margin-top: 6px; padding: 7px 10px; border-radius: 10px; background: var(--bg-surface-alt, #f8fafc); border: 1px solid var(--border-color, #e2e8f0); display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
            <span style="font-size: 11.5px; color: var(--slate-600);">No Institution ID?</span>
            <label style="display: inline-flex; align-items: center; gap: 6px; cursor: pointer; font-size: 12.5px; font-weight: 700; color: var(--slate-800);">
              <input type="checkbox" id="reg-teacher-freelance-chk" name="isFreelancer" onchange="handleToggleTeacherFreelancer(this.checked)" />
              <span>Join as a Freelancer</span>
            </label>
          </div>
        </div>

        <div class="form-group" id="reg-teacher-freelance-wrap" style="display: none;">
          <label class="form-label">Freelance Code (Auto-generated 8-digit ID) <span style="color: #dc2626;">*</span></label>
          <input
            type="text"
            id="reg-teacher-freelance-code"
            name="freelanceCode"
            class="form-input"
            style="font-family: monospace; font-weight: 800; letter-spacing: 1px; background: #ecfdf5; color: #065f46; border-color: #a7f3d0;"
            readonly
          />
        </div>

        <div class="form-group">
          <label class="form-label">Institution / Centre Name <span style="color: #dc2626;">*</span></label>
          <input
            type="text"
            id="reg-teacher-inst-name"
            name="institution"
            class="form-input"
            style="background: var(--bg-surface-alt, #f8fafc);"
            placeholder="Auto-filled from Institution ID"
            readonly
            required
          />
        </div>

        <div class="auth-m-two-col">
          <div class="form-group">
            <label class="form-label">Email Address <span style="color: #dc2626;">*</span></label>
            <input type="email" name="teacherEmail" class="form-input" placeholder="e.g. teacher@gmail.com" required />
          </div>
          <div class="form-group">
            <label class="form-label">4-Digit PIN <span style="color: #dc2626;">*</span></label>
            <input
              type="password"
              name="pin"
              class="form-input"
              maxlength="4"
              inputmode="numeric"
              placeholder="e.g. 4321"
              value="${(typeof CURRENT_ENV_KEY !== 'undefined' && CURRENT_ENV_KEY === 'demo') ? '1234' : ''}"
              required
            />
          </div>
        </div>

        <button type="submit" id="teacher-reg-submit-btn" class="auth-m-cta" style="margin-top: 4px;">
          Verify Email &amp; Create Account &rarr;
        </button>
      </form>
    </div>
  `;
}

function switchAuthTab(tab) {
  authTab = tab;
  renderApp();
}

async function handleVerifyFamilyCode(e) {
  e.preventDefault();
  const input = document.getElementById('family-code-input-field');
  if (!input) return;
  const rawCode = input.value.trim();
  const cleanCode = rawCode.replace(/[-\s_]/g, '').toUpperCase();

  const fam = (typeof store.fetchFamilyByCodeFromCloud === 'function')
    ? await store.fetchFamilyByCodeFromCloud(cleanCode)
    : store.getFamilyByCode(cleanCode);
  if (fam) {
    activeAuthFamilyCode = fam.code;
    setStoredDeviceFamilyCode(fam.code);
    if (typeof store.syncCloudForCurrentContext === 'function') {
      store.syncCloudForCurrentContext();
    }
    const users = store.getUsersForFamily(fam.id);
    selectedLoginUserId = users[0] ? users[0].id : null;
    showToast(`Welcome to ${fam.name}! ${fam.type === 'teacher' ? '🧑‍🏫' : '🏡'}`, 'success');
    renderApp();
  } else {
    showToast(`Code "${rawCode}" not found. Please check your Family/Teacher Code or register.`, 'error');
  }
}

function handleChangeFamilyCode() {
  activeAuthFamilyCode = null;
  setStoredDeviceFamilyCode(null);
  selectedLoginUserId = null;
  if (typeof store.syncCloudForCurrentContext === 'function') {
    store.syncCloudForCurrentContext();
  }
  renderApp();
}

function selectLoginUser(userId) {
  selectedLoginUserId = userId;
  renderApp();
  const pinInput = document.getElementById('login-pin-input');
  if (pinInput) pinInput.focus();
}

const PIN_MAX_ATTEMPTS = 5;
const PIN_LOCK_DURATION_MS = 60 * 1000;

function getPinAttemptState(userId) {
  if (!userId) return { count: 0, lockedUntil: 0 };
  try {
    const raw = sessionStorage.getItem(`kst_pin_lock_${userId}`);
    if (!raw) return { count: 0, lockedUntil: 0 };
    const parsed = JSON.parse(raw);
    if (parsed.lockedUntil && parsed.lockedUntil <= Date.now()) {
      sessionStorage.removeItem(`kst_pin_lock_${userId}`);
      return { count: 0, lockedUntil: 0 };
    }
    return { count: Number(parsed.count) || 0, lockedUntil: Number(parsed.lockedUntil) || 0 };
  } catch (e) {
    return { count: 0, lockedUntil: 0 };
  }
}

function setPinAttemptState(userId, state) {
  if (!userId) return;
  try {
    if (!state || (state.count === 0 && !state.lockedUntil)) {
      sessionStorage.removeItem(`kst_pin_lock_${userId}`);
    } else {
      sessionStorage.setItem(`kst_pin_lock_${userId}`, JSON.stringify(state));
    }
  } catch (e) {}
}

function handleSignInSubmit(e) {
  e.preventDefault();
  const pinInput = document.getElementById('login-pin-input');
  const enteredPin = pinInput ? pinInput.value.trim() : '';
  const user = store.getUserById(selectedLoginUserId);

  if (!user) {
    showToast('Please select a profile to sign in.', 'warning');
    return;
  }

  const lockState = getPinAttemptState(user.id);
  if (lockState.lockedUntil > Date.now()) {
    const secsLeft = Math.ceil((lockState.lockedUntil - Date.now()) / 1000);
    showToast(`🔒 Too many incorrect PIN attempts. Wait ${secsLeft}s before trying again.`, 'error');
    renderApp();
    return;
  }

  const expectedPin = (user.pin !== undefined && user.pin !== null) ? String(user.pin).trim() : '';
  if (!expectedPin || enteredPin === expectedPin) {
    setPinAttemptState(user.id, null);
    store.setCurrentUser(user);
    showToast(`Welcome back, ${user.name}! 👋`, 'success');
    renderApp();
  } else {
    const nextCount = lockState.count + 1;
    if (nextCount >= PIN_MAX_ATTEMPTS) {
      setPinAttemptState(user.id, { count: nextCount, lockedUntil: Date.now() + PIN_LOCK_DURATION_MS });
      showToast('🔒 Too many incorrect PIN attempts. Locked for 60 seconds.', 'error');
      renderApp();
    } else {
      setPinAttemptState(user.id, { count: nextCount, lockedUntil: 0 });
      const remaining = PIN_MAX_ATTEMPTS - nextCount;
      const isDemo = (typeof CURRENT_ENV_KEY !== 'undefined' && CURRENT_ENV_KEY === 'demo');
      if (isDemo) {
        showToast(`Incorrect PIN for ${user.name}. (${remaining} attempt${remaining === 1 ? '' : 's'} left • Demo PIN: ${expectedPin || '1234'})`, 'error');
      } else {
        showToast(`Incorrect PIN for ${user.name}. (${remaining} attempt${remaining === 1 ? '' : 's'} remaining before 60s lock)`, 'error');
      }
    }
  }
}

async function handleRegisterFamilySubmit(e) {
  e.preventDefault();
  const form = e.target;
  const regData = {
    workspaceType: 'family',
    familyName: form.familyName.value.trim(),
    parentName: form.parentName.value.trim(),
    parentEmail: form.parentEmail.value.trim(),
    pin: form.pin.value.trim() || '1234',
    avatar: form.avatar.value
  };
  await startWorkspaceEmailVerification(regData, 'reg-submit-btn');
}

var _teacherInstLookupTimer = null;

function applyMatchedInstitutionToTeacherForm(inst) {
  const nameInput = document.getElementById('reg-teacher-inst-name');
  const statusEl = document.getElementById('reg-teacher-inst-status');
  if (!nameInput || !statusEl) return;

  if (inst) {
    nameInput.value = inst.name || '';
    nameInput.dataset.institutionId = inst.id || '';
    nameInput.dataset.verifiedCode = inst.code || '';
    statusEl.style.color = '#047857';
    statusEl.innerHTML = `✅ Verified: <strong>${escapeHtml(inst.name)}</strong> (${escapeHtml(inst.place || '')} • ${escapeHtml(inst.pincode || '')})`;
  } else {
    nameInput.value = '';
    delete nameInput.dataset.institutionId;
    delete nameInput.dataset.verifiedCode;
  }
}

function handleTeacherInstCodeInput(rawValue) {
  const freelanceChk = document.getElementById('reg-teacher-freelance-chk');
  if (freelanceChk && freelanceChk.checked) return;

  const val = (rawValue || '').trim();
  const statusEl = document.getElementById('reg-teacher-inst-status');
  const nameInput = document.getElementById('reg-teacher-inst-name');
  if (!statusEl || !nameInput) return;

  if (!val) {
    applyMatchedInstitutionToTeacherForm(null);
    statusEl.style.color = 'var(--slate-500)';
    statusEl.textContent = 'Enter the 6-digit Institution Code provided by your school/centre.';
    return;
  }

  const localInst = typeof store.getInstitutionByCode === 'function' ? store.getInstitutionByCode(val) : null;
  if (localInst) {
    applyMatchedInstitutionToTeacherForm(localInst);
    return;
  }

  applyMatchedInstitutionToTeacherForm(null);
  const digitsCount = val.replace(/\D/g, '').length;
  if (digitsCount < 6) {
    statusEl.style.color = 'var(--slate-500)';
    statusEl.textContent = 'Type full Institution Code (e.g. INST-366898)...';
    return;
  }

  statusEl.style.color = 'var(--slate-500)';
  statusEl.textContent = '⏳ Checking Institution Code...';

  if (_teacherInstLookupTimer) clearTimeout(_teacherInstLookupTimer);
  _teacherInstLookupTimer = setTimeout(async () => {
    const currentInput = document.getElementById('reg-teacher-inst-code');
    if (!currentInput || currentInput.value.trim() !== val) return;
    const cloudInst = typeof store.fetchInstitutionByCodeFromCloud === 'function'
      ? await store.fetchInstitutionByCodeFromCloud(val)
      : null;
    if (!currentInput || currentInput.value.trim() !== val) return;
    if (cloudInst) {
      applyMatchedInstitutionToTeacherForm(cloudInst);
    } else {
      statusEl.style.color = '#dc2626';
      statusEl.textContent = '❌ Institution ID not found. Check the code or select "Join as a Freelancer".';
    }
  }, 250);
}

function handleToggleTeacherFreelancer(isChecked) {
  const codeInput = document.getElementById('reg-teacher-inst-code');
  const reqStar = document.getElementById('reg-teacher-inst-code-req');
  const statusEl = document.getElementById('reg-teacher-inst-status');
  const freelanceWrap = document.getElementById('reg-teacher-freelance-wrap');
  const freelanceCodeInput = document.getElementById('reg-teacher-freelance-code');
  const nameInput = document.getElementById('reg-teacher-inst-name');

  if (!codeInput || !freelanceWrap || !freelanceCodeInput || !nameInput) return;

  if (isChecked) {
    codeInput.required = false;
    codeInput.disabled = true;
    codeInput.value = '';
    if (reqStar) reqStar.style.display = 'none';
    if (statusEl) {
      statusEl.style.color = '#047857';
      statusEl.textContent = 'Joining as a Freelance Educator (Institution ID not required).';
    }
    freelanceWrap.style.display = 'block';
    if (!freelanceCodeInput.value) {
      freelanceCodeInput.value = typeof store.generateFreelanceCode === 'function'
        ? store.generateFreelanceCode()
        : `FREE-${Math.floor(10000000 + Math.random() * 90000000)}`;
    }
    nameInput.readOnly = false;
    nameInput.style.background = '';
    nameInput.value = '';
    delete nameInput.dataset.institutionId;
    delete nameInput.dataset.verifiedCode;
    nameInput.placeholder = "e.g. Deepa's Home Tuition / Freelance Educator";
  } else {
    codeInput.disabled = false;
    codeInput.required = true;
    if (reqStar) reqStar.style.display = 'inline';
    freelanceWrap.style.display = 'none';
    nameInput.readOnly = true;
    nameInput.style.background = 'var(--bg-surface-alt, #f8fafc)';
    nameInput.value = '';
    delete nameInput.dataset.institutionId;
    delete nameInput.dataset.verifiedCode;
    nameInput.placeholder = 'Auto-filled from Institution ID';
    if (statusEl) {
      statusEl.style.color = 'var(--slate-500)';
      statusEl.textContent = 'Enter the 6-digit Institution Code provided by your school/centre.';
    }
  }
}

async function handleRegisterTeacherSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const isFreelancer = !!document.getElementById('reg-teacher-freelance-chk')?.checked;
  let institutionName = form.institution.value.trim();
  let institutionId = null;
  let institutionCode = '';

  if (isFreelancer) {
    const fCodeEl = document.getElementById('reg-teacher-freelance-code');
    institutionCode = (fCodeEl?.value || '').trim() || (typeof store.generateFreelanceCode === 'function' ? store.generateFreelanceCode() : `FREE-${Math.floor(10000000 + Math.random() * 90000000)}`);
    if (!institutionName) {
      showToast('Please enter your Centre / Freelance Name.', 'warning');
      return;
    }
  } else {
    const rawCode = (form.institutionCode?.value || '').trim();
    if (!rawCode) {
      showToast('Institution ID is mandatory, or select "Join as a Freelancer".', 'warning');
      return;
    }
    let inst = typeof store.getInstitutionByCode === 'function' ? store.getInstitutionByCode(rawCode) : null;
    if (!inst && typeof store.fetchInstitutionByCodeFromCloud === 'function') {
      inst = await store.fetchInstitutionByCodeFromCloud(rawCode);
    }
    if (!inst) {
      showToast('Invalid Institution ID. Please check the code or join as a Freelancer.', 'error');
      document.getElementById('reg-teacher-inst-code')?.focus();
      return;
    }
    applyMatchedInstitutionToTeacherForm(inst);
    institutionName = inst.name;
    institutionId = inst.id;
    institutionCode = inst.code;
  }

  const regData = {
    workspaceType: 'teacher',
    familyName: institutionName,
    institutionId,
    institutionCode,
    isFreelancer,
    parentName: form.teacherName.value.trim(),
    parentEmail: form.teacherEmail.value.trim(),
    pin: form.pin.value.trim() || '1234',
    avatar: '🧑‍🏫'
  };
  await startWorkspaceEmailVerification(regData, 'teacher-reg-submit-btn');
}

async function startWorkspaceEmailVerification(regData, submitBtnId) {
  const { familyName, parentName, parentEmail, pin, avatar, workspaceType } = regData;

  if (!parentEmail || !parentEmail.includes('@')) {
    showToast('Please enter a valid Email address.', 'warning');
    return;
  }

  const submitBtn = document.getElementById(submitBtnId);
  const origBtnText = submitBtn ? submitBtn.innerHTML : '';
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '⏳ Sending Verification Email...';
  }

  // If Firebase Auth is available, verify email before creating workspace
  if (typeof firebase !== 'undefined' && firebase.auth) {
    try {
      const auth = firebase.auth();
      // Internal password for Firebase Auth (min 6 chars)
      const authPassword = `Kst_${pin}_${parentEmail.split('@')[0]}!`;

      let userCredential = null;
      try {
        userCredential = await auth.createUserWithEmailAndPassword(parentEmail, authPassword);
      } catch (createErr) {
        if (createErr.code === 'auth/email-already-in-use') {
          // Email already in Firebase Auth, attempt signing in
          try {
            userCredential = await auth.signInWithEmailAndPassword(parentEmail, authPassword);
          } catch (signInErr) {
            throw new Error('This email is already registered in the system. If you recently registered, please check your email for the verification link.');
          }
        } else {
          throw createErr;
        }
      }

      const user = userCredential.user;

      // If email was already verified, complete registration immediately!
      if (user.emailVerified) {
        completeFamilyRegistration(regData);
        return;
      }

      // Send verification link
      const actionCodeSettings = {
        url: window.location.origin + window.location.pathname,
        handleCodeInApp: false
      };
      await user.sendEmailVerification(actionCodeSettings);

      pendingRegistration = {
        workspaceType,
        familyName,
        parentName,
        parentEmail,
        pin,
        avatar,
        firebaseUser: user
      };

      showToast(`📩 Verification email sent to ${parentEmail}!`, 'success');
      startVerificationPolling();
      renderApp();
    } catch (err) {
      console.error('Registration / Email verification error:', err);
      showToast(err.message || 'Could not send verification email. Please check internet connection.', 'error');
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = origBtnText;
      }
    }
  } else {
    // Offline / Fallback mode
    completeFamilyRegistration(regData);
  }
}

function startVerificationPolling() {
  if (verificationPollingInterval) clearInterval(verificationPollingInterval);
  verificationPollingInterval = setInterval(async () => {
    if (!pendingRegistration) {
      clearInterval(verificationPollingInterval);
      verificationPollingInterval = null;
      return;
    }
    try {
      if (typeof firebase !== 'undefined' && firebase.auth) {
        const user = firebase.auth().currentUser;
        if (user) {
          await user.reload();
          if (user.emailVerified) {
            if (verificationPollingInterval) {
              clearInterval(verificationPollingInterval);
              verificationPollingInterval = null;
            }
            showToast('🎉 Email verified successfully!', 'success');
            completeFamilyRegistration(pendingRegistration);
          }
        }
      }
    } catch (e) {
      console.warn('Verification polling check:', e);
    }
  }, 3500);
}

async function handleCheckEmailVerification() {
  if (!pendingRegistration) return;
  const btn = document.getElementById('check-verification-btn');
  const origText = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '⏳ Checking...';
  }

  try {
    if (typeof firebase !== 'undefined' && firebase.auth) {
      const user = firebase.auth().currentUser;
      if (user) {
        await user.reload();
        if (user.emailVerified) {
          showToast('🎉 Email verified successfully!', 'success');
          completeFamilyRegistration(pendingRegistration);
          return;
        }
      }
    }
    showToast('Email not yet verified. Please click the link received in your inbox.', 'warning');
  } catch (err) {
    console.error('Manual verification check error:', err);
    showToast('Could not verify status. Please check your connection.', 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = origText;
    }
  }
}

async function handleResendVerificationEmail() {
  if (!pendingRegistration) return;
  const btn = document.getElementById('resend-verification-btn');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '⏳ Sending...';
  }

  try {
    if (typeof firebase !== 'undefined' && firebase.auth) {
      const user = firebase.auth().currentUser;
      if (user) {
        const actionCodeSettings = {
          url: window.location.origin + window.location.pathname,
          handleCodeInApp: false
        };
        await user.sendEmailVerification(actionCodeSettings);
        showToast(`📩 Fresh verification link sent to ${pendingRegistration.parentEmail}!`, 'success');
      }
    }
  } catch (err) {
    console.error('Resend email error:', err);
    showToast('Failed to resend. Please wait a moment before trying again.', 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = '🔄 Resend Verification Email';
    }
  }
}

function handleCancelPendingRegistration() {
  if (verificationPollingInterval) {
    clearInterval(verificationPollingInterval);
    verificationPollingInterval = null;
  }
  pendingRegistration = null;
  showToast('Registration cancelled. You can edit your details.', 'info');
  renderApp();
}

// ========================================================
// EMAILJS WELCOME EMAIL SERVICE (Family Code & PIN Dispatch)
// ========================================================
const EMAILJS_CONFIG = {
  serviceId: 'service_f9rdh4v',
  templateId: 'template_pvi7u1k',
  teacherTemplateId: 'template_hebt7bu',
  publicKey: 'WKCA6lwhBJqlnGCCD'
};

async function sendWelcomeFamilyEmail({ familyName, parentName, parentEmail, familyCode, pin, isTeacher = false }) {
  if (!parentEmail || !EMAILJS_CONFIG.serviceId) return false;

  const appUrl = window.location.origin || 'https://kids-study-tracker.web.app';
  const templateId = isTeacher && EMAILJS_CONFIG.teacherTemplateId
    ? EMAILJS_CONFIG.teacherTemplateId
    : EMAILJS_CONFIG.templateId;
  const payload = {
    service_id: EMAILJS_CONFIG.serviceId,
    template_id: templateId,
    user_id: EMAILJS_CONFIG.publicKey,
    template_params: {
      parent_name: parentName,
      to_name: parentName,
      parent_email: parentEmail,
      to_email: parentEmail,
      family_name: familyName,
      family_code: familyCode,
      parent_pin: pin,
      app_url: appUrl
    }
  };

  try {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      console.log('✅ Welcome email dispatched via EmailJS to', parentEmail);
      return true;
    } else {
      const errText = await response.text();
      console.warn('⚠️ EmailJS API response status:', response.status, errText);
      return false;
    }
  } catch (err) {
    console.warn('⚠️ EmailJS fetch exception (offline or blocked):', err);
    return false;
  }
}

function completeFamilyRegistration(regData) {
  if (verificationPollingInterval) {
    clearInterval(verificationPollingInterval);
    verificationPollingInterval = null;
  }

  const { familyName, parentName, parentEmail, pin, avatar, workspaceType, institutionId, institutionCode, isFreelancer } = regData;
  const isTeacher = workspaceType === 'teacher';

  const result = isTeacher
    ? store.createTeacherWorkspace({
        teacherName: parentName,
        institution: familyName,
        institutionId: institutionId || null,
        institutionCode: institutionCode || '',
        isFreelancer: !!isFreelancer,
        email: parentEmail,
        pin,
        avatar: avatar || '🧑‍🏫'
      })
    : store.createFamily({
        name: familyName,
        parentName,
        parentEmail,
        pin,
        avatar
      });

  pendingRegistration = null;

  // Switch to newly created workspace and log in
  activeAuthFamilyCode = result.family.code;
  setStoredDeviceFamilyCode(result.family.code);
  store.setCurrentUser(result.parentUser);

  showToast(
    isTeacher
      ? `🎉 Teacher Account "${result.family.name}" created! Code: ${result.family.code}`
      : `🎉 Family "${result.family.name}" verified & created! Code: ${result.family.code}`,
    'success'
  );

  // Asynchronously dispatch welcome email with Family/Teacher Code & PIN via EmailJS
  sendWelcomeFamilyEmail({
    familyName,
    parentName,
    parentEmail,
    familyCode: result.family.code,
    pin,
    isTeacher
  }).then(sent => {
    if (sent) {
      showToast(`📩 Welcome email sent to ${parentEmail}!`, 'success');
    }
  }).catch(() => {});

  // Show welcome modal informing parent of their code & PIN
  setTimeout(() => {
    const waShareText = encodeURIComponent(
      `🏡 Kids Study Tracker - Family Login Details\n` +
      `Family: ${result.family.name}\n` +
      `Family Code: ${result.family.code}\n` +
      `Parent PIN: ${pin}\n` +
      `Login URL: ${window.location.origin}`
    );

    openModal({
      title: isTeacher ? '🧑‍🏫 Teacher Workspace Ready!' : '🏡 Family Workspace Ready!',
      content: `
        <div style="text-align: center; padding: 10px 0;">
          <div style="font-size: 48px; margin-bottom: 12px;">🎉</div>
          <h3 style="font-size: 18px; font-weight: 800; color: var(--slate-900); margin-bottom: 8px;">
            ${escapeHtml(result.family.name)}
          </h3>
          <p style="font-size: 13px; color: var(--slate-600); margin-bottom: 18px;">
            Your dedicated workspace has been verified with <strong>${escapeHtml(parentEmail || '')}</strong> and initialized!
            ${parentEmail ? `<br><span style="color: #059669; font-weight: 600; font-size: 12px;">📩 A copy has also been dispatched to your email!</span>` : ''}
          </p>

          <div style="background: #ede9fe; border: 2px dashed #8b5cf6; border-radius: var(--radius-md); padding: 16px; margin-bottom: 16px;">
            <div style="font-size: 12px; font-weight: 700; color: #6d28d9; text-transform: uppercase; margin-bottom: 4px;">
              ${isTeacher ? 'Your Unique Teacher Code' : 'Your Unique Family Code'}
            </div>
            <div style="font-size: 28px; font-weight: 900; color: #5b21b6; letter-spacing: 2px; margin-bottom: 6px;">
              ${result.family.code}
            </div>
            <div style="font-size: 13px; font-weight: 700; color: #7c3aed;">
              ${isTeacher ? 'Teacher PIN' : 'Parent PIN'}: <strong style="font-family: monospace; font-size: 16px; letter-spacing: 2px; color: #5b21b6;">${escapeHtml(pin)}</strong>
            </div>
          </div>

          <div style="display: flex; gap: 8px; justify-content: center; margin-bottom: 18px;">
            <a href="https://wa.me/?text=${waShareText}" target="_blank" rel="noopener noreferrer" class="btn" style="background: #25D366; color: white; font-size: 12px; font-weight: 700; padding: 8px 14px; border-radius: var(--radius-sm); text-decoration: none; display: inline-flex; align-items: center; gap: 6px;">
              <span>📲</span> Save to WhatsApp
            </a>
          </div>

          <p style="font-size: 13px; color: var(--slate-600); text-align: left; margin-bottom: 20px; line-height: 1.5;">
            ${isTeacher
              ? `📌 <strong>Next Step:</strong> Click <strong>"🏫 New Class"</strong> in your Teacher Hub to create a classroom and share its <strong>CLS-XXX</strong> join link with your students!`
              : `📌 <strong>Next Step:</strong> You can now add your children profiles by clicking <strong>"➕ Add Child"</strong> in the top header. Share the code <strong>${result.family.code}</strong> with your kids so they can sign in from their phone, tablet, or PC without needing an email!`
            }
          </p>

          <button class="btn btn-primary" style="width: 100%; padding: 12px; font-size: 15px;" onclick="closeModal()">
            ${isTeacher ? '✨ Get Started with Teacher Hub' : '✨ Get Started with Parent Dashboard'}
          </button>
        </div>
      `,
      showCancel: false,
      confirmText: 'Done'
    });
  }, 250);

  renderApp();
}

function renderEmailVerificationPendingCard() {
  if (!pendingRegistration) return '';
  const email = pendingRegistration.parentEmail;

  return `
    <div class="auth-card" style="text-align: center; max-width: 480px; margin: 0 auto;">
      <div style="font-size: 48px; margin-bottom: 8px;">📩</div>
      <h3 style="font-size: 20px; font-weight: 800; color: var(--slate-900); margin-bottom: 6px;">
        Verify Your Parent Email
      </h3>
      <p style="font-size: 13px; color: var(--slate-600); margin-bottom: 16px; line-height: 1.5;">
        We have sent a verification link to your email to activate your family workspace:
      </p>

      <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: var(--radius-sm); padding: 12px 16px; margin-bottom: 18px; display: inline-block; max-width: 100%;">
        <span style="font-size: 15px; font-weight: 800; color: #1d4ed8; word-break: break-all;">
          ✉️ ${escapeHtml(email)}
        </span>
      </div>

      <!-- Action Instructions -->
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: var(--radius-sm); padding: 14px; text-align: left; margin-bottom: 20px; font-size: 13px; color: var(--slate-700); line-height: 1.6;">
        <div style="font-weight: 700; color: var(--slate-900); margin-bottom: 6px;">📋 Next Steps on Mobile / PC:</div>
        1. Open your <strong>Gmail / Email app</strong>.<br/>
        2. Click the verification link in the email.<br/>
        3. Switch back to this app — it will <strong>automatically detect</strong> verification!
      </div>

      <!-- Live Polling Indicator -->
      <div style="display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 12px; color: var(--slate-500); margin-bottom: 18px;">
        <span class="spinner" style="width: 14px; height: 14px; border: 2px solid #cbd5e1; border-top-color: var(--primary); border-radius: 50%; display: inline-block; animation: spin 1s linear infinite;"></span>
        <span>Checking verification status automatically...</span>
      </div>

      <!-- Primary Action: Manual Check Button -->
      <button 
        type="button" 
        id="check-verification-btn"
        class="btn btn-primary" 
        style="width: 100%; padding: 13px; font-size: 15px; font-weight: 700; margin-bottom: 10px;"
        onclick="handleCheckEmailVerification()"
      >
        ✅ I Have Verified My Email (Continue)
      </button>

      <!-- Secondary Actions: Resend & Cancel -->
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-top: 14px; padding-top: 14px; border-top: 1px solid var(--slate-200); font-size: 13px;">
        <button 
          type="button" 
          id="resend-verification-btn"
          class="btn btn-outline-secondary" 
          style="padding: 6px 14px; font-size: 12px;"
          onclick="handleResendVerificationEmail()"
        >
          🔄 Resend Verification Email
        </button>
        <button 
          type="button" 
          class="btn btn-outline-secondary" 
          style="padding: 6px 14px; font-size: 12px; color: var(--slate-600);"
          onclick="handleCancelPendingRegistration()"
        >
          ✏️ Edit Details / Cancel
        </button>
      </div>
    </div>
  `;
}

function handleSignOut() {
  store.logout();
  selectedLoginUserId = null;
  authTab = 'signin';
  renderApp();
}

function openSuperAdminLoginModal() {
  const isDemo = (typeof CURRENT_ENV_KEY !== 'undefined' && CURRENT_ENV_KEY === 'demo');
  const modalHtml = `
    <div class="modal-overlay" id="super-admin-login-modal" onclick="closeModalOnOutsideClick(event, 'super-admin-login-modal')">
      <div class="modal-card" style="max-width: 440px; text-align: center; border-top: 4px solid #ef4444;">
        <div class="modal-header" style="justify-content: center; position: relative; margin-bottom: 8px;">
          <h3 class="modal-title" style="display: flex; align-items: center; gap: 8px; font-size: 20px;">
            🛡️ Platform Super Admin
          </h3>
          <button class="modal-close" style="position: absolute; right: 0;" onclick="closeModal('super-admin-login-modal')">✕</button>
        </div>

        <p style="font-size: 13.5px; color: var(--text-muted); margin: 4px 0 18px; line-height: 1.45;">
          Enter your authorized administrator credentials to manage platform workspaces, support tickets, and system settings.
        </p>

        <form onsubmit="handleSuperAdminLoginSubmit(event)" id="super-admin-login-form">
          <div class="form-group" style="margin-bottom: 14px; text-align: left;">
            <label style="display: block; font-size: 12.5px; font-weight: 700; margin-bottom: 5px; color: var(--slate-700);">
              Admin Email Address
            </label>
            <input 
              type="email" 
              id="super-admin-email-input" 
              class="form-input" 
              style="padding: 10px 14px; font-size: 14.5px;" 
              placeholder="admin@kidsstudytracker.com" 
              value="${isDemo ? 'kidsstudytracker@gmail.com' : ''}"
              required 
              autofocus 
            />
          </div>

          <div class="form-group" style="margin-bottom: 18px; text-align: left;">
            <label style="display: block; font-size: 12.5px; font-weight: 700; margin-bottom: 5px; color: var(--slate-700);">
              Admin Password
            </label>
            <input 
              type="password" 
              id="super-admin-password-input" 
              class="form-input" 
              style="padding: 10px 14px; font-size: 14.5px;" 
              placeholder="••••••••••••" 
              value="${isDemo ? 'admin123' : ''}"
              required 
            />
            ${isDemo ? `
              <div style="margin-top: 8px; padding: 8px 12px; background: #fef3c7; border: 1px solid #fde68a; border-radius: 6px; font-size: 12px; color: #92400e; text-align: left; line-height: 1.4;">
                💡 <strong>Demo Quick Admin:</strong><br>
                Email: <code>kidsstudytracker@gmail.com</code><br>
                Password: <code>admin123</code>
              </div>
            ` : ''}
          </div>

          <button type="submit" id="super-admin-login-submit-btn" class="btn btn-primary" style="width: 100%; padding: 12px; font-size: 15px; font-weight: 700; background: #dc2626; border-color: #dc2626; box-shadow: 0 4px 12px rgba(220, 38, 38, 0.25);">
            🔐 Authenticate &amp; Unlock Console
          </button>
        </form>
      </div>
    </div>
  `;

  const container = document.getElementById('modal-container') || document.body;
  const temp = document.createElement('div');
  temp.innerHTML = modalHtml;
  container.appendChild(temp.firstElementChild);
}

async function handleSuperAdminLoginSubmit(e) {
  e.preventDefault();
  const emailInput = document.getElementById('super-admin-email-input');
  const passInput = document.getElementById('super-admin-password-input');
  const submitBtn = document.getElementById('super-admin-login-submit-btn');

  if (!emailInput || !passInput) return;
  const email = emailInput.value.trim().toLowerCase();
  const pass = passInput.value;

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '⏳ Verifying Credentials...';
  }

  try {
    const isDemo = (typeof CURRENT_ENV_KEY !== 'undefined' && CURRENT_ENV_KEY === 'demo');

    // 1. Fetch current admins from cloud Firestore platform_admins
    const admins = await store.getPlatformAdmins();
    const matched = admins.find(a => a.email.toLowerCase() === email);

    if (!matched && email !== 'kidsstudytracker@gmail.com') {
      throw new Error('Access Denied: This email is not registered as a platform administrator.');
    }

    if (matched && matched.active === false) {
      throw new Error('This admin account has been deactivated. Please contact the platform owner.');
    }

    let authSuccess = false;

    // Check Cloud Password saved in platform_admins
    if (matched && matched.password && pass === matched.password) {
      authSuccess = true;
    } else if (isDemo && pass === 'admin123') {
      // In demo mode, admin123 is accepted for convenience
      authSuccess = true;
    } else if (matched && !matched.password && (pass === 'admin123' || store.verifySuperAdminPassword(pass))) {
      // Initial migration fallback for existing primary admin before password change
      authSuccess = true;
    } else if (typeof firebase !== 'undefined' && firebase.auth) {
      // Try Firebase Auth email/pass
      try {
        await firebase.auth().signInWithEmailAndPassword(email, pass);
        authSuccess = true;
      } catch (authErr) {
        // Fall through
      }
    }

    if (!authSuccess) {
      throw new Error('Authentication failed: Invalid admin email or password.');
    }

    const adminProfile = matched ? {
      id: matched.id,
      email: matched.email,
      name: matched.name,
      role: matched.role || 'Super Admin'
    } : {
      id: 'primary_owner',
      email: email,
      name: email.split('@')[0],
      role: 'Super Admin'
    };

    closeModal('super-admin-login-modal');
    store.setSuperAdminSession(true, adminProfile);
    showToast(`Welcome back, ${adminProfile.name}! 🛡️`, 'success');
    renderApp();
    return;
  } catch (err) {
    showToast(err.message || 'Login failed. Please check credentials.', 'error');
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '🔐 Authenticate & Unlock Console';
    }
  }
}
