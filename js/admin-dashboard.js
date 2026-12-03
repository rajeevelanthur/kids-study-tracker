/**
 * Kids Study Tracker - Super Admin Console Shell
 * - Top Header, 4-Tab Navigation & Exit Handler
 */

var superAdminActiveTab = 'families'; // 'families' | 'classrooms' | 'support' | 'admins'

function switchSuperAdminTab(tab) {
  superAdminActiveTab = tab;
  renderApp();
}


function renderSuperAdminTabBtn(tabId, icon, label, countText, isAlert = false) {
  const isActive = superAdminActiveTab === tabId;
  const countClass = isAlert
    ? 'sa-tab-count sa-tab-count-alert'
    : (isActive ? 'sa-tab-count sa-tab-count-active' : 'sa-tab-count');

  return uiTag('button', {
    type: 'button',
    class: `btn sa-tab-pill ${isActive ? 'btn-primary' : 'btn-outline-secondary'}`,
    onclick: `switchSuperAdminTab('${tabId}')`
  }, [
    uiTag('span', { class: 'sa-tab-label' }, [
      uiTag('span', { class: 'sa-tab-icon' }, icon),
      uiTag('span', { class: 'sa-tab-text' }, escapeHtml(label))
    ]),
    uiTag('span', { class: countClass }, escapeHtml(String(countText)))
  ]);
}

function renderSuperAdminView(container) {
  const allWorkspaces = store.getFamilies();
  const families = allWorkspaces.filter(f => f.type !== 'teacher');
  const teacherWorkspaces = allWorkspaces.filter(f => f.type === 'teacher');
  const allClassrooms = typeof store.getClassrooms === 'function' ? store.getClassrooms().filter(c => c.status !== 'deleted') : [];
  const users = store.getUsers();
  const tasks = store.getTasks();
  const supportTickets = store.getSupportTickets ? store.getSupportTickets() : [];
  const openTickets = supportTickets.filter(t => t.status !== 'resolved');
  const adminProfile = store.getSuperAdminProfile ? store.getSuperAdminProfile() : { email: 'kidsstudytracker@gmail.com', role: 'Super Admin' };

  const parents = users.filter(u => u.role === 'parent');
  const children = users.filter(u => u.role === 'child');

  // Trigger async admin fetch if tab is admins
  if (superAdminActiveTab === 'admins' && cachedPlatformAdmins.length === 0) {
    store.getPlatformAdmins().then(admins => {
      cachedPlatformAdmins = admins;
      const adminListElem = document.getElementById('platform-admins-list-container');
      if (adminListElem) {
        adminListElem.innerHTML = renderPlatformAdminsList(cachedPlatformAdmins);
      }
    });
  }

  // Filtered families based on search query
  const cleanQ = superAdminSearchQuery.trim().toLowerCase();
  const normQ = cleanQ.replace(/[-\s_]/g, '');
  const filteredFamilies = families.filter(f => {
    if (!cleanQ) return true;
    const matchName = (f.name || '').toLowerCase().includes(cleanQ);
    const codeNorm = (f.code || '').replace(/[-\s_]/g, '').toLowerCase();
    const matchCode = (f.code || '').toLowerCase().includes(cleanQ) || (normQ && codeNorm.includes(normQ));
    const matchEmail = (f.parentEmail || '').toLowerCase().includes(cleanQ);
    return matchName || matchCode || matchEmail;
  });

  const activeTabContent = superAdminActiveTab === 'families'
    ? renderSuperAdminFamiliesTab({ families, parents, children, tasks, filteredFamilies })
    : superAdminActiveTab === 'classrooms'
      ? renderSuperAdminClassroomsTab()
      : superAdminActiveTab === 'support'
        ? renderSuperAdminSupportDeskTab(supportTickets, openTickets)
        : renderSuperAdminAdminsTab();

  container.innerHTML = uiTag('div', { class: 'sa-page' },
    uiTag('div', { class: 'sa-container' }, [
      uiTag('header', { class: 'sa-header' }, [
        uiTag('div', { class: 'sa-header-brand' }, [
          uiTag('div', { class: 'sa-header-icon' }, '🛡️'),
          uiTag('div', {}, [
            uiTag('h1', { class: 'sa-header-title' }, 'Platform Super Admin Console'),
            uiTag('div', { class: 'sa-header-meta' }, [
              uiTag('span', { class: 'sa-header-sub' }, 'Master Multi-Family Control & Team Portal'),
              uiTag('span', { class: 'sa-user-pill' }, `👤 ${escapeHtml(adminProfile.email)} (${escapeHtml(adminProfile.role)})`)
            ])
          ])
        ]),
        uiTag('div', { class: 'sa-header-actions' },
          uiTag('button', {
            type: 'button',
            class: 'btn btn-outline-danger sa-btn-sm',
            onclick: 'handleExitSuperAdmin()'
          }, '🚪 Exit Admin')
        )
      ]),
      uiTag('div', { class: 'sa-tab-bar' }, [
        renderSuperAdminTabBtn('families', '🏡', 'Families & Workspaces', families.length),
        renderSuperAdminTabBtn('classrooms', '🏫', 'Teachers & Classrooms', `${teacherWorkspaces.length} / ${allClassrooms.length}`),
        renderSuperAdminTabBtn('support', '🎧', 'Support Desk & Inquiries', openTickets.length > 0 ? `${openTickets.length} New` : supportTickets.length, openTickets.length > 0),
        renderSuperAdminTabBtn('admins', '👥', 'Admins & Team', cachedPlatformAdmins.length > 0 ? cachedPlatformAdmins.length : 'Manage')
      ]),
      activeTabContent
    ])
  );
}

function handleExitSuperAdmin() {
  store.setSuperAdminSession(false);
  showToast('Exited Super Admin Console 👋', 'info');
  renderApp();
}

// ==========================================
// SUPER ADMIN MODALS & ACTIONS
