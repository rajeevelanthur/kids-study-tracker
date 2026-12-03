/**
 * Kids Study Tracker - Super Admin Management Console
 * - Full visibility of all registered families and their students
 * - Edit / Modify / Delete family and student records
 * - Provision new families directly
 * - Password-protected master console
 */

var superAdminSearchQuery = '';
var superAdminActiveTab = 'families'; // 'families' | 'classrooms' | 'support' | 'admins'
var superAdminTicketFilter = 'all'; // 'all' | 'open' | 'resolved'
var cachedPlatformAdmins = [];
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

function switchSuperAdminTab(tab) {
  superAdminActiveTab = tab;
  renderApp();
}

function setSuperAdminTicketFilter(filter) {
  superAdminTicketFilter = filter;
  renderApp();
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

  container.innerHTML = `
    <div style="min-height: 100vh; background: var(--bg-app); padding: 24px 16px;">
      <div style="max-width: 1100px; margin: 0 auto;">

        <!-- Super Admin Navigation Header -->
        <header style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 16px 20px; margin-bottom: 20px; box-shadow: var(--shadow-sm); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px;">
          <div style="display: flex; align-items: center; gap: 12px;">
            <div style="width: 44px; height: 44px; border-radius: 10px; background: linear-gradient(135deg, #1e1b4b, #4338ca); color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 24px;">
              🛡️
            </div>
            <div>
              <h1 style="font-size: 20px; font-weight: 800; color: var(--text-main); margin: 0; line-height: 1.2;">
                Platform Super Admin Console
              </h1>
              <div style="display: flex; align-items: center; gap: 8px; margin-top: 3px;">
                <span style="font-size: 12px; color: var(--text-muted); font-weight: 600;">
                  Master Multi-Family Control &amp; Team Portal
                </span>
                <span style="font-size: 11px; padding: 2px 8px; border-radius: 6px; background: #e0e7ff; color: #3730a3; font-weight: 700;">
                  👤 ${escapeHtml(adminProfile.email)} (${escapeHtml(adminProfile.role)})
                </span>
              </div>
            </div>
          </div>

          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            <button class="btn btn-outline-danger" onclick="handleExitSuperAdmin()" style="font-size: 13px; padding: 7px 14px;">
              🚪 Exit Admin
            </button>
          </div>
        </header>

        <!-- Main Tab Switcher Bar -->
        <div style="display: flex; gap: 10px; margin-bottom: 22px; border-bottom: 2px solid var(--border-color); padding-bottom: 12px; flex-wrap: wrap;">
          <button 
            type="button" 
            class="btn ${superAdminActiveTab === 'families' ? 'btn-primary' : 'btn-outline-secondary'}" 
            style="font-size: 14px; font-weight: 700; padding: 10px 20px; display: flex; align-items: center; gap: 8px;"
            onclick="switchSuperAdminTab('families')"
          >
            <span>🏡</span>
            <span>Families &amp; Workspaces</span>
            <span style="font-size: 11px; padding: 2px 8px; border-radius: 99px; font-weight: 800; ${superAdminActiveTab === 'families' ? 'background: rgba(255,255,255,0.25); color: #fff;' : 'background: var(--bg-surface-alt); color: var(--text-muted);'}">
              ${families.length}
            </span>
          </button>

          <button 
            type="button" 
            class="btn ${superAdminActiveTab === 'classrooms' ? 'btn-primary' : 'btn-outline-secondary'}" 
            style="font-size: 14px; font-weight: 700; padding: 10px 20px; display: flex; align-items: center; gap: 8px;"
            onclick="switchSuperAdminTab('classrooms')"
          >
            <span>🏫</span>
            <span>Teachers &amp; Classrooms</span>
            <span style="font-size: 11px; padding: 2px 8px; border-radius: 99px; font-weight: 800; ${superAdminActiveTab === 'classrooms' ? 'background: rgba(255,255,255,0.25); color: #fff;' : 'background: var(--bg-surface-alt); color: var(--text-muted);'}">
              ${teacherWorkspaces.length} / ${allClassrooms.length}
            </span>
          </button>

          <button 
            type="button" 
            class="btn ${superAdminActiveTab === 'support' ? 'btn-primary' : 'btn-outline-secondary'}" 
            style="font-size: 14px; font-weight: 700; padding: 10px 20px; display: flex; align-items: center; gap: 8px;"
            onclick="switchSuperAdminTab('support')"
          >
            <span>🎧</span>
            <span>Support Desk &amp; Inquiries</span>
            <span style="font-size: 11px; padding: 2px 8px; border-radius: 99px; font-weight: 800; ${openTickets.length > 0 ? 'background: #dc2626; color: #fff;' : (superAdminActiveTab === 'support' ? 'background: rgba(255,255,255,0.25); color: #fff;' : 'background: var(--bg-surface-alt); color: var(--text-muted);')}">
              ${openTickets.length > 0 ? `${openTickets.length} New` : supportTickets.length}
            </span>
          </button>

          <button 
            type="button" 
            class="btn ${superAdminActiveTab === 'admins' ? 'btn-primary' : 'btn-outline-secondary'}" 
            style="font-size: 14px; font-weight: 700; padding: 10px 20px; display: flex; align-items: center; gap: 8px;"
            onclick="switchSuperAdminTab('admins')"
          >
            <span>👥</span>
            <span>Admins &amp; Team</span>
            <span style="font-size: 11px; padding: 2px 8px; border-radius: 99px; font-weight: 800; ${superAdminActiveTab === 'admins' ? 'background: rgba(255,255,255,0.25); color: #fff;' : 'background: var(--bg-surface-alt); color: var(--text-muted);'}">
              ${cachedPlatformAdmins.length > 0 ? cachedPlatformAdmins.length : 'Manage'}
            </span>
          </button>
        </div>

        <!-- Render Current Tab -->
        ${superAdminActiveTab === 'families'
          ? renderSuperAdminFamiliesTab({ families, parents, children, tasks, filteredFamilies })
          : superAdminActiveTab === 'classrooms'
            ? renderSuperAdminClassroomsTab()
            : superAdminActiveTab === 'support'
              ? renderSuperAdminSupportDeskTab(supportTickets, openTickets)
              : renderSuperAdminAdminsTab()
        }

      </div>
    </div>
  `;
}

function renderSuperAdminFamiliesTab({ families, parents, children, tasks, filteredFamilies }) {
  return `
    <!-- Metric Stat Cards -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 24px;">
      <div class="card" style="margin-bottom: 0; padding: 18px; display: flex; align-items: center; gap: 14px;">
        <div style="font-size: 32px;">🏡</div>
        <div>
          <div style="font-size: 26px; font-weight: 900; color: var(--text-main); line-height: 1;">${families.length}</div>
          <div style="font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-top: 4px;">Registered Families</div>
        </div>
      </div>

      <div class="card" style="margin-bottom: 0; padding: 18px; display: flex; align-items: center; gap: 14px;">
        <div style="font-size: 32px;">👨‍👩‍👧‍👦</div>
        <div>
          <div style="font-size: 26px; font-weight: 900; color: var(--text-main); line-height: 1;">${parents.length}</div>
          <div style="font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-top: 4px;">Parent Admins</div>
        </div>
      </div>

      <div class="card" style="margin-bottom: 0; padding: 18px; display: flex; align-items: center; gap: 14px;">
        <div style="font-size: 32px;">🧒</div>
        <div>
          <div style="font-size: 26px; font-weight: 900; color: var(--text-main); line-height: 1;">${children.length}</div>
          <div style="font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-top: 4px;">Active Students</div>
        </div>
      </div>

      <div class="card" style="margin-bottom: 0; padding: 18px; display: flex; align-items: center; gap: 14px;">
        <div style="font-size: 32px;">📋</div>
        <div>
          <div style="font-size: 26px; font-weight: 900; color: var(--text-main); line-height: 1;">${tasks.length}</div>
          <div style="font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-top: 4px;">Total Tasks Logged</div>
        </div>
      </div>
    </div>

    <!-- Search Bar & Add Family Toolbar -->
    <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 20px;">
      <form onsubmit="handleSuperAdminSearchSubmit(event)" style="background: var(--bg-surface); padding: 8px 14px; border-radius: var(--radius-md); border: 1px solid var(--border-color); display: flex; align-items: center; gap: 8px; flex: 1; min-width: 260px; box-shadow: var(--shadow-sm);">
        <span style="font-size: 18px; color: var(--text-muted);">🔍</span>
        <input 
          type="text" 
          id="sa-search-input"
          class="form-input" 
          style="border: none; background: transparent; padding: 6px 4px; font-size: 14px; flex: 1; outline: none; box-shadow: none;" 
          placeholder="Search families by Name, Family Code, or Parent Email (e.g. KIDS101, Rajeev)..." 
          value="${escapeHtml(superAdminSearchQuery)}" 
          oninput="handleSuperAdminLiveSearch(this.value)" 
        />
        <button 
          type="button" 
          id="sa-search-clear-btn"
          class="btn btn-outline-secondary" 
          style="padding: 5px 10px; font-size: 12px; display: ${superAdminSearchQuery ? 'inline-block' : 'none'};" 
          onclick="handleSuperAdminClearSearch()"
        >
          ✕ Clear
        </button>
        <button type="submit" class="btn btn-primary" style="padding: 6px 14px; font-size: 13px; font-weight: 700;">
          Search
        </button>
      </form>
      <button type="button" class="btn btn-primary" onclick="openSuperAdminAddFamilyModal()" style="height: 44px; padding: 0 16px; font-size: 13.5px; font-weight: 700; white-space: nowrap; flex-shrink: 0;">
        ➕ Add New Family
      </button>
    </div>

    <!-- Families Management List -->
    <div id="super-admin-families-list">
      ${renderSuperAdminFamiliesListHtml(filteredFamilies)}
    </div>
  `;
}

function renderSuperAdminSupportDeskTab(supportTickets, openTickets) {
  const resolvedTickets = supportTickets.filter(t => t.status === 'resolved');
  
  let displayedTickets = supportTickets;
  if (superAdminTicketFilter === 'open') {
    displayedTickets = openTickets;
  } else if (superAdminTicketFilter === 'resolved') {
    displayedTickets = resolvedTickets;
  }

  return `
    <!-- Support Helpdesk Stat Cards -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 24px;">
      <div class="card" style="margin-bottom: 0; padding: 18px; display: flex; align-items: center; gap: 14px; border-left: 4px solid var(--primary);">
        <div style="font-size: 32px;">🎧</div>
        <div>
          <div style="font-size: 26px; font-weight: 900; color: var(--text-main); line-height: 1;">${supportTickets.length}</div>
          <div style="font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-top: 4px;">Total Inquiries</div>
        </div>
      </div>

      <div class="card" style="margin-bottom: 0; padding: 18px; display: flex; align-items: center; gap: 14px; border-left: 4px solid #dc2626;">
        <div style="font-size: 32px;">📬</div>
        <div>
          <div style="font-size: 26px; font-weight: 900; color: #dc2626; line-height: 1;">${openTickets.length}</div>
          <div style="font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-top: 4px;">Open / Needs Reply</div>
        </div>
      </div>

      <div class="card" style="margin-bottom: 0; padding: 18px; display: flex; align-items: center; gap: 14px; border-left: 4px solid #16a34a;">
        <div style="font-size: 32px;">✅</div>
        <div>
          <div style="font-size: 26px; font-weight: 900; color: #16a34a; line-height: 1;">${resolvedTickets.length}</div>
          <div style="font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-top: 4px;">Resolved Inquiries</div>
        </div>
      </div>
    </div>

    <!-- Filter Buttons Bar -->
    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 20px; background: var(--bg-surface); padding: 12px 18px; border-radius: var(--radius-md); border: 1px solid var(--border-color); box-shadow: var(--shadow-sm);">
      <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
        <button 
          type="button" 
          class="btn ${superAdminTicketFilter === 'all' ? 'btn-primary' : 'btn-outline-secondary'}" 
          style="padding: 6px 14px; font-size: 12px; font-weight: 700;"
          onclick="setSuperAdminTicketFilter('all')"
        >
          All Tickets (${supportTickets.length})
        </button>
        <button 
          type="button" 
          class="btn ${superAdminTicketFilter === 'open' ? 'btn-primary' : 'btn-outline-secondary'}" 
          style="padding: 6px 14px; font-size: 12px; font-weight: 700; ${superAdminTicketFilter === 'open' ? 'background: #dc2626; border-color: #dc2626; color: #fff;' : ''}"
          onclick="setSuperAdminTicketFilter('open')"
        >
          🟢 Open / Needs Reply (${openTickets.length})
        </button>
        <button 
          type="button" 
          class="btn ${superAdminTicketFilter === 'resolved' ? 'btn-primary' : 'btn-outline-secondary'}" 
          style="padding: 6px 14px; font-size: 12px; font-weight: 700; ${superAdminTicketFilter === 'resolved' ? 'background: #16a34a; border-color: #16a34a; color: #fff;' : ''}"
          onclick="setSuperAdminTicketFilter('resolved')"
        >
          ✅ Resolved (${resolvedTickets.length})
        </button>
      </div>

      <div style="font-size: 12px; color: var(--text-muted);">
        Destination Inbox: <strong>kidsstudytracker@gmail.com</strong>
      </div>
    </div>

    <!-- Support Tickets List -->
    ${displayedTickets.length === 0 ? `
      <div class="card" style="text-align: center; padding: 48px 20px;">
        <div style="font-size: 40px; margin-bottom: 10px;">📬</div>
        <h3 style="font-size: 16px; font-weight: 800; color: var(--text-main); margin-bottom: 6px;">No Tickets in this View</h3>
        <p style="font-size: 13px; color: var(--text-muted); margin: 0;">
          ${superAdminTicketFilter === 'open' ? 'Great job! There are no open support inquiries waiting for a reply.' : 'No support tickets recorded in this category.'}
        </p>
      </div>
    ` : `
      <div style="display: flex; flex-direction: column; gap: 14px;">
        ${displayedTickets.map(t => `
          <div class="card" style="margin-bottom: 0; border-left: 4px solid ${t.status === 'resolved' ? '#16a34a' : '#dc2626'};">
            <!-- Ticket Header -->
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; padding-bottom: 12px; border-bottom: 1px solid var(--border-color); margin-bottom: 12px;">
              <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
                <span style="font-size: 14px; font-weight: 900; color: var(--primary);">${escapeHtml(t.ticketNumber || 'TKT')}</span>
                <span class="family-code-badge" style="font-size: 12px;">${escapeHtml(t.familyCode || 'KIDS')}</span>
                <span style="font-size: 14px; font-weight: 800; color: var(--text-main);">${escapeHtml(t.familyName)}</span>
                <span style="font-size: 12px; color: var(--text-muted);">Parent: <strong>${escapeHtml(t.parentName)}</strong></span>
              </div>

              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="font-size: 11px; padding: 3px 10px; border-radius: 99px; font-weight: 700; ${t.status === 'resolved' ? 'background: #dcfce7; color: #15803d;' : 'background: #fee2e2; color: #991b1b;'}">
                  ${t.status === 'resolved' ? '✅ Resolved' : '🟢 Open / Needs Reply'}
                </span>
                <a 
                  href="mailto:${escapeHtml(t.replyEmail)}?subject=Re:%20[KST%20Support%20${escapeHtml(t.ticketNumber)}]%20${encodeURIComponent(t.subject)}&body=${encodeURIComponent('\n\n--- Original Inquiry ---\nFrom: ' + t.parentName + ' (' + t.familyName + ' - ' + t.familyCode + ')\nCategory: ' + t.category + '\n\n' + t.message)}" 
                  class="btn btn-primary" 
                  style="padding: 5px 12px; font-size: 12px; font-weight: 700; text-decoration: none; display: inline-flex; align-items: center; gap: 5px;" 
                  target="_blank"
                >
                  ✉️ Reply via Gmail
                </a>
                <button 
                  class="btn btn-outline-secondary" 
                  style="padding: 5px 10px; font-size: 12px;" 
                  onclick="handleToggleTicketStatus('${t.id}')"
                  title="${t.status === 'resolved' ? 'Reopen Ticket' : 'Mark Ticket Resolved'}"
                >
                  ${t.status === 'resolved' ? '🔄 Reopen' : '✓ Resolve'}
                </button>
                <button 
                  class="btn btn-outline-danger" 
                  style="padding: 5px 10px; font-size: 12px;" 
                  onclick="handleDeleteSupportTicket('${t.id}')"
                  title="Delete Ticket Record"
                >
                  🗑️
                </button>
              </div>
            </div>

            <!-- Subject & Category -->
            <div style="margin-bottom: 10px;">
              <span style="font-size: 15px; font-weight: 800; color: var(--text-main);">${escapeHtml(t.subject)}</span>
              <span style="margin-left: 8px; font-size: 12px; color: var(--text-muted); background: var(--bg-surface-alt); padding: 2px 8px; border-radius: 4px; border: 1px solid var(--border-color);">
                ${escapeHtml(t.category)}
              </span>
            </div>

            <!-- Message Box -->
            <div style="background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 12px 14px; font-size: 13px; color: var(--text-main); line-height: 1.6; white-space: pre-wrap; margin-bottom: 12px;">
              ${escapeHtml(t.message)}
            </div>

            <!-- Footer Details -->
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; font-size: 12px; color: var(--text-muted); padding-top: 8px; border-top: 1px solid var(--border-color);">
              <div>
                Reply-To Address: <a href="mailto:${escapeHtml(t.replyEmail)}" style="color: var(--primary); font-weight: 700; text-decoration: none;">${escapeHtml(t.replyEmail)}</a>
              </div>
              <div>
                Received: <strong>${t.createdAt ? new Date(t.createdAt).toLocaleString() : 'N/A'}</strong>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `}
  `;
}

// ----------------------------------------------------
// Tab 3: Platform Admins & Team Management
// ----------------------------------------------------
function renderSuperAdminCloudCard() {
  return `
    <!-- Cloud Database Status & Multi-Environment Manager -->
    <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 14px 18px; margin-bottom: 20px; box-shadow: var(--shadow-sm); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px;">
      <div style="display: flex; align-items: center; gap: 12px;">
        <div style="font-size: 28px;">☁️</div>
        <div>
          <div style="font-size: 14px; font-weight: 800; color: var(--text-main); display: flex; align-items: center; gap: 8px;">
            <span>Google Firebase Firestore</span>
            <span style="font-size: 11px; font-weight: 700; color: ${typeof CURRENT_ENV_CONFIG !== 'undefined' ? CURRENT_ENV_CONFIG.color : '#059669'}; background: ${typeof CURRENT_ENV_CONFIG !== 'undefined' ? CURRENT_ENV_CONFIG.bgColor : '#ecfdf5'}; border: 1px solid ${typeof CURRENT_ENV_CONFIG !== 'undefined' ? CURRENT_ENV_CONFIG.borderColor : '#a7f3d0'}; padding: 2px 8px; border-radius: 99px;">
              ${typeof CURRENT_ENV_CONFIG !== 'undefined' ? CURRENT_ENV_CONFIG.badge : '🟢 Live'}
            </span>
          </div>
          <div style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">
            Active Project: <code>${typeof CURRENT_ENV_CONFIG !== 'undefined' ? CURRENT_ENV_CONFIG.projectId : 'kids-study-tracker'}</code> (${typeof CURRENT_ENV_CONFIG !== 'undefined' ? CURRENT_ENV_CONFIG.name : 'Production'})
          </div>
        </div>
      </div>

      <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
        <button type="button" id="sa-backup-json-btn" class="btn btn-outline-secondary" onclick="exportSuperAdminBackup()" style="font-size: 12px; padding: 7px 14px; font-weight: 700;" title="Download full platform backup directly from Firebase Cloud (or local cache if offline)">
          📥 Backup JSON
        </button>
        <button type="button" class="btn btn-outline-primary" onclick="document.getElementById('sa-restore-file-input').click()" style="font-size: 12px; padding: 7px 14px; font-weight: 700;" title="Restore platform data from a saved Backup JSON file">
          📤 Restore Backup
        </button>
        <input type="file" id="sa-restore-file-input" accept=".json,application/json" style="display: none;" onchange="handleSuperAdminRestoreFileSelect(event)" />
        ${(typeof CURRENT_ENV_KEY !== 'undefined' && CURRENT_ENV_KEY === 'demo') ? `
          <button type="button" class="btn btn-outline-secondary" onclick="handleSuperAdminLoadDemoData()" style="font-size: 12px; padding: 7px 14px; font-weight: 600;" title="Reload sample demo families, teachers, classrooms and tasks for testing">
            📦 Reset Demo Data
          </button>
        ` : ''}
        <button type="button" class="btn btn-outline-danger" onclick="handleSuperAdminWipeCloudData()" style="font-size: 12px; padding: 7px 14px; font-weight: 700;" title="Permanently wipe data from active cloud database">
          🔥 Wipe Cloud Data
        </button>
      </div>
    </div>
  `;
}

function renderSuperAdminAdminsTab() {
  const currentAdmin = store.getSuperAdminProfile ? store.getSuperAdminProfile() : {};
  const isCurrentPrimaryOwner = (currentAdmin.email && currentAdmin.email.toLowerCase() === 'kidsstudytracker@gmail.com');

  return `
    ${renderSuperAdminCloudCard()}
    <div class="card" style="margin-bottom: 20px; padding: 18px 20px;">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 14px;">
        <div>
          <h2 style="font-size: 18px; font-weight: 800; color: var(--text-main); margin: 0;">
            👥 Platform Administrators &amp; Team
          </h2>
          <p style="font-size: 13px; color: var(--text-muted); margin: 4px 0 0;">
            Manage authorized administrator accounts, roles, and console access permissions.
          </p>
        </div>
        ${isCurrentPrimaryOwner ? `
          <button 
            type="button" 
            class="btn btn-primary" 
            onclick="openSuperAdminAddAdminModal()" 
            style="font-size: 13px; font-weight: 700; padding: 8px 16px; display: flex; align-items: center; gap: 6px;"
          >
            ➕ Add Admin Member
          </button>
        ` : ''}
      </div>

      <div id="platform-admins-list-container">
        ${renderPlatformAdminsList(cachedPlatformAdmins)}
      </div>
    </div>
  `;
}

function renderPlatformAdminsList(admins) {
  if (!admins || admins.length === 0) {
    return `
      <div style="text-align: center; padding: 30px; color: var(--text-muted); font-size: 14px;">
        ⏳ Loading platform administrators...
      </div>
    `;
  }

  const currentAdmin = store.getSuperAdminProfile ? store.getSuperAdminProfile() : {};
  const isCurrentPrimaryOwner = (currentAdmin.email && currentAdmin.email.toLowerCase() === 'kidsstudytracker@gmail.com');

  return `
    <div style="display: flex; flex-direction: column; gap: 12px;">
      ${admins.map(admin => {
        const isSelf = (currentAdmin.email && currentAdmin.email.toLowerCase() === (admin.email || '').toLowerCase());
        const isOwner = (admin.email === 'kidsstudytracker@gmail.com');

        // Can change password if: logged in as primary owner OR this is the logged-in admin's own card
        const canChangePassword = isCurrentPrimaryOwner || isSelf;

        return `
          <div style="background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 14px 16px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
            <div style="display: flex; align-items: center; gap: 12px;">
              <div style="width: 40px; height: 40px; border-radius: 8px; background: ${admin.active ? 'linear-gradient(135deg, #10b981, #059669)' : '#94a3b8'}; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 20px;">
                ${isOwner ? '👑' : '🛡️'}
              </div>
              <div>
                <div style="display: flex; align-items: center; gap: 8px;">
                  <strong style="font-size: 15px; color: var(--text-main);">${escapeHtml(admin.name || admin.email.split('@')[0])}</strong>
                  ${isSelf ? '<span style="font-size: 11px; background: #e0e7ff; color: #4338ca; padding: 2px 6px; border-radius: 4px; font-weight: 700;">You</span>' : ''}
                  <span style="font-size: 11px; padding: 2px 8px; border-radius: 99px; font-weight: 700; ${admin.active ? 'background: #dcfce7; color: #15803d;' : 'background: #fee2e2; color: #b91c1c;'}">
                    ${admin.active ? 'Active' : 'Deactivated'}
                  </span>
                </div>
                <div style="font-size: 13px; color: var(--text-muted); margin-top: 2px;">
                  ✉️ ${escapeHtml(admin.email)} &bull; Role: <strong>${escapeHtml(admin.role || 'Super Admin')}</strong>
                </div>
              </div>
            </div>

            <div style="display: flex; align-items: center; gap: 8px;">
              ${canChangePassword ? `
                <button 
                  type="button" 
                  class="btn btn-outline-primary" 
                  style="padding: 5px 12px; font-size: 12px; font-weight: 700;" 
                  onclick="openAdminChangePasswordModal('${admin.id}', '${escapeHtml(admin.name || admin.email)}', '${escapeHtml(admin.email)}')"
                  title="Change login password"
                >
                  🔑 Password
                </button>
              ` : ''}

              ${!isOwner ? (isCurrentPrimaryOwner ? `
                <button 
                  type="button" 
                  class="btn btn-outline-secondary" 
                  style="padding: 5px 10px; font-size: 12px;" 
                  onclick="handleToggleAdminActive('${admin.id}', ${!admin.active})"
                >
                  ${admin.active ? 'Deactivate' : 'Activate'}
                </button>
                <button 
                  type="button" 
                  class="btn btn-outline-danger" 
                  style="padding: 5px 10px; font-size: 12px;" 
                  onclick="handleDeleteAdminAccount('${admin.id}', '${escapeHtml(admin.email)}')"
                  title="Remove Admin"
                >
                  🗑️
                </button>
              ` : '') : `
                <span style="font-size: 12px; color: var(--text-muted); font-style: italic;">
                  Primary Platform Owner
                </span>
              `}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function openAdminChangePasswordModal(adminId, adminName, adminEmail) {
  const modalHtml = `
    <div class="modal-overlay" id="admin-change-pass-modal" onclick="closeModalOnOutsideClick(event, 'admin-change-pass-modal')">
      <div class="modal-card" style="max-width: 420px;">
        <div class="modal-header">
          <h3 class="modal-title">🔑 Change Admin Password</h3>
          <button class="modal-close" onclick="closeModal('admin-change-pass-modal')">✕</button>
        </div>

        <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 16px;">
          Set a new cloud password for <strong>${escapeHtml(adminName)}</strong> (<code style="font-size: 12px;">${escapeHtml(adminEmail)}</code>). This will take effect across all devices immediately.
        </p>

        <form onsubmit="handleAdminChangePasswordSubmit(event, '${adminId}', '${escapeHtml(adminEmail)}')">
          <div class="form-group" style="margin-bottom: 18px;">
            <label style="display: block; font-size: 12.5px; font-weight: 700; margin-bottom: 5px;">New Password</label>
            <input 
              type="password" 
              id="admin-new-password-input" 
              class="form-input" 
              placeholder="Enter new strong password" 
              required 
              minlength="4" 
              autofocus 
            />
            <small style="font-size: 11.5px; color: var(--text-muted); display: block; margin-top: 4px;">
              Minimum 4 characters (letters, numbers, or symbols).
            </small>
          </div>

          <div style="display: flex; gap: 10px; justify-content: flex-end;">
            <button type="button" class="btn btn-outline-secondary" onclick="closeModal('admin-change-pass-modal')">Cancel</button>
            <button type="submit" class="btn btn-primary" id="save-admin-pass-btn">💾 Save Cloud Password</button>
          </div>
        </form>
      </div>
    </div>
  `;
  showModal(modalHtml);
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
  const modalHtml = `
    <div class="modal-overlay" id="super-admin-add-admin-modal" onclick="closeModalOnOutsideClick(event, 'super-admin-add-admin-modal')">
      <div class="modal-card" style="max-width: 440px;">
        <div class="modal-header">
          <h3 class="modal-title">➕ Add Platform Admin</h3>
          <button class="modal-close" onclick="closeModal('super-admin-add-admin-modal')">✕</button>
        </div>

        <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 16px;">
          Grant Super Admin dashboard access to another administrator account.
        </p>

        <form onsubmit="handleSuperAdminAddAdminSubmit(event)">
          <div class="form-group" style="margin-bottom: 12px;">
            <label style="display: block; font-size: 12.5px; font-weight: 700; margin-bottom: 4px;">Admin Full Name</label>
            <input type="text" id="new-admin-name" class="form-input" placeholder="e.g. Anand" required />
          </div>

          <div class="form-group" style="margin-bottom: 12px;">
            <label style="display: block; font-size: 12.5px; font-weight: 700; margin-bottom: 4px;">Admin Email Address</label>
            <input type="email" id="new-admin-email" class="form-input" placeholder="e.g. anand@gmail.com" required />
          </div>

          <div class="form-group" style="margin-bottom: 12px;">
            <label style="display: block; font-size: 12.5px; font-weight: 700; margin-bottom: 4px;">Admin Role</label>
            <select id="new-admin-role" class="form-select">
              <option value="Super Admin">Super Admin (Full Access)</option>
              <option value="Support Admin">Support Admin (Tickets Only)</option>
            </select>
          </div>

          <div class="form-group" style="margin-bottom: 18px;">
            <label style="display: block; font-size: 12.5px; font-weight: 700; margin-bottom: 4px;">Initial Login Password</label>
            <input type="password" id="new-admin-password" class="form-input" placeholder="Set password for this admin" minlength="4" required />
          </div>

          <div style="display: flex; gap: 10px; justify-content: flex-end;">
            <button type="button" class="btn btn-outline-secondary" onclick="closeModal('super-admin-add-admin-modal')">Cancel</button>
            <button type="submit" class="btn btn-primary" id="save-new-admin-btn">Add Admin</button>
          </div>
        </form>
      </div>
    </div>
  `;
  showModal(modalHtml);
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

function renderSuperAdminFamiliesListHtml(familiesList) {
  if (familiesList.length === 0) {
    return `
      <div class="card" style="text-align: center; padding: 40px 20px;">
        <div style="font-size: 40px; margin-bottom: 10px;">🔍</div>
        <h3 style="font-size: 16px; font-weight: 700; color: var(--text-main);">No Families Found</h3>
        <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 16px;">
          ${superAdminSearchQuery ? `No matches found for "<strong>${escapeHtml(superAdminSearchQuery)}</strong>".` : 'No families registered in the system yet.'}
        </p>
        ${superAdminSearchQuery ? `
          <button class="btn btn-outline-primary" onclick="handleSuperAdminClearSearch()">Show All Families</button>
        ` : `
          <button class="btn btn-primary" onclick="openSuperAdminAddFamilyModal()">➕ Add New Family</button>
        `}
      </div>
    `;
  }

  const total = familiesList.length;
  const pageSize = superAdminFamilyPageSize || 10;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (superAdminFamilyPage > totalPages) superAdminFamilyPage = totalPages;
  const startIdx = (superAdminFamilyPage - 1) * pageSize;
  const endIdx = Math.min(startIdx + pageSize, total);
  const pageItems = familiesList.slice(startIdx, endIdx);

  const cardsHtml = pageItems.map(f => renderSuperAdminFamilyCard(f)).join('');
  const paginationBar = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding:12px 16px;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:var(--radius-md);margin-top:8px;">
      <div style="font-size:12.5px;font-weight:700;color:var(--text-muted);">
        Showing <strong>${startIdx + 1}–${endIdx}</strong> of <strong>${total}</strong> Families
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <select onchange="setSuperAdminFamilyPageSize(this.value)" style="height:32px;padding:0 8px;border:1px solid var(--border-color);border-radius:8px;font-size:12px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);">
          <option value="10" ${pageSize === 10 ? 'selected' : ''}>10 / page</option>
          <option value="25" ${pageSize === 25 ? 'selected' : ''}>25 / page</option>
          <option value="50" ${pageSize === 50 ? 'selected' : ''}>50 / page</option>
        </select>
        <button type="button" class="btn btn-outline-secondary" onclick="setSuperAdminFamilyPage(${superAdminFamilyPage - 1})" ${superAdminFamilyPage <= 1 ? 'disabled style="padding:4px 10px;font-size:12px;opacity:0.45;cursor:not-allowed;"' : 'style="padding:4px 10px;font-size:12px;"'}>◀ Prev</button>
        <span style="font-size:12px;font-weight:700;color:var(--text-main);">Page ${superAdminFamilyPage} / ${totalPages}</span>
        <button type="button" class="btn btn-outline-secondary" onclick="setSuperAdminFamilyPage(${superAdminFamilyPage + 1})" ${superAdminFamilyPage >= totalPages ? 'disabled style="padding:4px 10px;font-size:12px;opacity:0.45;cursor:not-allowed;"' : 'style="padding:4px 10px;font-size:12px;"'}>Next ▶</button>
      </div>
    </div>
  `;

  return cardsHtml + paginationBar;
}

function renderSuperAdminFamilyCard(family) {
  const familyUsers = store.getUsersForFamily(family.id);
  const parent = familyUsers.find(u => u.role === 'parent');
  const children = familyUsers.filter(u => u.role === 'child');
  const familyTasks = store.getTasks().filter(t => t.familyId === family.id);
  const isExpanded = superAdminExpandedFamilyIds.has(family.id);

  return `
    <div class="card" style="margin-bottom: 12px; padding: 14px 16px; border-left: 4px solid var(--primary);">
      <!-- Compact Family Header -->
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; ${isExpanded ? 'padding-bottom: 14px; border-bottom: 1px solid var(--border-color); margin-bottom: 14px;' : ''}">
        <div style="display: flex; align-items: center; gap: 10px; min-width: 0;">
          <span style="font-size: 24px; flex-shrink: 0;">🏡</span>
          <div style="min-width: 0;">
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
              <h3 style="font-size: 16px; font-weight: 800; color: var(--text-main); margin: 0;">
                ${escapeHtml(family.name)}
              </h3>
              <span class="family-code-badge" style="font-size: 11.5px;">${family.code}</span>
            </div>
            <div style="font-size: 11.5px; color: var(--text-muted); margin-top: 2px;">
              👤 Parent: <strong>${parent ? escapeHtml(parent.name) : 'None'}</strong> •
              🎓 <strong>${children.length}</strong> Student${children.length === 1 ? '' : 's'} •
              📋 <strong>${familyTasks.length}</strong> Task${familyTasks.length === 1 ? '' : 's'}
            </div>
          </div>
        </div>

        <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
          <button type="button" class="btn ${isExpanded ? 'btn-primary' : 'btn-outline-primary'}" style="padding: 5px 11px; font-size: 12px; font-weight: 700;" onclick="toggleSuperAdminFamilyExpand('${family.id}')">
            👥 Members (${children.length}) ${isExpanded ? '▴' : '▾'}
          </button>
          <button class="btn btn-outline-primary" style="padding: 5px 10px; font-size: 12px;" onclick="openSuperAdminEditFamilyModal('${family.id}')" title="Edit family name or change code">
            ✏️ Edit
          </button>
          <button class="btn btn-outline-primary" style="padding: 5px 10px; font-size: 12px;" onclick="openSuperAdminAddChildModal('${family.id}')" title="Add student directly to this family">
            ➕ Student
          </button>
          <button class="btn btn-outline-danger" style="padding: 5px 10px; font-size: 12px;" onclick="handleSuperAdminDeleteFamily('${family.id}', '${escapeHtml(family.name)}')" title="Delete family and its data">
            🗑️ Delete Family
          </button>
        </div>
      </div>

      ${!isExpanded ? '' : `

      <!-- Parent Admin Row -->
      <div style="background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 10px 14px; margin-bottom: 14px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
        <div style="display: flex; align-items: center; gap: 10px;">
          <span style="font-size: 24px;">${parent ? (parent.avatar || '👨‍👩‍👧‍👦') : '👤'}</span>
          <div>
            <div style="font-size: 14px; font-weight: 700; color: var(--text-main);">
              Parent Admin: <strong>${parent ? escapeHtml(parent.name) : 'No Parent Assigned'}</strong>
            </div>
            <div style="font-size: 12px; color: var(--text-muted); display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
              <span>4-digit PIN: <strong style="color: var(--primary); font-family: monospace; font-size: 14px;">${parent ? (parent.pin || '1234') : 'N/A'}</strong></span>
              <span>•</span>
              <span>✉️ <strong>${escapeHtml(family.parentEmail || (parent ? parent.email : '') || 'No Email')}</strong></span>
            </div>
          </div>
        </div>

        ${parent ? `
          <button class="btn btn-outline-secondary" style="padding: 4px 10px; font-size: 11px;" onclick="openSuperAdminEditUserModal('${parent.id}')">
            ✏️ Edit Parent PIN
          </button>
        ` : ''}
      </div>

      <!-- Students Grid / List -->
      <div>
        <div style="font-size: 12px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px;">
          Students in this Family (${children.length})
        </div>

        ${children.length === 0 ? `
          <div style="padding: 16px; background: var(--bg-surface-alt); border-radius: var(--radius-sm); border: 1px dashed var(--border-color); text-align: center; font-size: 13px; color: var(--text-muted);">
            No student profiles enrolled yet in this family.
          </div>
        ` : `
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px;">
            ${children.map(c => {
              const childTasks = familyTasks.filter(t => t.childId === c.id);
              return `
                <div style="background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 12px 14px; display: flex; justify-content: space-between; align-items: center; gap: 8px;">
                  <div style="display: flex; align-items: center; gap: 10px;">
                    <span style="font-size: 28px;">${c.avatar || '🧒'}</span>
                    <div>
                      <div style="font-size: 14px; font-weight: 800; color: var(--text-main);">
                        ${escapeHtml(c.name)} 
                        <span style="font-size: 11px; font-weight: 600; color: var(--text-muted); background: var(--bg-surface); border: 1px solid var(--border-color); padding: 1px 6px; border-radius: 99px;">
                          ${getGradeLabel(c.grade)} • ${c.syllabus && c.syllabus.includes('CBSE') ? '🏛️ CBSE' : '🌴 Kerala'}
                        </span>
                      </div>
                      <div style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">
                        PIN: <strong style="color: var(--primary); font-family: monospace;">${c.pin || '1234'}</strong> • 
                        ⭐ ${c.weeklyPoints || 0} pts • 
                        🏆 ${c.totalPoints || 0} total
                      </div>
                    </div>
                  </div>

                  <div style="display: flex; flex-direction: column; gap: 4px;">
                    <button class="btn btn-outline-primary" style="padding: 3px 8px; font-size: 11px;" onclick="openSuperAdminEditUserModal('${c.id}')" title="Edit name, grade, PIN, points">
                      ✏️ Edit
                    </button>
                    <button class="btn btn-outline-danger" style="padding: 3px 8px; font-size: 11px;" onclick="handleSuperAdminDeleteUser('${c.id}', '${escapeHtml(c.name)}')" title="Delete student">
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>
      `}
    </div>
  `;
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
    clearBtn.style.display = cleanQ ? 'inline-block' : 'none';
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

function handleExitSuperAdmin() {
  store.setSuperAdminSession(false);
  showToast('Exited Super Admin Console 👋', 'info');
  renderApp();
}

// ==========================================
// SUPER ADMIN MODALS & ACTIONS
// ==========================================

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
            <input type="text" name="code" class="form-input" style="text-transform: uppercase; font-weight: 700; letter-spacing: 1px;" value="${family.code}" required />
            <small style="color: var(--text-muted); font-size: 11px;">Must be unique across all families (e.g. KIDS101).</small>
          </div>

          <div class="form-group">
            <label class="form-label">Parent Email Address <span style="color: #dc2626;">*</span></label>
            <input type="email" name="parentEmail" class="form-input" value="${escapeHtml(parentEmail)}" placeholder="e.g. parent@gmail.com" required />
            <small style="color: var(--text-muted); font-size: 11px;">Mandatory for customer support, communications, and PIN recovery.</small>
          </div>

          <div style="display: flex; gap: 10px; margin-top: 20px;">
            <button type="submit" class="btn btn-primary" style="flex: 1;">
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

          <div style="display: flex; gap: 10px; margin-top: 20px;">
            <button type="submit" class="btn btn-primary" style="flex: 1;">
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
            <label class="form-label">Parent Email Address <span style="color: #dc2626;">*</span></label>
            <input type="email" name="parentEmail" class="form-input" placeholder="e.g. ramesh.parent@gmail.com" required />
            <small style="color: var(--text-muted); font-size: 11px;">Mandatory for customer support, communications, and PIN recovery.</small>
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

          <div style="display: flex; gap: 10px; margin-top: 20px;">
            <button type="submit" class="btn btn-primary" style="flex: 1;">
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

  const modalHtml = `
    <div class="modal-overlay" id="sa-add-child-modal" onclick="closeModalOnOutsideClick(event, 'sa-add-child-modal')">
      <div class="modal-card">
        <div class="modal-header">
          <h3 class="modal-title">➕ Add Student to ${escapeHtml(family.name)}</h3>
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

          <div style="display: flex; gap: 10px; margin-top: 20px;">
            <button type="submit" class="btn btn-primary" style="flex: 1;">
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

  store.addUser(newChild);
  store.saveRewardGoal(newChild.id, 'Weekend Treat & Prize 🎬🍿', 100);

  closeModal('sa-add-child-modal');
  showToast(`Student "${name}" added to family! 🧒`, 'success');
  renderApp();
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

  const bodyHtml = `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div style="background:var(--bg-surface-alt);border:1px solid var(--border-color);border-radius:10px;padding:10px 12px;font-size:12.5px;">
        <div style="font-weight:800;color:var(--text-main);margin-bottom:4px;">📄 ${escapeHtml(fileName || 'backup.json')}</div>
        <div style="color:var(--text-muted);line-height:1.5;">
          🏡 Families: <strong>${famCount}</strong> • 👩‍🏫 Teachers: <strong>${tchCount}</strong> • 🏫 Classrooms: <strong>${clsCount}</strong><br/>
          👥 Users: <strong>${usrCount}</strong> • 📋 Tasks: <strong>${tskCount}</strong>
          ${backupData.exportedAt ? ` • 📅 ${escapeHtml(new Date(backupData.exportedAt).toLocaleString())}` : ''}
        </div>
      </div>

      <form onsubmit="handleSuperAdminRestoreSubmit(event)" style="display:flex;flex-direction:column;gap:10px;">
        <div style="font-size:12.5px;font-weight:800;color:var(--text-main);">Choose Restore Mode:</div>
        <label style="display:flex;align-items:flex-start;gap:8px;padding:10px;border:1.5px solid #a7f3d0;background:#ecfdf5;border-radius:10px;cursor:pointer;">
          <input type="radio" name="saRestoreMode" value="merge" checked style="margin-top:3px;" />
          <div style="font-size:12px;">
            <div style="font-weight:800;color:#065f46;">🔀 Merge with Current Data (Recommended)</div>
            <div style="color:#047857;">Restores missing/backed-up records while keeping any newer data created since this backup.</div>
          </div>
        </label>
        <label style="display:flex;align-items:flex-start;gap:8px;padding:10px;border:1.5px solid #fecaca;background:#fef2f2;border-radius:10px;cursor:pointer;">
          <input type="radio" name="saRestoreMode" value="replace" style="margin-top:3px;" />
          <div style="font-size:12px;">
            <div style="font-weight:800;color:#991b1b;">⚠️ Full Replace (Wipe &amp; Restore)</div>
            <div style="color:#b91c1c;">Deletes all current data created after the backup and restores this exact snapshot.</div>
          </div>
        </label>

        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Confirm Super Admin Password *</label>
          <input type="password" id="sa-restore-password" class="form-input" required placeholder="Enter Super Admin password" />
        </div>

        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px;">
          <button type="button" class="btn btn-secondary" onclick="uiCloseModal('sa-restore-backup-modal')" style="width:auto;">Cancel</button>
          <button type="submit" id="sa-restore-submit-btn" class="btn btn-primary" style="width:auto;font-weight:800;">📤 Start Restore</button>
        </div>
      </form>
    </div>
  `;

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

  const modalHtml = `
    <div class="modal-overlay" id="${modalId}" onclick="closeModalOnOutsideClick(event, '${modalId}')">
      <div class="modal-card" style="max-width: 440px; border-top: 5px solid #dc2626; padding: 24px;">
        <div class="modal-header" style="justify-content: center; position: relative; margin-bottom: 12px;">
          <h3 class="modal-title" style="color: #dc2626; display: flex; align-items: center; gap: 8px; font-size: 19px;">
            ⚠️ Admin Security Verification
          </h3>
          <button class="modal-close" style="position: absolute; right: 0;" onclick="closeModal('${modalId}')">✕</button>
        </div>

        <div style="background: #fef2f2; border: 1px solid #fee2e2; border-radius: 8px; padding: 12px 14px; margin-bottom: 16px; font-size: 13px; color: #991b1b; line-height: 1.5; text-align: left;">
          ${warningMessage}
        </div>

        <form id="destructive-verify-form" onsubmit="handleDestructiveActionVerifySubmit(event)">
          <div class="form-group" style="margin-bottom: 20px; text-align: left;">
            <label style="display: block; font-size: 13px; font-weight: 700; margin-bottom: 6px; color: var(--slate-700);">
              Re-enter Admin Password to Proceed
            </label>
            <input 
              type="password" 
              id="destructive-admin-password" 
              class="form-input" 
              placeholder="Enter your admin password" 
              value=""
              autocomplete="new-password"
              required 
              autofocus 
            />
            <small style="font-size: 11.5px; color: var(--text-muted); display: block; margin-top: 5px;">
              Please enter your Super Admin password to authorize this action.
            </small>
          </div>

          <div style="display: flex; gap: 10px; justify-content: flex-end;">
            <button type="button" class="btn btn-outline-secondary" onclick="closeModal('${modalId}')" style="min-width: 90px;">
              Cancel
            </button>
            <button 
              type="submit" 
              id="destructive-action-submit-btn" 
              class="btn btn-danger" 
              style="font-weight: 700; padding: 10px 18px; background: #dc2626; border-color: #dc2626; box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3);"
            >
              🔥 ${escapeHtml(confirmButtonText)}
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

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

// 9. Support Ticket Management Handlers
function handleToggleTicketStatus(ticketId) {
  const tickets = store.getSupportTickets ? store.getSupportTickets() : [];
  const ticket = tickets.find(t => t.id === ticketId);
  if (!ticket) return;
  const newStatus = ticket.status === 'resolved' ? 'open' : 'resolved';
  store.updateSupportTicket(ticketId, { status: newStatus });
  showToast(`Ticket status changed to ${newStatus === 'resolved' ? 'Resolved ✅' : 'Open 🟢'}`, 'success');
  renderApp();
}

function handleDeleteSupportTicket(ticketId) {
  showConfirmDialog({
    title: 'Delete Support Ticket?',
    message: 'Are you sure you want to delete this support request record? This cannot be undone.',
    icon: '🗑️',
    confirmText: 'Yes, Delete',
    isDanger: true,
    onConfirm: () => {
      store.deleteSupportTicket(ticketId);
      showToast('Support ticket deleted.', 'info');
      renderApp();
    }
  });
}
