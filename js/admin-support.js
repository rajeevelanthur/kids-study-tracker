/**
 * Kids Study Tracker - Super Admin Support Desk Tab
 */

var superAdminTicketFilter = 'all'; // 'all' | 'open' | 'resolved'
var saSupportPage = 1;
var saSupportPageSize = 10;

function setSuperAdminTicketFilter(filter) {
  superAdminTicketFilter = filter;
  saSupportPage = 1;
  renderApp();
}

function setSaSupportPage(page) {
  saSupportPage = Math.max(1, Number(page) || 1);
  renderApp();
}

function setSaSupportPageSize(size) {
  saSupportPageSize = Number(size) || 10;
  saSupportPage = 1;
  renderApp();
}

function renderSupportStatCard(icon, count, label, tone) {
  return uiTag('div', { class: `card sa-stat-row-card sa-stat-accent-${tone}` }, [
    uiTag('div', { class: 'sa-stat-icon' }, icon),
    uiTag('div', {}, [
      uiTag('div', { class: `sa-stat-num sa-stat-num-${tone}` }, String(count)),
      uiTag('div', { class: 'sa-stat-caption' }, escapeHtml(label))
    ])
  ]);
}

function renderSupportFilterBtn(filterKey, label, activeClass) {
  const isActive = superAdminTicketFilter === filterKey;
  return uiTag('button', {
    type: 'button',
    class: `btn sa-btn-filter ${isActive ? activeClass : 'btn-outline-secondary'}`,
    onclick: `setSuperAdminTicketFilter('${filterKey}')`
  }, escapeHtml(label));
}

function renderSuperAdminSupportDeskTab(supportTickets, openTickets) {
  const resolvedTickets = supportTickets.filter(t => t.status === 'resolved');

  let displayedTickets = supportTickets;
  if (superAdminTicketFilter === 'open') {
    displayedTickets = openTickets;
  } else if (superAdminTicketFilter === 'resolved') {
    displayedTickets = resolvedTickets;
  }

  const pagedTkt = paginateSaList(displayedTickets, saSupportPage, saSupportPageSize);
  saSupportPage = pagedTkt.page;

  const listHtml = displayedTickets.length === 0
    ? uiTag('div', { class: 'card sa-empty-card' }, [
        uiTag('div', { class: 'sa-empty-icon' }, '📬'),
        uiTag('h3', { class: 'sa-empty-title' }, 'No Tickets in this View'),
        uiTag('p', { class: 'sa-empty-desc' },
          superAdminTicketFilter === 'open'
            ? 'Great job! There are no open support inquiries waiting for a reply.'
            : 'No support tickets recorded in this category.'
        )
      ])
    : uiTag('div', { class: 'sa-stack' }, pagedTkt.items.map(t => {
        const isResolved = t.status === 'resolved';
        const mailBody = '\n\n--- Original Inquiry ---\nFrom: ' + t.parentName + ' (' + t.familyName + ' - ' + t.familyCode + ')\nCategory: ' + t.category + '\n\n' + t.message;
        const mailtoHref = `mailto:${escapeHtml(t.replyEmail)}?subject=Re:%20[KST%20Support%20${escapeHtml(t.ticketNumber)}]%20${encodeURIComponent(t.subject)}&body=${encodeURIComponent(mailBody)}`;

        return uiTag('div', { class: `card sa-ticket-item ${isResolved ? 'is-resolved' : 'is-open'}` }, [
          uiTag('div', { class: 'sa-ticket-top' }, [
            uiTag('div', { class: 'sa-row' }, [
              uiTag('span', { class: 'sa-ticket-num' }, escapeHtml(t.ticketNumber || 'TKT')),
              uiTag('span', { class: 'family-code-badge sa-text-xs' }, escapeHtml(t.familyCode || 'KIDS')),
              uiTag('span', { class: 'sa-ticket-family' }, escapeHtml(t.familyName)),
              uiTag('span', { class: 'sa-muted-xs' }, `Parent: <strong>${escapeHtml(t.parentName)}</strong>`)
            ]),
            uiTag('div', { class: 'sa-row-tight' }, [
              uiTag('span', { class: `sa-status-pill ${isResolved ? 'is-resolved' : 'is-open'}` },
                isResolved ? '✅ Resolved' : '🟢 Open / Needs Reply'
              ),
              uiTag('a', {
                href: mailtoHref,
                class: 'btn btn-primary sa-btn-reply',
                target: '_blank'
              }, '✉️ Reply via Gmail'),
              uiTag('button', {
                type: 'button',
                class: 'btn btn-outline-secondary sa-btn-xs',
                onclick: `handleToggleTicketStatus('${t.id}')`,
                title: isResolved ? 'Reopen Ticket' : 'Mark Ticket Resolved'
              }, isResolved ? '🔄 Reopen' : '✓ Resolve'),
              uiTag('button', {
                type: 'button',
                class: 'btn btn-outline-danger sa-btn-xs',
                onclick: `handleDeleteSupportTicket('${t.id}')`,
                title: 'Delete Ticket Record'
              }, '🗑️')
            ])
          ]),
          uiTag('div', { class: 'sa-ticket-subject-row' }, [
            uiTag('span', { class: 'sa-ticket-subject' }, escapeHtml(t.subject)),
            uiTag('span', { class: 'sa-ticket-category' }, escapeHtml(t.category))
          ]),
          uiTag('div', { class: 'sa-ticket-msg-box' }, escapeHtml(t.message)),
          uiTag('div', { class: 'sa-ticket-footer' }, [
            uiTag('div', {}, `Reply-To Address: ${uiTag('a', { href: `mailto:${escapeHtml(t.replyEmail)}`, class: 'sa-link-primary' }, escapeHtml(t.replyEmail))}`),
            uiTag('div', {}, `Received: <strong>${t.createdAt ? new Date(t.createdAt).toLocaleString() : 'N/A'}</strong>`)
          ])
        ]);
      })) + renderSaPaginationControls({
        total: pagedTkt.total,
        page: pagedTkt.page,
        totalPages: pagedTkt.totalPages,
        pageSize: saSupportPageSize,
        onPageFn: 'setSaSupportPage',
        onSizeFn: 'setSaSupportPageSize',
        label: 'tickets'
      });

  return [
    uiTag('div', { class: 'sa-stat-grid' }, [
      renderSupportStatCard('🎧', supportTickets.length, 'Total Inquiries', 'primary'),
      renderSupportStatCard('📬', openTickets.length, 'Open / Needs Reply', 'danger'),
      renderSupportStatCard('✅', resolvedTickets.length, 'Resolved Inquiries', 'success')
    ]),
    uiTag('div', { class: 'sa-filter-bar' }, [
      uiTag('div', { class: 'sa-row-tight' }, [
        renderSupportFilterBtn('all', `All Tickets (${supportTickets.length})`, 'btn-primary'),
        renderSupportFilterBtn('open', `🟢 Open / Needs Reply (${openTickets.length})`, 'btn-primary sa-filter-danger'),
        renderSupportFilterBtn('resolved', `✅ Resolved (${resolvedTickets.length})`, 'btn-primary sa-filter-success')
      ]),
      uiTag('div', { class: 'sa-muted-xs' }, 'Destination Inbox: <strong>kidsstudytracker@gmail.com</strong>')
    ]),
    listHtml
  ].join('');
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
