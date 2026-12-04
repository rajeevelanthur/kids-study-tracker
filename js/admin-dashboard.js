/**
 * Kids Study Tracker - Super Admin Console Shell
 * - Top Header, 4-Tab Navigation & Exit Handler
 */

var superAdminActiveTab = 'families'; // 'families' | 'classrooms' | 'support' | 'admins'

function switchSuperAdminTab(tab) {
  superAdminActiveTab = tab;
  if (typeof store !== 'undefined' && typeof store.syncCloudForCurrentContext === 'function') {
    store.syncCloudForCurrentContext();
  }
  renderApp();
}

function paginateSaList(items, page = 1, pageSize = 10) {
  const list = Array.isArray(items) ? items : [];
  const size = Math.max(1, Number(pageSize) || 10);
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / size));
  const safePage = Math.min(Math.max(1, Number(page) || 1), totalPages);
  const start = (safePage - 1) * size;
  return {
    items: list.slice(start, start + size),
    total,
    page: safePage,
    totalPages,
    startIdx: total === 0 ? 0 : start + 1,
    endIdx: Math.min(total, start + size)
  };
}

function renderSaPaginationControls({ total, page, totalPages, pageSize, onPageFn, onSizeFn, label = 'items' }) {
  if (total <= 10 && totalPages <= 1) return '';
  const startIdx = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endIdx = Math.min(total, page * pageSize);

  return uiTag('div', { class: 'sa-pagination-bar', style: 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-top:12px;padding-top:10px;border-top:1px solid var(--border-color);' }, [
    uiTag('span', { style: 'font-size:12px;color:var(--text-muted);font-weight:600;' },
      `Showing ${startIdx}–${endIdx} of ${total} ${escapeHtml(label)}`
    ),
    uiTag('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;' }, [
      onSizeFn ? uiTag('select', {
        class: 'sa-page-select',
        onchange: `${onSizeFn}(this.value)`,
        title: 'Items per page'
      }, [10, 20, 50].map(sz =>
        uiTag('option', { value: sz, selected: Number(pageSize) === sz }, `${sz} / page`)
      )) : '',
      uiTag('button', {
        type: 'button',
        class: `btn btn-outline-secondary sa-page-btn ${page <= 1 ? 'is-disabled' : ''}`,
        disabled: page <= 1,
        onclick: `${onPageFn}(${page - 1})`
      }, '‹ Prev'),
      uiTag('span', { class: 'sa-page-label' }, `Page ${page} / ${totalPages}`),
      uiTag('button', {
        type: 'button',
        class: `btn btn-outline-secondary sa-page-btn ${page >= totalPages ? 'is-disabled' : ''}`,
        disabled: page >= totalPages,
        onclick: `${onPageFn}(${page + 1})`
      }, 'Next ›')
    ])
  ]);
}


function renderSuperAdminTabBtn(tabId, icon, label, countText, isAlert = false) {
  const isActive = superAdminActiveTab === tabId;
  const countClass = isAlert
    ? 'sa-tab-count sa-tab-count-alert'
    : (isActive ? 'sa-tab-count sa-tab-count-active' : 'sa-tab-count');

  return uiTag('button', {
    type: 'button',
    class: `sa-sidebar-nav-btn ${isActive ? 'active' : ''}`,
    onclick: `if(typeof toggleMobileSidebar==='function')toggleMobileSidebar(false); switchSuperAdminTab('${tabId}')`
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
        : superAdminActiveTab === 'settings'
          ? renderSuperAdminSettingsTab()
          : renderSuperAdminAdminsTab();

  const tabTitleMap = {
    families: '🏡 Families & Workspaces',
    classrooms: '🏫 Teachers & Classrooms',
    support: '🎧 Support Desk & Inquiries',
    settings: '⚙️ Platform Settings & Quotas',
    admins: '👥 Admins & Team'
  };
  const pageTitle = tabTitleMap[superAdminActiveTab] || '🛡️ Super Admin Console';

  container.innerHTML = uiTag('div', { class: 'dashboard-layout sa-dashboard-layout' }, [
    uiTag('div', { class: 'sidebar-backdrop', id: 'sidebar-backdrop', onclick: 'toggleMobileSidebar(false)' }),
    uiTag('aside', { class: 'sidebar sa-sidebar', id: 'sidebar' }, [
      uiTag('div', { class: 'sidebar-header' }, [
        uiTag('span', { class: 'sidebar-logo-icon' }, '🛡️'),
        uiTag('div', {}, [
          uiTag('div', { class: 'sidebar-brand-name' }, 'Super Admin'),
          uiTag('div', { class: 'sidebar-brand-sub' }, 'Platform Control')
        ])
      ]),
      uiTag('nav', { class: 'sidebar-nav sa-sidebar-nav' }, [
        renderSuperAdminTabBtn('families', '🏡', 'Families & Workspaces', families.length),
        renderSuperAdminTabBtn('classrooms', '🏫', 'Teachers & Classrooms', `${teacherWorkspaces.length} / ${allClassrooms.length}`),
        renderSuperAdminTabBtn('support', '🎧', 'Support Desk & Inquiries', openTickets.length > 0 ? `${openTickets.length} New` : supportTickets.length, openTickets.length > 0),
        renderSuperAdminTabBtn('settings', '⚙️', 'Settings', 'Quotas'),
        renderSuperAdminTabBtn('admins', '👥', 'Admins & Team', cachedPlatformAdmins.length > 0 ? cachedPlatformAdmins.length : 'Manage')
      ]),
      uiTag('div', { class: 'sidebar-footer' }, [
        uiTag('div', { class: 'sidebar-user-info' }, [
          uiTag('span', { class: 'sidebar-avatar' }, '🛡️'),
          uiTag('div', {}, [
            uiTag('div', { class: 'sidebar-user-name', style: 'font-size:12px;word-break:break-all;' }, escapeHtml(adminProfile.email)),
            uiTag('div', { class: 'sidebar-user-role' }, escapeHtml(adminProfile.role))
          ])
        ]),
        uiTag('div', { class: 'sidebar-footer-actions' }, [
          uiTag('button', { type: 'button', class: 'btn-theme-pill', onclick: 'openThemeModal()', title: 'Switch Color Theme' }, '🎨 Theme'),
          uiTag('button', { type: 'button', class: 'btn-logout', onclick: 'handleExitSuperAdmin()' }, '🚪 Exit')
        ])
      ])
    ]),
    uiTag('div', { class: 'main-wrapper' }, [
      uiTag('header', { class: 'top-header' }, [
        uiTag('div', { class: 'header-left' }, [
          uiTag('button', { type: 'button', class: 'mobile-menu-btn', onclick: 'toggleMobileSidebar(true)', 'aria-label': 'Open Menu' }, '☰'),
          uiTag('div', {}, [
            uiTag('h2', { style: 'margin:0;font-size:17px;font-weight:800;color:var(--text-main);' }, pageTitle),
            uiTag('div', { style: 'font-size:11.5px;color:var(--text-muted);' }, 'Platform Super Admin Console')
          ])
        ]),
        uiTag('div', { class: 'header-right' }, [
          uiTag('button', { type: 'button', class: 'btn btn-outline-danger sa-btn-sm', onclick: 'handleExitSuperAdmin()' }, '🚪 Exit Admin')
        ])
      ]),
      uiTag('main', { class: 'dashboard-content sa-main-content' }, [
        uiTag('div', { class: 'sa-container' }, activeTabContent)
      ])
    ])
  ]);
}

function handleExitSuperAdmin() {
  store.setSuperAdminSession(false);
  showToast('Exited Super Admin Console 👋', 'info');
  renderApp();
}

// ==========================================
// SUPER ADMIN MODALS & ACTIONS
