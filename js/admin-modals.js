/**
 * Kids Study Tracker - Super Admin Family & Student Modals
 */

// 1. Edit Family Modal
function openSuperAdminEditFamilyModal(familyId) {
  const family = store.getFamilyById(familyId);
  if (!family) return;
  const familyUsers = store.getUsersForFamily(familyId);
  const parent = familyUsers.find(u => u.role === 'parent');
  const parentEmail = family.parentEmail || (parent ? parent.email : '') || '';

  const modalHtml = `
    <div class="modal-overlay" id="sa-edit-family-modal" onclick="closeModalOnOutsideClick(event, 'sa-edit-family-modal')">
      <div class="modal-card">
        <div class="modal-header">
          <h3 class="modal-title">✏️ Edit Family: ${escapeHtml(family.name)}</h3>
          <button class="modal-close" onclick="closeModal('sa-edit-family-modal')">✕</button>
        </div>

        <form onsubmit="handleSuperAdminSaveFamily(event, '${family.id}')">
          <div class="form-group">
            <label class="form-label">Family Name</label>
            <input type="text" name="name" class="form-input" value="${escapeHtml(family.name)}" required />
          </div>

          <div class="form-group">
            <label class="form-label">Family Code (Unique 6-8 chars)</label>
            <input type="text" name="code" class="form-input sa-input-code" value="${family.code}" required />
            <small class="sa-field-note">Must be unique across all families (e.g. KIDS101).</small>
          </div>

          <div class="form-group">
            <label class="form-label">Parent Email Address <span class="sa-req">*</span></label>
            <input type="email" name="parentEmail" class="form-input" value="${escapeHtml(parentEmail)}" placeholder="e.g. parent@gmail.com" required />
            <small class="sa-field-note">Mandatory for customer support, communications, and PIN recovery.</small>
          </div>

          <div class="sa-modal-actions-row">
            <button type="submit" class="btn btn-primary sa-flex-1">
              💾 Save Changes
            </button>
            <button type="button" class="btn btn-outline-secondary" onclick="closeModal('sa-edit-family-modal')">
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

function handleSuperAdminSaveFamily(e, familyId) {
  e.preventDefault();
  const form = e.target;
  const name = form.name.value.trim();
  const code = form.code.value.trim().toUpperCase();
  const parentEmail = form.parentEmail.value.trim();

  if (!parentEmail || !parentEmail.includes('@')) {
    showToast('Please enter a valid email address.', 'warning');
    return;
  }

  // Validate unique code
  const existingWithCode = store.getFamilyByCode(code);
  if (existingWithCode && existingWithCode.id !== familyId) {
    showToast(`Family Code "${code}" is already used by another family!`, 'error');
    return;
  }

  store.updateFamily(familyId, { name, code, parentEmail });

  // Also update parent user's email if present
  const familyUsers = store.getUsersForFamily(familyId);
  const parent = familyUsers.find(u => u.role === 'parent');
  if (parent) {
    store.updateUser(parent.id, { email: parentEmail });
  }

  closeModal('sa-edit-family-modal');
  showToast(`Family details updated successfully! ✅`, 'success');
  renderApp();
}

function handleSuperAdminDeleteFamily(familyId, familyName) {
  openDestructiveActionVerificationModal({
    actionTitle: `Delete Family: ${familyName}`,
    warningMessage: `You are about to permanently delete the family workspace "<strong>${escapeHtml(familyName)}</strong>". All associated parent accounts, student profiles, completed tasks, and reward histories will be permanently wiped. This action CANNOT be undone.`,
    confirmButtonText: 'Permanently Delete Family',
    onVerified: () => {
      store.deleteFamily(familyId);
      showToast(`Family "${familyName}" and all related tasks were permanently deleted.`, 'info');
      renderApp();
    }
  });
}

// 2. Edit User Modal (Parent or Student)
function openSuperAdminEditUserModal(userId) {
  const user = store.getUserById(userId);
  if (!user) return;

  const isChild = user.role === 'child';

  const modalHtml = `
    <div class="modal-overlay" id="sa-edit-user-modal" onclick="closeModalOnOutsideClick(event, 'sa-edit-user-modal')">
      <div class="modal-card">
        <div class="modal-header">
          <h3 class="modal-title">✏️ Edit Profile: ${escapeHtml(user.name)} (${isChild ? 'Student' : 'Parent'})</h3>
          <button class="modal-close" onclick="closeModal('sa-edit-user-modal')">✕</button>
        </div>

        <form onsubmit="handleSuperAdminSaveUser(event, '${user.id}')">
          <div class="form-group">
            <label class="form-label">Full Name</label>
            <input type="text" name="name" class="form-input" value="${escapeHtml(user.name)}" required />
          </div>

          <div class="form-group">
            <label class="form-label">Avatar</label>
            <select name="avatar" class="form-select">
              <option value="👦" ${user.avatar === '👦' ? 'selected' : ''}>👦 Boy</option>
              <option value="👧" ${user.avatar === '👧' ? 'selected' : ''}>👧 Girl</option>
              <option value="🧒" ${user.avatar === '🧒' ? 'selected' : ''}>🧒 Student</option>
              <option value="👨‍👩‍👧‍👦" ${user.avatar === '👨‍👩‍👧‍👦' ? 'selected' : ''}>👨‍👩‍👧‍👦 Family / Parent</option>
              <option value="👨" ${user.avatar === '👨' ? 'selected' : ''}>👨 Father</option>
              <option value="👩" ${user.avatar === '👩' ? 'selected' : ''}>👩 Mother</option>
              <option value="⭐" ${user.avatar === '⭐' ? 'selected' : ''}>⭐ Star</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">4-digit PIN</label>
            <input type="text" name="pin" class="form-input" value="${user.pin || '1234'}" maxlength="4" required />
          </div>

          ${isChild ? `
            <div class="form-group">
              <label class="form-label">Class / Standard (Classes 1 to 12 / Plus Two)</label>
              <select name="grade" class="form-select" required>
                ${[1,2,3,4,5,6,7,8,9,10,11,12].map(g => `
                  <option value="${g}" ${g === user.grade ? 'selected' : ''}>${getGradeLabel(g)}</option>
                `).join('')}
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Curriculum / Syllabus Board</label>
              <select name="syllabus" class="form-select" required>
                <option value="Kerala State Syllabus" ${(!user.syllabus || !user.syllabus.includes('CBSE')) ? 'selected' : ''}>🌴 Kerala State Syllabus</option>
                <option value="CBSE" ${(user.syllabus && user.syllabus.includes('CBSE')) ? 'selected' : ''}>🏛️ CBSE (Central Board)</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Total Points / Stars</label>
              <input type="number" name="totalPoints" class="form-input" value="${user.totalPoints || 0}" min="0" required />
            </div>
          ` : ''}

          <div class="sa-modal-actions-row">
            <button type="submit" class="btn btn-primary sa-flex-1">
              💾 Save Profile
            </button>
            <button type="button" class="btn btn-outline-secondary" onclick="closeModal('sa-edit-user-modal')">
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

function handleSuperAdminSaveUser(e, userId) {
  e.preventDefault();
  const form = e.target;
  const user = store.getUserById(userId);
  if (!user) return;

  const updates = {
    name: form.name.value.trim(),
    avatar: form.avatar.value,
    pin: form.pin.value.trim() || '1234'
  };

  if (user.role === 'child' && form.grade) {
    updates.grade = parseInt(form.grade.value, 10);
    updates.syllabus = form.syllabus ? form.syllabus.value : (user.syllabus || 'Kerala State Syllabus');
    updates.totalPoints = parseInt(form.totalPoints.value, 10) || 0;
  }

  store.updateUser(userId, updates);
  closeModal('sa-edit-user-modal');
  showToast(`Profile updated successfully! ✅`, 'success');
  renderApp();
}

function handleSuperAdminDeleteUser(userId, userName) {
  showConfirmDialog({
    title: `Delete Student: ${userName}?`,
    message: `Are you sure you want to permanently delete student "${userName}" and all their assigned study tasks?`,
    icon: '🗑️',
    confirmText: 'Yes, Delete Student',
    isDanger: true,
    onConfirm: () => {
      store.deleteUser(userId);
      showToast(`Student "${userName}" and their tasks were deleted.`, 'info');
      renderApp();
    }
  });
}

// 3. Add Family Directly Modal
function openSuperAdminAddFamilyModal() {
  const modalHtml = `
    <div class="modal-overlay" id="sa-add-family-modal" onclick="closeModalOnOutsideClick(event, 'sa-add-family-modal')">
      <div class="modal-card">
        <div class="modal-header">
          <h3 class="modal-title">➕ Provision New Family</h3>
          <button class="modal-close" onclick="closeModal('sa-add-family-modal')">✕</button>
        </div>

        <form onsubmit="handleSuperAdminCreateFamily(event)">
          <div class="form-group">
            <label class="form-label">Family Name</label>
            <input type="text" name="familyName" class="form-input" placeholder="e.g. Menon's Family" required />
          </div>

          <div class="form-group">
            <label class="form-label">Parent / Admin Name</label>
            <input type="text" name="parentName" class="form-input" placeholder="e.g. Ramesh Menon" required />
          </div>

          <div class="form-group">
            <label class="form-label">Parent Email Address <span class="sa-req">*</span></label>
            <input type="email" name="parentEmail" class="form-input" placeholder="e.g. ramesh.parent@gmail.com" required />
            <small class="sa-field-note">Mandatory for customer support, communications, and PIN recovery.</small>
          </div>

          <div class="form-group">
            <label class="form-label">Parent 4-digit PIN</label>
            <input type="text" name="pin" class="form-input" value="${(typeof CURRENT_ENV_KEY !== 'undefined' && CURRENT_ENV_KEY === 'demo') ? '1234' : ''}" placeholder="e.g. 1234" maxlength="4" required />
          </div>

          <div class="form-group">
            <label class="form-label">Parent Avatar</label>
            <select name="avatar" class="form-select">
              <option value="👨‍👩‍👧‍👦">👨‍👩‍👧‍👦 Family / Parents</option>
              <option value="👨">👨 Father</option>
              <option value="👩">👩 Mother</option>
              <option value="⭐">⭐ Star</option>
            </select>
          </div>

          <div class="sa-modal-actions-row">
            <button type="submit" class="btn btn-primary sa-flex-1">
              ✨ Create Family
            </button>
            <button type="button" class="btn btn-outline-secondary" onclick="closeModal('sa-add-family-modal')">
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

function handleSuperAdminCreateFamily(e) {
  e.preventDefault();
  const form = e.target;
  const familyName = form.familyName.value.trim();
  const parentName = form.parentName.value.trim();
  const parentEmail = form.parentEmail.value.trim();
  const pin = form.pin.value.trim() || '1234';
  const avatar = form.avatar.value;

  if (!parentEmail || !parentEmail.includes('@')) {
    showToast('Please enter a valid Parent Email address.', 'warning');
    return;
  }

  const result = store.createFamily({
    name: familyName,
    parentName,
    parentEmail,
    pin,
    avatar
  });

  closeModal('sa-add-family-modal');
  showToast(`Family "${result.family.name}" created with Code: ${result.family.code}! 🎉 (Parent: ${parentEmail})`, 'success');
  renderApp();
}

// 4. Add Child to Family Modal
function openSuperAdminAddChildModal(familyId) {
  const family = store.getFamilyById(familyId);
  if (!family) return;
  const quota = typeof store.canAddStudentToFamily === 'function'
    ? store.canAddStudentToFamily(familyId)
    : { allowed: true, currentCount: 0, maxLimit: 5 };
  if (!quota.allowed) {
    showToast(`Family "${family.name}" has reached the limit of ${quota.maxLimit} student profiles (${quota.currentCount}/${quota.maxLimit}).`, 'warning');
    return;
  }

  const modalHtml = `
    <div class="modal-overlay" id="sa-add-child-modal" onclick="closeModalOnOutsideClick(event, 'sa-add-child-modal')">
      <div class="modal-card">
        <div class="modal-header">
          <h3 class="modal-title">➕ Add Student to ${escapeHtml(family.name)} (${quota.currentCount}/${quota.maxLimit})</h3>
          <button class="modal-close" onclick="closeModal('sa-add-child-modal')">✕</button>
        </div>

        <form onsubmit="handleSuperAdminSaveChild(event, '${family.id}')">
          <div class="form-group">
            <label class="form-label">Student Name</label>
            <input type="text" name="name" class="form-input" placeholder="e.g. Diya, Sanjay" required />
          </div>

          <div class="form-group">
            <label class="form-label">Class / Standard (Classes 1 to 12 / Plus Two)</label>
            <select name="grade" class="form-select" required>
              ${[1,2,3,4,5,6,7,8,9,10,11,12].map(g => `
                <option value="${g}" ${g === 5 ? 'selected' : ''}>${getGradeLabel(g)}</option>
              `).join('')}
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Curriculum / Syllabus Board</label>
            <select name="syllabus" class="form-select" required>
              <option value="Kerala State Syllabus" selected>🌴 Kerala State Syllabus</option>
              <option value="CBSE">🏛️ CBSE (Central Board)</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Student Avatar</label>
            <select name="avatar" class="form-select">
              <option value="👦">👦 Boy</option>
              <option value="👧">👧 Girl</option>
              <option value="🧒" selected>🧒 Student</option>
              <option value="⭐">⭐ Star</option>
              <option value="🚀">🚀 Rocket</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">4-digit PIN</label>
            <input type="text" name="pin" class="form-input" value="${(typeof CURRENT_ENV_KEY !== 'undefined' && CURRENT_ENV_KEY === 'demo') ? '1234' : ''}" placeholder="e.g. 1234" maxlength="4" required />
          </div>

          <div class="sa-modal-actions-row">
            <button type="submit" class="btn btn-primary sa-flex-1">
              ✨ Add Student
            </button>
            <button type="button" class="btn btn-outline-secondary" onclick="closeModal('sa-add-child-modal')">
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

function handleSuperAdminSaveChild(e, familyId) {
  e.preventDefault();
  const form = e.target;
  const name = form.name.value.trim();
  const grade = parseInt(form.grade.value, 10);
  const avatar = form.avatar.value;
  const pin = form.pin.value.trim() || '1234';

  const syllabus = form.syllabus ? form.syllabus.value : 'Kerala State Syllabus';

  const newChild = {
    id: 'user_' + Date.now(),
    familyId,
    name,
    role: 'child',
    grade,
    syllabus,
    avatar,
    pin,
    weeklyPoints: 0,
    totalPoints: 0
  };

  const created = store.addUser(newChild);
  if (!created) {
    const limit = typeof store.getFamilyStudentLimit === 'function' ? store.getFamilyStudentLimit() : 5;
    showToast(`Maximum ${limit} student profiles allowed per family.`, 'warning');
    return;
  }
  store.saveRewardGoal(newChild.id, 'Weekend Treat & Prize 🎬🍿', 100);

  closeModal('sa-add-child-modal');
  showToast(`Student "${name}" added to family! 🧒`, 'success');
  renderApp();
}
