/**
 * Kids Study Tracker - Parent Modals (Child Profile, Task Edit/Approval, Settings)
 * Extracted from parent-dashboard.js for modularity
 */

// ==========================================
// ADMIN EDIT TASK MODAL (Working Resiliently)
// ==========================================
function openEditTaskModal(taskId) {
  const task = store.getTaskById(taskId);
  if (!task) {
    showToast('Task not found.', 'error');
    return;
  }
  const child = store.getUserById(task.childId) || { grade: 7 };
  const subjects = store.getSubjectsForGrade(child.grade, child.syllabus);
  const categories = store.getCategories();

  const modalHtml = `
    <div class="modal-overlay" id="edit-task-modal" onclick="closeModalOnOutsideClick(event, 'edit-task-modal')">
      <div class="modal-card">
        <div class="modal-header">
          <h3 class="modal-title">✏️ Edit Active Task</h3>
          <button class="modal-close" onclick="closeModal('edit-task-modal')">✕</button>
        </div>

        <form onsubmit="handleSaveEditedTask(event, '${task.id}')">
          <div class="form-group">
            <label class="form-label">Task Date</label>
            <input type="date" name="taskDate" class="form-input" value="${task.date}" required />
          </div>

          <div class="form-group">
            <label class="form-label">Subject</label>
            <select name="subjectIndex" class="form-select" required>
              ${subjects.map((s, idx) => `
                <option value="${idx}" ${s.name === task.subjectName ? 'selected' : ''}>${s.icon || '📚'} ${s.name}</option>
              `).join('')}
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Task Category</label>
            <select name="taskType" class="form-select" required onchange="handleTaskTypeChange(this, 'edit-task-points-input')">
              ${categories.map(c => `
                <option value="${c.id}" data-pts="${c.defaultPoints}" ${c.id === task.taskType ? 'selected' : ''}>${c.icon || '🏷️'} ${c.label} (Default: ${c.defaultPoints} pts)</option>
              `).join('')}
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Task Instructions / Details</label>
            <textarea name="title" class="form-textarea" rows="3" required>${escapeHtml(task.title)}</textarea>
          </div>

          <div class="form-group">
            <label class="form-label">Reward Points (Editable)</label>
            <input type="number" id="edit-task-points-input" name="points" class="form-input" value="${task.points}" min="1" max="100" required />
          </div>

          <div style="display: flex; gap: 10px; margin-top: 20px;">
            <button type="submit" class="btn btn-primary">
              💾 Save Changes
            </button>
            <button type="button" class="btn" style="background: var(--slate-200); color: var(--slate-700); width: auto;" onclick="closeModal('edit-task-modal')">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

  showModal(modalHtml);
}

function handleSaveEditedTask(e, taskId) {
  e.preventDefault();
  const form = e.target;
  const task = store.getTaskById(taskId);
  if (!task) return;
  const child = store.getUserById(task.childId) || { grade: 7 };
  const subjects = store.getSubjectsForGrade(child.grade, child.syllabus);
  const categories = store.getCategories();

  const subject = subjects[parseInt(form.subjectIndex.value, 10)] || { name: task.subjectName, icon: task.subjectIcon };
  const cat = categories.find(c => c.id === form.taskType.value) || { id: task.taskType, label: task.taskTypeName };

  const updates = {
    date: form.taskDate.value,
    subjectName: subject.name,
    subjectIcon: subject.icon,
    taskType: cat.id,
    taskTypeName: cat.label,
    title: form.title.value.trim(),
    points: parseInt(form.points.value, 10) || 10
  };

  store.updateTask(taskId, updates);
  closeModal('edit-task-modal');
  showToast('Task updated successfully! ✅', 'success');
  renderApp();
}

// ==========================================
// OPTION 1: BOTTOM SHEET CHILD PROFILE SWITCHER
// ==========================================
function openChildSwitcherSheet() {
  const children = store.getChildren() || [];
  const currentChild = children.find(c => c.id === activeChildId) || (children.length > 0 ? children[0] : null);
  const todayStr = typeof getFormattedDate === 'function' ? getFormattedDate() : (typeof TODAY_STR !== 'undefined' ? TODAY_STR : new Date().toISOString().split('T')[0]);

  const modalHtml = `
    <div class="modal-overlay sheet-overlay" id="child-switcher-sheet-modal" onclick="closeModalOnOutsideClick(event, 'child-switcher-sheet-modal')">
      <div class="bottom-sheet-card" onclick="event.stopPropagation()">
        <div class="bottom-sheet-drag-handle"></div>
        
        <div class="bottom-sheet-header">
          <div class="bottom-sheet-header-left">
            <h3 class="bottom-sheet-title">Switch Student Profile</h3>
            <p class="bottom-sheet-subtitle">Select a child to view daily tasks and progress</p>
          </div>
          <button type="button" class="bottom-sheet-close" onclick="closeModal('child-switcher-sheet-modal')" title="Close">✕</button>
        </div>

        <div class="bottom-sheet-students-list">
          ${children.map(c => {
            const isSelected = c.id === (currentChild ? currentChild.id : '');
            let subtitleText = `⭐ ${c.totalPoints || c.weeklyPoints || 0} pts`;
            
            if (typeof getChildWeeklyTaskData === 'function') {
              const tData = getChildWeeklyTaskData(c.id);
              const submitted = tData.submittedTasks || [];
              const allT = tData.allTasks || [];
              const todayT = allT.filter(t => t.date === (typeof TODAY_STR !== 'undefined' ? TODAY_STR : (typeof getFormattedDate === 'function' ? getFormattedDate() : new Date().toISOString().split('T')[0])));
              const todayPending = todayT.filter(t => t.status !== 'completed');
              
              if (submitted.length > 0) {
                subtitleText = `🔔 ${submitted.length} task${submitted.length > 1 ? 's' : ''} needs review • ⭐ ${c.weeklyPoints || c.totalPoints || 0} pts`;
              } else if (todayPending.length > 0) {
                subtitleText = `⏳ ${todayPending.length} pending today • ⭐ ${c.weeklyPoints || c.totalPoints || 0} pts`;
              } else if (todayT.length > 0) {
                subtitleText = `✓ All ${todayT.length} tasks done today 🎉 • ⭐ ${c.weeklyPoints || c.totalPoints || 0} pts`;
              } else {
                subtitleText = `No tasks scheduled today • ⭐ ${c.weeklyPoints || c.totalPoints || 0} pts`;
              }
            }

            return `
              <div class="bottom-sheet-student-item ${isSelected ? 'active-item' : ''}" onclick="switchChildFromSheet('${c.id}')" role="button" tabindex="0">
                <div class="bottom-sheet-student-left">
                  <div class="bottom-sheet-student-avatar">${c.avatar || '🧒'}</div>
                  <div class="bottom-sheet-student-info">
                    <div class="bottom-sheet-student-name-row">
                      <span class="bottom-sheet-student-name">${escapeHtml(c.name)}</span>
                      <span class="bottom-sheet-grade-badge">${getGradeLabel(c.grade)}</span>
                      <span class="bottom-sheet-board-badge">${c.syllabus && c.syllabus.includes('CBSE') ? 'CBSE' : 'Kerala'}</span>
                    </div>
                    <div class="bottom-sheet-student-meta">${subtitleText}</div>
                  </div>
                </div>
                ${isSelected ? `
                  <span class="bottom-sheet-active-badge">✓ Active</span>
                ` : `
                  <span class="bottom-sheet-select-btn">Select</span>
                `}
              </div>
            `;
          }).join('')}
        </div>

        <div class="bottom-sheet-footer">
          <button type="button" class="btn-sheet-add-child" onclick="closeModal('child-switcher-sheet-modal'); openAddChildModal();">
            <span>➕</span> <span>Add New Child Profile</span>
          </button>
        </div>
      </div>
    </div>
  `;

  let container = document.getElementById('modal-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'modal-container';
    document.body.appendChild(container);
  }
  container.innerHTML = modalHtml;
}

function switchChildFromSheet(childId) {
  closeModal('child-switcher-sheet-modal');
  selectChild(childId);
}

// ==========================================
// ADMIN ADD & EDIT CHILD PROFILE MODALS
// ==========================================
function openAddChildModal() {
  const modalHtml = `
    <div class="modal-overlay" id="add-child-modal" onclick="closeModalOnOutsideClick(event, 'add-child-modal')">
      <div class="modal-card">
        <div class="modal-header">
          <h3 class="modal-title">➕ Add Student Profile</h3>
          <button class="modal-close" onclick="closeModal('add-child-modal')">✕</button>
        </div>

        <form onsubmit="handleSaveNewChild(event)">
          <div class="form-group">
            <label class="form-label">Full Name</label>
            <input type="text" name="name" class="form-input" placeholder="e.g. Rahul, Meera" required autofocus />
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
            <label class="form-label">Avatar</label>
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

          <div style="display: flex; gap: 10px; margin-top: 20px;">
            <button type="submit" class="btn btn-primary" style="flex: 1;">
              ✨ Add Student
            </button>
            <button type="button" class="btn btn-outline-secondary" onclick="closeModal('add-child-modal')">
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

function handleSaveNewChild(e) {
  e.preventDefault();
  const form = e.target;
  const name = form.name.value.trim();
  const grade = parseInt(form.grade.value, 10);
  const syllabus = form.syllabus ? form.syllabus.value : 'Kerala State Syllabus';
  const avatar = form.avatar.value;
  const pin = form.pin.value.trim() || '1234';
  const cur = store.getCurrentUser();
  const familyId = cur ? cur.familyId : 'fam_101';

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

  store.addUser(newChild);
  store.saveRewardGoal(newChild.id, 'Weekend Treat & Prize 🎬🍿', 100);
  activeChildId = newChild.id;

  closeModal('add-child-modal');
  showToast(`Student profile "${name}" (${syllabus.includes('CBSE') ? 'CBSE' : 'Kerala State'}) added! 🎉`, 'success');
  renderApp();
}

function openEditChildModal(childId) {
  const child = store.getUserById(childId);
  if (!child) {
    showToast('Child profile not found.', 'error');
    return;
  }

  const isCbse = child.syllabus && child.syllabus.includes('CBSE');

  const modalHtml = `
    <div class="modal-overlay" id="edit-child-modal" onclick="closeModalOnOutsideClick(event, 'edit-child-modal')">
      <div class="modal-card">
        <div class="modal-header">
          <h3 class="modal-title">✏️ Edit Profile: ${escapeHtml(child.name)}</h3>
          <button class="modal-close" onclick="closeModal('edit-child-modal')">✕</button>
        </div>

        <form onsubmit="handleSaveEditedChild(event, '${child.id}')">
          <div class="form-group">
            <label class="form-label">Full Name</label>
            <input type="text" name="name" class="form-input" value="${escapeHtml(child.name)}" required />
          </div>

          <div class="form-group">
            <label class="form-label">Class / Standard (Classes 1 to 12 / Plus Two)</label>
            <select name="grade" class="form-select" required>
              ${[1,2,3,4,5,6,7,8,9,10,11,12].map(g => `
                <option value="${g}" ${g === child.grade ? 'selected' : ''}>${getGradeLabel(g)}</option>
              `).join('')}
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Curriculum / Syllabus Board</label>
            <select name="syllabus" class="form-select" required>
              <option value="Kerala State Syllabus" ${!isCbse ? 'selected' : ''}>🌴 Kerala State Syllabus</option>
              <option value="CBSE" ${isCbse ? 'selected' : ''}>🏛️ CBSE (Central Board)</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Avatar</label>
            <select name="avatar" class="form-select">
              <option value="👦" ${child.avatar === '👦' ? 'selected' : ''}>👦 Boy</option>
              <option value="👧" ${child.avatar === '👧' ? 'selected' : ''}>👧 Girl</option>
              <option value="🧒" ${child.avatar === '🧒' ? 'selected' : ''}>🧒 Student</option>
              <option value="⭐" ${child.avatar === '⭐' ? 'selected' : ''}>⭐ Star</option>
              <option value="🚀" ${child.avatar === '🚀' ? 'selected' : ''}>🚀 Rocket</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">4-digit PIN</label>
            <input type="text" name="pin" class="form-input" value="${child.pin || '1234'}" maxlength="4" required />
          </div>

          <div style="display: flex; gap: 10px; margin-top: 20px;">
            <button type="submit" class="btn btn-primary">
              💾 Save Changes
            </button>
            <button type="button" class="btn btn-outline-danger" onclick="handleDeleteChildProfile('${child.id}', '${escapeHtml(child.name)}')">
              🗑️ Delete Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

  showModal(modalHtml);
}

function handleSaveEditedChild(e, childId) {
  e.preventDefault();
  const form = e.target;
  const updates = {
    name: form.name.value.trim(),
    grade: parseInt(form.grade.value, 10),
    syllabus: form.syllabus ? form.syllabus.value : 'Kerala State Syllabus',
    avatar: form.avatar.value,
    pin: form.pin.value.trim()
  };

  store.updateUser(childId, updates);
  closeModal('edit-child-modal');
  showToast('Profile updated successfully! ✅', 'success');
  renderApp();
}

function handleDeleteChildProfile(childId, childName) {
  showConfirmDialog({
    title: 'Delete Child Profile?',
    message: `Are you sure you want to permanently delete profile "${childName}" and all associated study tasks? This action cannot be undone.`,
    icon: '⚠️',
    confirmText: 'Delete Profile',
    isDanger: true,
    onConfirm: () => {
      store.deleteUser(childId);
      activeChildId = null;
      closeModal('edit-child-modal');
      showToast(`Profile "${childName}" was deleted.`, 'info');
      renderApp();
    }
  });
}

// ==========================================
// IN-APP SUBJECT MODALS & HANDLERS
// ==========================================
function openAddSubjectModal(grade, syllabusType = 'kerala') {
  const isCbse = syllabusType === 'cbse';
  const boardName = isCbse ? 'CBSE' : 'Kerala State';
  const modalHtml = `
    <div class="modal-overlay" id="add-subject-modal" onclick="closeModalOnOutsideClick(event, 'add-subject-modal')">
      <div class="modal-card" style="max-width: 440px;">
        <div class="modal-header">
          <h3 class="modal-title">➕ Add Subject (${boardName} Class ${grade})</h3>
          <button class="modal-close" onclick="closeModal('add-subject-modal')">✕</button>
        </div>
        <form onsubmit="handleSaveNewSubject(event, ${grade}, '${syllabusType}')">
          <div class="form-group">
            <label class="form-label">Subject Name</label>
            <input type="text" name="name" class="form-input" placeholder="e.g. Sanskrit, Coding, Environmental Studies" required autofocus>
          </div>
          <div class="form-group">
            <label class="form-label">Icon / Emoji</label>
            <input type="text" name="icon" class="form-input" value="📚" style="font-size: 18px;" required>
            <small style="color: var(--text-muted); font-size: 11px;">Pick an emoji icon like 📖, 🔬, 📐, ✍️, 🎨, 💻</small>
          </div>
          <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 18px;">
            <button type="button" class="btn" style="background: var(--slate-200); color: var(--slate-700); width: auto;" onclick="closeModal('add-subject-modal')">
              Cancel
            </button>
            <button type="submit" class="btn btn-primary" style="width: auto;">
              ➕ Add Subject
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
  showModal(modalHtml);
}

function handleSaveNewSubject(e, grade, syllabusType = 'kerala') {
  e.preventDefault();
  const form = e.target;
  const name = form.name.value.trim();
  const icon = form.icon.value.trim() || '📚';
  if (!name) return;

  store.addSubject(grade, {
    id: 'sub_' + Date.now(),
    name,
    icon,
    color: '#4f46e5'
  }, syllabusType);
  closeModal('add-subject-modal');
  showToast(`Subject "${name}" added to Class ${grade}! ✅`);
  renderApp();
}

function openEditSubjectModal(grade, subjectId, syllabusType = 'kerala') {
  const subjects = store.getSubjectsForGrade(grade, syllabusType);
  const subj = subjects.find(s => s.id === subjectId);
  if (!subj) return;

  const modalHtml = `
    <div class="modal-overlay" id="edit-subject-modal" onclick="closeModalOnOutsideClick(event, 'edit-subject-modal')">
      <div class="modal-card" style="max-width: 440px;">
        <div class="modal-header">
          <h3 class="modal-title">✏️ Edit Subject: ${escapeHtml(subj.name)}</h3>
          <button class="modal-close" onclick="closeModal('edit-subject-modal')">✕</button>
        </div>
        <form onsubmit="handleSaveEditedSubject(event, ${grade}, '${subj.id}', '${syllabusType}')">
          <div class="form-group">
            <label class="form-label">Subject Name (Class ${grade})</label>
            <input type="text" name="name" class="form-input" value="${escapeHtml(subj.name)}" required autofocus>
          </div>
          <div class="form-group">
            <label class="form-label">Icon / Emoji</label>
            <input type="text" name="icon" class="form-input" value="${escapeHtml(subj.icon || '📚')}" style="font-size: 18px;" required>
          </div>
          <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 18px;">
            <button type="button" class="btn" style="background: var(--slate-200); color: var(--slate-700); width: auto;" onclick="closeModal('edit-subject-modal')">
              Cancel
            </button>
            <button type="submit" class="btn btn-primary" style="width: auto;">
              💾 Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
  showModal(modalHtml);
}

function handleSaveEditedSubject(e, grade, subjectId, syllabusType = 'kerala') {
  e.preventDefault();
  const form = e.target;
  const name = form.name.value.trim();
  const icon = form.icon.value.trim() || '📚';
  if (!name) return;

  store.updateSubject(grade, subjectId, { name, icon }, syllabusType);
  closeModal('edit-subject-modal');
  showToast(`Subject "${name}" updated! ✅`);
  renderApp();
}

function handleDeleteSubject(grade, subjectId, syllabusType = 'kerala') {
  const subjects = store.getSubjectsForGrade(grade, syllabusType);
  const subj = subjects.find(s => s.id === subjectId);
  const name = subj ? subj.name : 'this subject';

  showConfirmDialog({
    title: 'Delete Subject?',
    message: `Are you sure you want to remove "${name}" from Class ${grade} curriculum?`,
    icon: '🗑️',
    confirmText: 'Delete Subject',
    isDanger: true,
    onConfirm: () => {
      store.deleteSubject(grade, subjectId, syllabusType);
      showToast(`Subject "${name}" deleted from Class ${grade}.`, 'info');
      renderApp();
    }
  });
}

function handleResetSubjectsForGrade(grade, syllabusType = 'kerala') {
  const isCbse = syllabusType === 'cbse';
  const boardName = isCbse ? 'CBSE' : 'Kerala State Syllabus';
  showConfirmDialog({
    title: `Reset ${boardName} Class ${grade} Subjects?`,
    message: `This will reset all subjects for Class ${grade} back to the official default ${boardName} catalog. Custom added subjects for this class will be cleared.`,
    icon: '🔄',
    confirmText: 'Reset to Defaults',
    isDanger: true,
    onConfirm: () => {
      store.resetSubjectsForGrade(grade, syllabusType);
      showToast(`Class ${grade} (${boardName}) subjects reset to defaults! 🔄`);
      renderApp();
    }
  });
}

// ==========================================
// IN-APP CATEGORY MODALS & HANDLERS
// ==========================================
function openAddCategoryModal() {
  const modalHtml = `
    <div class="modal-overlay" id="add-category-modal" onclick="closeModalOnOutsideClick(event, 'add-category-modal')">
      <div class="modal-card" style="max-width: 440px;">
        <div class="modal-header">
          <h3 class="modal-title">➕ Add Task Category</h3>
          <button class="modal-close" onclick="closeModal('add-category-modal')">✕</button>
        </div>
        <form onsubmit="handleSaveNewCategory(event)">
          <div class="form-group">
            <label class="form-label">Category Name</label>
            <input type="text" name="label" class="form-input" placeholder="e.g. Handwriting, Project, Spell Bee, Quran" required autofocus>
          </div>
          <div class="form-group">
            <label class="form-label">Default Reward Points</label>
            <input type="number" name="points" class="form-input" min="1" max="100" value="10" required>
            <small style="color: var(--text-muted); font-size: 11px;">Points awarded for completing tasks in this category</small>
          </div>
          <div class="form-group">
            <label class="form-label">Icon / Emoji</label>
            <input type="text" name="icon" class="form-input" value="🏷️" style="font-size: 18px;" required>
          </div>
          <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 18px;">
            <button type="button" class="btn" style="background: var(--slate-200); color: var(--slate-700); width: auto;" onclick="closeModal('add-category-modal')">
              Cancel
            </button>
            <button type="submit" class="btn btn-primary" style="width: auto;">
              ➕ Add Category
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
  showModal(modalHtml);
}

function handleSaveNewCategory(e) {
  e.preventDefault();
  const form = e.target;
  const label = form.label.value.trim();
  const defaultPoints = parseInt(form.points.value, 10) || 10;
  const icon = form.icon.value.trim() || '🏷️';
  if (!label) return;

  store.addCategory({
    id: 'cat_' + Date.now(),
    label,
    icon,
    defaultPoints
  });
  closeModal('add-category-modal');
  showToast(`Category "${label}" added! ✅`);
  renderApp();
}

function openEditCategoryModal(id) {
  const categories = store.getCategories();
  const cat = categories.find(c => c.id === id);
  if (!cat) return;

  const modalHtml = `
    <div class="modal-overlay" id="edit-category-modal" onclick="closeModalOnOutsideClick(event, 'edit-category-modal')">
      <div class="modal-card" style="max-width: 440px;">
        <div class="modal-header">
          <h3 class="modal-title">✏️ Edit Category: ${escapeHtml(cat.label)}</h3>
          <button class="modal-close" onclick="closeModal('edit-category-modal')">✕</button>
        </div>
        <form onsubmit="handleSaveEditedCategory(event, '${cat.id}')">
          <div class="form-group">
            <label class="form-label">Category Name</label>
            <input type="text" name="label" class="form-input" value="${escapeHtml(cat.label)}" required autofocus>
          </div>
          <div class="form-group">
            <label class="form-label">Default Reward Points</label>
            <input type="number" name="points" class="form-input" min="1" max="100" value="${cat.defaultPoints || 10}" required>
            <small style="color: var(--text-muted); font-size: 11px;">Points awarded for completing tasks in this category</small>
          </div>
          <div class="form-group">
            <label class="form-label">Icon / Emoji</label>
            <input type="text" name="icon" class="form-input" value="${escapeHtml(cat.icon || '🏷️')}" style="font-size: 18px;" required>
          </div>
          <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 18px;">
            <button type="button" class="btn" style="background: var(--slate-200); color: var(--slate-700); width: auto;" onclick="closeModal('edit-category-modal')">
              Cancel
            </button>
            <button type="submit" class="btn btn-primary" style="width: auto;">
              💾 Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
  showModal(modalHtml);
}

function handleSaveEditedCategory(e, id) {
  e.preventDefault();
  const form = e.target;
  const label = form.label.value.trim();
  const defaultPoints = parseInt(form.points.value, 10) || 10;
  const icon = form.icon.value.trim() || '🏷️';
  if (!label) return;

  store.updateCategory(id, { label, defaultPoints, icon });
  closeModal('edit-category-modal');
  showToast(`Category "${label}" updated! ✅`);
  renderApp();
}

function handleDeleteCategory(id) {
  const categories = store.getCategories();
  const cat = categories.find(c => c.id === id);
  const label = cat ? cat.label : 'this category';

  showConfirmDialog({
    title: 'Delete Category?',
    message: `Are you sure you want to delete category "${label}"?`,
    icon: '🗑️',
    confirmText: 'Delete Category',
    isDanger: true,
    onConfirm: () => {
      store.deleteCategory(id);
      showToast(`Category "${label}" deleted.`, 'info');
      renderApp();
    }
  });
}

function handleResetCategories() {
  showConfirmDialog({
    title: 'Reset Categories?',
    message: 'Reset all task categories back to the default catalog (Homework, Project, Revision, Reading, Extracurricular)?',
    icon: '🔄',
    confirmText: 'Reset to Defaults',
    isDanger: true,
    onConfirm: () => {
      store.resetCategories();
      showToast('Task categories reset to defaults.', 'info');
      renderApp();
    }
  });
}

// ==========================================
// PARENT TASK APPROVAL MODAL & STICKERS
// ==========================================
const ENCOURAGEMENT_STICKERS = [
  { icon: '⭐', label: 'Star Student!' },
  { icon: '🚀', label: 'Super Fast!' },
  { icon: '✍️', label: 'Neat Work!' },
  { icon: '💯', label: '100% Perfect!' },
  { icon: '🧠', label: 'Brilliant!' },
  { icon: '🏆', label: 'Champion!' }
];

const QUICK_REMARK_TEMPLATES = [
  'Excellent handwriting! ⭐',
  'Super fast and focused! 🚀',
  'Very neat and accurate work! ✍️',
  'Proud of your effort! Keep it up! 🌟',
  'Great job finishing on time! 👏'
];

function handleParentApproveTask(taskId) {
  openParentApproveModal(taskId);
}

function openParentApproveModal(taskId) {
  const task = store.getTaskById(taskId);
  if (!task) return;
  if (task.source === 'classroom') {
    if (typeof showToast === 'function') showToast('Classroom tasks can only be approved by the Teacher.', 'warning');
    return;
  }
  const child = store.getUserById(task.childId) || { name: 'Student' };

  const modalHtml = `
    <div class="modal-overlay" id="parent-approve-modal" onclick="closeModalOnOutsideClick(event, 'parent-approve-modal')">
      <div class="modal-card" style="max-width: 520px; width: 95%;">
        <div class="modal-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 12px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 26px;">⭐</span>
            <div>
              <h3 class="modal-title" style="margin: 0; font-size: 17px; font-weight: 800;">Approve Task &amp; Send Sticker</h3>
              <span style="font-size: 12px; color: var(--text-muted); font-weight: 600;">For ${escapeHtml(child.name)}</span>
            </div>
          </div>
          <button class="modal-close" onclick="closeModal('parent-approve-modal')">✕</button>
        </div>

        <div style="background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 12px 14px; margin: 14px 0;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
            <span style="font-size: 12px; font-weight: 700; color: var(--primary);">${escapeHtml(task.subjectName)}</span>
            <span class="task-points-pill" style="font-size: 12px; font-weight: 700;">+${task.points} Points</span>
          </div>
          <div style="font-size: 14px; font-weight: 700; color: var(--text-main);">${escapeHtml(task.title)}</div>
        </div>

        <form onsubmit="handleSaveTaskApproval(event, '${task.id}')">
          <!-- 1. Choose Digital Sticker -->
          <div class="form-group">
            <label class="form-label" style="display: flex; justify-content: space-between; align-items: center;">
              <span>1. Choose a Digital Reward Sticker 🎨</span>
              <span id="selected-sticker-badge" style="font-size: 11px; font-weight: 700; color: #047857; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 2px 8px; border-radius: 99px;">
                ⭐ Star Student!
              </span>
            </label>
            <input type="hidden" name="sticker" id="approve-sticker-icon" value="⭐" />
            <input type="hidden" name="stickerText" id="approve-sticker-text" value="Star Student!" />

            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 6px;">
              ${ENCOURAGEMENT_STICKERS.map((s, idx) => `
                <div class="sticker-select-card" 
                     id="sticker-opt-${idx}"
                     onclick="selectApprovalSticker('${s.icon}', '${escapeHtml(s.label)}', ${idx})"
                     style="cursor: pointer; border: 2px solid ${idx === 0 ? 'var(--primary)' : 'var(--border-color)'}; background: ${idx === 0 ? 'rgba(79, 70, 229, 0.08)' : 'var(--bg-surface)'}; border-radius: var(--radius-sm); padding: 8px 6px; text-align: center; transition: all 0.15s ease;">
                  <div style="font-size: 26px; line-height: 1; margin-bottom: 4px;">${s.icon}</div>
                  <div style="font-size: 11px; font-weight: 700; color: var(--text-main); line-height: 1.2;">${s.label}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- 2. Encouragement Note / Remark -->
          <div class="form-group" style="margin-top: 14px;">
            <label class="form-label">
              2. Encouragement Note for ${escapeHtml(child.name)} 💬
            </label>
            <input type="text" 
                   id="approve-remark-input" 
                   name="remark" 
                   class="form-input" 
                   value="Excellent work! Proud of you! ⭐" 
                   placeholder="e.g. Excellent handwriting!, Super fast!" 
                   maxlength="150" />
            
            <!-- Quick Suggestion Chips -->
            <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px;">
              ${QUICK_REMARK_TEMPLATES.map(tmpl => `
                <button type="button" 
                        onclick="setApprovalRemark('${escapeHtml(tmpl)}')" 
                        style="background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: 99px; padding: 3px 9px; font-size: 11px; color: var(--text-muted); cursor: pointer; transition: all 0.15s;"
                        onmouseover="this.style.borderColor='var(--primary)'; this.style.color='var(--primary)';"
                        onmouseout="this.style.borderColor='var(--border-color)'; this.style.color='var(--text-muted)';">
                  + ${tmpl}
                </button>
              `).join('')}
            </div>
          </div>

          ${task.revisionReason ? `
            <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: var(--radius-sm); padding: 8px 12px; margin-bottom: 12px; font-size: 12px; color: #92400e;">
              <strong>Previous Revision Note:</strong> "${escapeHtml(task.revisionReason)}"
            </div>
          ` : ''}

          <div style="display: flex; gap: 8px; margin-top: 20px; flex-wrap: wrap;">
            <button type="submit" class="btn btn-primary" style="flex: 1; min-width: 160px; padding: 10px 18px; font-size: 13.5px; font-weight: 700;">
              ✨ Approve &amp; Award +${task.points} Pts
            </button>
            <button type="button" class="btn" onclick="closeModal('parent-approve-modal'); openParentRejectModal('${task.id}')" style="background: #fffbeb; color: #b45309; border: 1.5px solid #fde68a; font-weight: 700; padding: 10px 14px; font-size: 13px;">
              🔄 Needs Revision
            </button>
            <button type="button" class="btn btn-outline-secondary" onclick="closeModal('parent-approve-modal')">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

  showModal(modalHtml);
}

function selectApprovalSticker(icon, label, selectedIdx) {
  const iconInput = document.getElementById('approve-sticker-icon');
  const textInput = document.getElementById('approve-sticker-text');
  const badge = document.getElementById('selected-sticker-badge');
  if (iconInput) iconInput.value = icon;
  if (textInput) textInput.value = label;
  if (badge) badge.innerText = `${icon} ${label}`;

  ENCOURAGEMENT_STICKERS.forEach((_, idx) => {
    const card = document.getElementById(`sticker-opt-${idx}`);
    if (card) {
      if (idx === selectedIdx) {
        card.style.borderColor = 'var(--primary)';
        card.style.background = 'rgba(79, 70, 229, 0.08)';
      } else {
        card.style.borderColor = 'var(--border-color)';
        card.style.background = 'var(--bg-surface)';
      }
    }
  });
}

function setApprovalRemark(text) {
  const input = document.getElementById('approve-remark-input');
  if (input) {
    input.value = text;
    input.focus();
  }
}

function handleSaveTaskApproval(e, taskId) {
  e.preventDefault();
  const form = e.target;
  const sticker = form.sticker.value;
  const stickerText = form.stickerText.value;
  const remark = form.remark.value;

  const updated = store.approveTask(taskId, { sticker, stickerText, remark });
  closeModal('parent-approve-modal');
  if (updated) {
    triggerConfetti();
    showToast(`Task approved! ⭐ ${updated.points} points & sticker awarded!`, 'success');
    renderApp();
  }
}

const REVISION_QUICK_SUGGESTIONS = [
  'Handwriting needs to be neater ✍️',
  'Incomplete homework - finish all questions 📖',
  'Re-check calculations and corrections ➗',
  'Please read the lesson once more 📚',
  'Answer the questions in full sentences 📝'
];

function openParentRejectModal(taskId) {
  const task = store.getTaskById(taskId);
  if (!task) return;
  const child = store.getUserById(task.childId) || { name: 'Student' };

  const modalHtml = `
    <div class="modal-overlay" id="parent-reject-modal" onclick="closeModalOnOutsideClick(event, 'parent-reject-modal')">
      <div class="modal-card" style="max-width: 520px; width: 95%;">
        <div class="modal-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 12px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 26px;">🔄</span>
            <div>
              <h3 class="modal-title" style="margin: 0; font-size: 17px; font-weight: 800; color: #b45309;">Request Task Revision</h3>
              <span style="font-size: 12px; color: var(--text-muted); font-weight: 600;">For ${escapeHtml(child.name)} • ${task.subjectIcon || '📚'} ${escapeHtml(task.title)}</span>
            </div>
          </div>
          <button class="modal-close" onclick="closeModal('parent-reject-modal')">✕</button>
        </div>

        <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: var(--radius-sm); padding: 10px 14px; margin: 14px 0; display: flex; align-items: center; gap: 10px;">
          <span style="font-size: 20px;">ℹ️</span>
          <span style="font-size: 12.5px; color: #92400e; font-weight: 600; line-height: 1.35;">
            This homework will be sent back to <strong>${escapeHtml(child.name)}</strong>'s pending list with your revision instructions.
          </span>
        </div>

        <form onsubmit="handleSaveTaskRevision(event, '${task.id}')">
          <div class="form-group">
            <label class="form-label" style="font-weight: 800; color: var(--text-main);">
              Reason for Revision / Note for ${escapeHtml(child.name)} *
            </label>
            <textarea id="reject-reason-input" 
                      name="reason" 
                      class="form-input" 
                      rows="3" 
                      style="width: 100%; resize: vertical; min-height: 80px; font-size: 13.5px; line-height: 1.4; box-sizing: border-box;"
                      placeholder="e.g. Please finish question 4 and 5, and write answers neatly..." 
                      required></textarea>
            
            <!-- Quick Suggestion Chips -->
            <div style="margin-top: 10px;">
              <div style="font-size: 11px; font-weight: 700; color: var(--text-muted); margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.5px;">
                💡 Quick suggestions (Click to add):
              </div>
              <div style="display: flex; flex-wrap: wrap; gap: 6px;">
                ${REVISION_QUICK_SUGGESTIONS.map(tmpl => `
                  <button type="button" 
                          onclick="setRevisionReason('${escapeHtml(tmpl)}')" 
                          style="background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: 99px; padding: 4px 10px; font-size: 11.5px; color: var(--text-main); font-weight: 600; cursor: pointer; transition: all 0.15s;"
                          onmouseover="this.style.borderColor='#f59e0b'; this.style.color='#b45309'; this.style.background='#fffbeb';"
                          onmouseout="this.style.borderColor='var(--border-color)'; this.style.color='var(--text-main)'; this.style.background='var(--bg-surface-alt)';">
                    + ${tmpl}
                  </button>
                `).join('')}
              </div>
            </div>
          </div>

          <div style="display: flex; gap: 10px; margin-top: 20px;">
            <button type="submit" class="btn" style="flex: 1; padding: 11px 18px; font-size: 13.5px; font-weight: 800; background: #f59e0b; color: #ffffff; border: none; box-shadow: 0 2px 4px rgba(245, 158, 11, 0.3); border-radius: var(--radius-sm);">
              🔄 Send Back for Revision
            </button>
            <button type="button" class="btn btn-outline-secondary" onclick="closeModal('parent-reject-modal')">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

  showModal(modalHtml);
  setTimeout(() => {
    const el = document.getElementById('reject-reason-input');
    if (el) el.focus();
  }, 100);
}

function setRevisionReason(text) {
  const input = document.getElementById('reject-reason-input');
  if (input) {
    if (input.value.trim()) {
      input.value = input.value.trim() + ', ' + text;
    } else {
      input.value = text;
    }
    input.focus();
  }
}

function handleSaveTaskRevision(e, taskId) {
  e.preventDefault();
  const form = e.target;
  const reason = form.reason.value.trim();
  if (!reason) {
    showToast('Please enter a revision reason.', 'warning');
    return;
  }

  const updated = store.rejectTask(taskId, reason);
  closeModal('parent-reject-modal');
  if (updated) {
    showToast('Task sent back to student for revision with your instructions! 🔄', 'info');
    renderApp();
  }
}

function handleParentRejectTask(taskId) {
  openParentRejectModal(taskId);
}
