/**
 * Kids Study Tracker - Super Admin Families & Workspaces Tab
 */

var superAdminSearchQuery = '';
var superAdminFamilyPage = 1;
var superAdminFamilyPageSize = 10;
var superAdminExpandedFamilyIds = new Set();

function toggleSuperAdminFamilyExpand(familyId) {
  if (superAdminExpandedFamilyIds.has(familyId)) {
    superAdminExpandedFamilyIds.delete(familyId);
  } else {
    superAdminExpandedFamilyIds.add(familyId);
  }
  updateSuperAdminFamiliesList();
}

function setSuperAdminFamilyPage(page) {
  superAdminFamilyPage = Math.max(1, Number(page) || 1);
  updateSuperAdminFamiliesList();
}

function setSuperAdminFamilyPageSize(size) {
  superAdminFamilyPageSize = Number(size) || 10;
  superAdminFamilyPage = 1;
  updateSuperAdminFamiliesList();
}

function renderFamilyStatCard(icon, count, label) {
  return uiTag('div', { class: 'card sa-stat-row-card' }, [
    uiTag('div', { class: 'sa-stat-icon' }, icon),
    uiTag('div', {}, [
      uiTag('div', { class: 'sa-stat-num' }, String(count)),
      uiTag('div', { class: 'sa-stat-caption' }, escapeHtml(label))
    ])
  ]);
}

function renderSuperAdminFamiliesTab({ families, parents, children, tasks, filteredFamilies }) {
  return [
    uiTag('div', { class: 'sa-stat-grid' }, [
      renderFamilyStatCard('🏡', families.length, 'Registered Families'),
      renderFamilyStatCard('👨‍👩‍👧‍👦', parents.length, 'Parent Admins'),
      renderFamilyStatCard('🧒', children.length, 'Active Students'),
      renderFamilyStatCard('📋', tasks.length, 'Total Tasks Logged')
    ]),
    uiTag('div', { class: 'sa-toolbar-row' }, [
      uiTag('form', { onsubmit: 'handleSuperAdminSearchSubmit(event)', class: 'sa-search-form' }, [
        uiTag('span', { class: 'sa-search-emoji' }, '🔍'),
        uiTag('input', {
          type: 'text',
          id: 'sa-search-input',
          class: 'form-input sa-search-field',
          placeholder: 'Search families by Name, Family Code, or Parent Email (e.g. KIDS101, Rajeev)...',
          value: escapeHtml(superAdminSearchQuery),
          oninput: 'handleSuperAdminLiveSearch(this.value)'
        }),
        uiTag('button', {
          type: 'button',
          id: 'sa-search-clear-btn',
          class: `btn btn-outline-secondary sa-btn-xs ${superAdminSearchQuery ? '' : 'sa-hidden'}`,
          onclick: 'handleSuperAdminClearSearch()'
        }, '✕ Clear'),
        uiTag('button', { type: 'submit', class: 'btn btn-primary sa-btn-search' }, 'Search')
      ]),
      uiTag('button', {
        type: 'button',
        class: 'btn btn-primary sa-btn-add-family',
        onclick: 'openSuperAdminAddFamilyModal()'
      }, '➕ Add New Family')
    ]),
    uiTag('div', { id: 'super-admin-families-list' }, renderSuperAdminFamiliesListHtml(filteredFamilies))
  ].join('');
}

function renderSuperAdminFamiliesListHtml(familiesList) {
  if (familiesList.length === 0) {
    return uiTag('div', { class: 'card sa-empty-card' }, [
      uiTag('div', { class: 'sa-empty-icon' }, '🔍'),
      uiTag('h3', { class: 'sa-empty-title' }, 'No Families Found'),
      uiTag('p', { class: 'sa-empty-desc sa-mb-16' },
        superAdminSearchQuery
          ? `No matches found for "<strong>${escapeHtml(superAdminSearchQuery)}</strong>".`
          : 'No families registered in the system yet.'
      ),
      superAdminSearchQuery
        ? uiTag('button', { type: 'button', class: 'btn btn-outline-primary', onclick: 'handleSuperAdminClearSearch()' }, 'Show All Families')
        : uiTag('button', { type: 'button', class: 'btn btn-primary', onclick: 'openSuperAdminAddFamilyModal()' }, '➕ Add New Family')
    ]);
  }

  const total = familiesList.length;
  const pageSize = superAdminFamilyPageSize || 10;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (superAdminFamilyPage > totalPages) superAdminFamilyPage = totalPages;
  const startIdx = (superAdminFamilyPage - 1) * pageSize;
  const endIdx = Math.min(startIdx + pageSize, total);
  const pageItems = familiesList.slice(startIdx, endIdx);

  const tasksByFamily = new Map();
  store.getTasks().forEach(t => {
    if (!t.familyId) return;
    if (!tasksByFamily.has(t.familyId)) tasksByFamily.set(t.familyId, []);
    tasksByFamily.get(t.familyId).push(t);
  });

  const cardsHtml = pageItems.map(f => renderSuperAdminFamilyCard(f, tasksByFamily.get(f.id) || [])).join('');
  const pageOptions = [10, 25, 50].map(sz =>
    uiTag('option', { value: sz, ...(pageSize === sz ? { selected: true } : {}) }, `${sz} / page`)
  ).join('');

  const paginationBar = uiTag('div', { class: 'sa-pagination-bar' }, [
    uiTag('div', { class: 'sa-pagination-info' }, `Showing <strong>${startIdx + 1}–${endIdx}</strong> of <strong>${total}</strong> Families`),
    uiTag('div', { class: 'sa-row-tight' }, [
      uiTag('select', { onchange: 'setSuperAdminFamilyPageSize(this.value)', class: 'sa-page-select' }, pageOptions),
      uiTag('button', {
        type: 'button',
        class: `btn btn-outline-secondary sa-page-btn${superAdminFamilyPage <= 1 ? ' is-disabled' : ''}`,
        onclick: `setSuperAdminFamilyPage(${superAdminFamilyPage - 1})`,
        ...(superAdminFamilyPage <= 1 ? { disabled: true } : {})
      }, '◀ Prev'),
      uiTag('span', { class: 'sa-page-label' }, `Page ${superAdminFamilyPage} / ${totalPages}`),
      uiTag('button', {
        type: 'button',
        class: `btn btn-outline-secondary sa-page-btn${superAdminFamilyPage >= totalPages ? ' is-disabled' : ''}`,
        onclick: `setSuperAdminFamilyPage(${superAdminFamilyPage + 1})`,
        ...(superAdminFamilyPage >= totalPages ? { disabled: true } : {})
      }, 'Next ▶')
    ])
  ]);

  return cardsHtml + paginationBar;
}

function renderSuperAdminFamilyCard(family, prefetchedFamilyTasks = null) {
  const familyUsers = store.getUsersForFamily(family.id);
  const parent = familyUsers.find(u => u.role === 'parent');
  const children = familyUsers.filter(u => u.role === 'child');
  const familyTasks = Array.isArray(prefetchedFamilyTasks)
    ? prefetchedFamilyTasks
    : store.getTasks().filter(t => t.familyId === family.id);
  const isExpanded = superAdminExpandedFamilyIds.has(family.id);

  const expandedHtml = !isExpanded ? '' : [
    uiTag('div', { class: 'sa-parent-row' }, [
      uiTag('div', { class: 'sa-row' }, [
        uiTag('span', { class: 'sa-avatar-md' }, parent ? (parent.avatar || '👨‍👩‍👧‍👦') : '👤'),
        uiTag('div', {}, [
          uiTag('div', { class: 'sa-parent-title' }, `Parent Admin: <strong>${parent ? escapeHtml(parent.name) : 'No Parent Assigned'}</strong>`),
          uiTag('div', { class: 'sa-parent-meta' }, [
            uiTag('span', {}, `4-digit PIN: ${uiTag('strong', { class: 'sa-pin-code' }, escapeHtml(parent ? (parent.pin || '1234') : 'N/A'))}`),
            uiTag('span', {}, '•'),
            uiTag('span', {}, `✉️ <strong>${escapeHtml(family.parentEmail || (parent ? parent.email : '') || 'No Email')}</strong>`)
          ])
        ])
      ]),
      parent ? uiTag('button', {
        type: 'button',
        class: 'btn btn-outline-secondary sa-btn-2xs',
        onclick: `openSuperAdminEditUserModal('${parent.id}')`
      }, '✏️ Edit Parent PIN') : ''
    ]),
    uiTag('div', {}, [
      uiTag('div', { class: 'sa-section-kicker' }, `Students in this Family (${children.length})`),
      children.length === 0
        ? uiTag('div', { class: 'sa-empty-dashed' }, 'No student profiles enrolled yet in this family.')
        : uiTag('div', { class: 'sa-family-students-grid' }, children.map(c =>
            uiTag('div', { class: 'sa-family-student-card' }, [
              uiTag('div', { class: 'sa-row' }, [
                uiTag('span', { class: 'sa-avatar-lg' }, c.avatar || '🧒'),
                uiTag('div', {}, [
                  uiTag('div', { class: 'sa-student-name' }, [
                    escapeHtml(c.name),
                    uiTag('span', { class: 'sa-grade-pill' }, `${getGradeLabel(c.grade)} • ${c.syllabus && c.syllabus.includes('CBSE') ? '🏛️ CBSE' : '🌴 Kerala'}`)
                  ]),
                  uiTag('div', { class: 'sa-student-meta' },
                    `PIN: ${uiTag('strong', { class: 'sa-pin-mono' }, escapeHtml(c.pin || '1234'))} • ⭐ ${c.weeklyPoints || 0} pts • 🏆 ${c.totalPoints || 0} total`
                  )
                ])
              ]),
              uiTag('div', { class: 'sa-col-actions' }, [
                uiTag('button', {
                  type: 'button',
                  class: 'btn btn-outline-primary sa-btn-3xs',
                  onclick: `openSuperAdminEditUserModal('${c.id}')`,
                  title: 'Edit name, grade, PIN, points'
                }, '✏️ Edit'),
                uiTag('button', {
                  type: 'button',
                  class: 'btn btn-outline-danger sa-btn-3xs',
                  onclick: `handleSuperAdminDeleteUser('${c.id}', '${escapeHtml(c.name)}')`,
                  title: 'Delete student'
                }, '🗑️ Delete')
              ])
            ])
          ))
    ])
  ].join('');

  return uiTag('div', { class: 'card sa-family-item' }, [
    uiTag('div', { class: `sa-family-item-head${isExpanded ? ' is-expanded' : ''}` }, [
      uiTag('div', { class: 'sa-family-item-brand' }, [
        uiTag('span', { class: 'sa-family-icon' }, '🏡'),
        uiTag('div', { class: 'sa-minw-0' }, [
          uiTag('div', { class: 'sa-row-tight' }, [
            uiTag('h3', { class: 'sa-family-title' }, escapeHtml(family.name)),
            uiTag('span', { class: 'family-code-badge sa-text-xs-code' }, escapeHtml(family.code))
          ]),
          uiTag('div', { class: 'sa-family-stats' },
            `👤 Parent: <strong>${parent ? escapeHtml(parent.name) : 'None'}</strong> • 🎓 <strong>${children.length}</strong> Student${children.length === 1 ? '' : 's'} • 📋 <strong>${familyTasks.length}</strong> Task${familyTasks.length === 1 ? '' : 's'}`
          )
        ])
      ]),
      uiTag('div', { class: 'sa-row-xs' }, [
        uiTag('button', {
          type: 'button',
          class: `btn sa-btn-member-toggle ${isExpanded ? 'btn-primary' : 'btn-outline-primary'}`,
          onclick: `toggleSuperAdminFamilyExpand('${family.id}')`
        }, `👥 Members (${children.length}) ${isExpanded ? '▴' : '▾'}`),
        uiTag('button', {
          type: 'button',
          class: 'btn btn-outline-primary sa-btn-xs',
          onclick: `openSuperAdminEditFamilyModal('${family.id}')`,
          title: 'Edit family name or change code'
        }, '✏️ Edit'),
        uiTag('button', {
          type: 'button',
          class: 'btn btn-outline-primary sa-btn-xs',
          onclick: `openSuperAdminAddChildModal('${family.id}')`,
          title: 'Add student directly to this family'
        }, '➕ Student'),
        uiTag('button', {
          type: 'button',
          class: 'btn btn-outline-danger sa-btn-xs',
          onclick: `handleSuperAdminDeleteFamily('${family.id}', '${escapeHtml(family.name)}')`,
          title: 'Delete family and its data'
        }, '🗑️ Delete Family')
      ])
    ]),
    expandedHtml
  ]);
}

function updateSuperAdminFamiliesList() {
  const container = document.getElementById('super-admin-families-list');
  if (!container) return;
  const families = store.getFamilies().filter(f => f.type !== 'teacher');
  const cleanQ = superAdminSearchQuery.trim().toLowerCase();
  const normQ = cleanQ.replace(/[-\s_]/g, '');
  const filtered = families.filter(f => {
    if (!cleanQ) return true;
    const matchName = (f.name || '').toLowerCase().includes(cleanQ);
    const codeNorm = (f.code || '').replace(/[-\s_]/g, '').toLowerCase();
    const matchCode = (f.code || '').toLowerCase().includes(cleanQ) || (normQ && codeNorm.includes(normQ));
    const matchEmail = (f.parentEmail || '').toLowerCase().includes(cleanQ);
    return matchName || matchCode || matchEmail;
  });
  container.innerHTML = renderSuperAdminFamiliesListHtml(filtered);

  // Toggle clear button
  const clearBtn = document.getElementById('sa-search-clear-btn');
  if (clearBtn) {
    clearBtn.classList.toggle('sa-hidden', !cleanQ);
  }
}

function handleSuperAdminLiveSearch(query) {
  superAdminSearchQuery = query;
  superAdminFamilyPage = 1;
  updateSuperAdminFamiliesList();
}

function handleSuperAdminSearchSubmit(e) {
  if (e) e.preventDefault();
  const input = document.getElementById('sa-search-input');
  if (input) {
    superAdminSearchQuery = input.value;
  }
  updateSuperAdminFamiliesList();
}

function handleSuperAdminClearSearch() {
  superAdminSearchQuery = '';
  const input = document.getElementById('sa-search-input');
  if (input) {
    input.value = '';
    input.focus();
  }
  updateSuperAdminFamiliesList();
}

function handleSuperAdminSearch(query) {
  superAdminSearchQuery = query;
  updateSuperAdminFamiliesList();
}
