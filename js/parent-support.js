/**
 * Kids Study Tracker - Parent Contact Support & Help Desk
 * Function-oriented UI built with ui-kit.js
 */

function renderSupportTicketCard(t) {
  const isResolved = t.status === 'resolved';
  const statusStyle = isResolved
    ? 'background: #dcfce7; color: #15803d;'
    : 'background: #eff6ff; color: #1d4ed8;';
  const dateText = t.createdAt ? new Date(t.createdAt).toLocaleDateString() : '';

  return uiTag('div', {
    style: 'background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 12px; font-size: 12px;'
  }, [
    uiTag('div', { style: 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;' }, [
      uiTag('span', { style: 'font-weight: 800; color: var(--text-main);' }, escapeHtml(t.ticketNumber || 'TKT')),
      uiTag('span', { style: `font-size: 11px; padding: 2px 8px; border-radius: 99px; font-weight: 700; ${statusStyle}` },
        isResolved ? '✅ Resolved' : '🟢 Sent / Under Review'
      )
    ]),
    uiTag('div', { style: 'font-weight: 700; color: var(--text-main); font-size: 13px; margin-bottom: 4px;' }, escapeHtml(t.subject)),
    uiTag('div', { style: 'color: var(--text-muted); font-size: 11px;' }, `${escapeHtml(t.category)} • ${escapeHtml(dateText)}`)
  ]);
}

function renderParentSupportTab() {
  const currentFamily = store.getCurrentFamily();
  const currentUser = store.getCurrentUser();
  const parentEmail = currentFamily ? (currentFamily.parentEmail || (currentUser ? currentUser.email : '') || '') : '';
  const familyTickets = currentFamily ? store.getSupportTicketsForFamily(currentFamily.id) : [];

  const heroCard = uiTag('div', {
    className: 'card',
    style: 'background: linear-gradient(135deg, #4338ca 0%, #6d28d9 100%); color: #ffffff; padding: 24px 20px; border-radius: var(--radius-md); margin-bottom: 20px; box-shadow: var(--shadow-md);'
  }, [
    uiTag('div', { style: 'font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; opacity: 0.9;' }, 'Direct Help Desk &amp; Inquiries'),
    uiTag('h2', { style: 'font-size: 22px; font-weight: 800; margin: 4px 0 8px; color: #ffffff;' }, '🎧 Contact Support &amp; Feedback'),
    uiTag('p', { style: 'font-size: 13px; margin: 0; opacity: 0.95; line-height: 1.5; max-width: 650px;' },
      'Have questions about Kerala/CBSE syllabus routines, point allocations, or spotted an issue? Send us a direct message here and our support team will reply directly to your registered email.'
    )
  ]);

  const workspaceSummary = uiTag('div', {
    style: 'background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 10px 14px; margin-bottom: 16px; font-size: 12px; color: var(--text-muted); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;'
  }, [
    uiTag('div', {}, [
      uiTag('span', {}, `Workspace: <strong>${escapeHtml(currentFamily ? currentFamily.name : 'Your Family')}</strong>`),
      uiTag('span', { style: 'margin: 0 4px;' }, '•'),
      uiTag('span', { className: 'family-code-badge', style: 'font-size: 11px;' }, escapeHtml(currentFamily ? currentFamily.code : 'KIDS'))
    ]),
    uiTag('div', {}, `Parent: <strong>${escapeHtml(currentUser ? currentUser.name : 'Parent')}</strong>`)
  ]);

  const categoryOptions = [
    { value: 'General Inquiry', label: '❓ General Inquiry & Setup Help' },
    { value: 'Syllabus & Subjects', label: '📚 Syllabus & Subjects Question' },
    { value: 'Rewards & Points', label: '⭐ Rewards & Point Calculations' },
    { value: 'Technical Issue', label: '⚙️ App Issue or Bug Report' },
    { value: 'Feature Suggestion', label: '💡 Feature Request & Feedback' }
  ];

  const reqMark = '<span style="color: #dc2626;">*</span>';
  const supportForm = uiTag('form', { onsubmit: 'handleSupportFormSubmit(event)' }, [
    uiTag('div', { className: 'form-group' }, [
      uiTag('label', { className: 'form-label' }, `Your Email for Replies ${reqMark}`),
      uiInput({ type: 'email', name: 'replyEmail', value: parentEmail, placeholder: 'e.g. parent@gmail.com', required: true }),
      uiTag('small', { style: 'color: var(--text-muted); font-size: 11px;' }, 'Our support reply will be sent directly to this email address.')
    ]),
    uiTag('div', { className: 'form-group' }, [
      uiTag('label', { className: 'form-label' }, `Support Category ${reqMark}`),
      uiSelect({ name: 'category', options: categoryOptions, value: 'General Inquiry', required: true })
    ]),
    uiTag('div', { className: 'form-group' }, [
      uiTag('label', { className: 'form-label' }, `Subject / Topic ${reqMark}`),
      uiInput({ type: 'text', name: 'subject', placeholder: 'e.g. Need help assigning Chapter 4 homework', required: true })
    ]),
    uiTag('div', { className: 'form-group' }, [
      uiTag('label', { className: 'form-label' }, `Message Details ${reqMark}`),
      uiTag('textarea', {
        name: 'message',
        className: 'form-input',
        rows: 5,
        placeholder: 'Please describe your question or issue in detail so we can help you promptly...',
        required: true
      })
    ]),
    uiTag('button', {
      type: 'submit',
      id: 'support-submit-btn',
      className: 'btn btn-primary',
      style: 'width: 100%; padding: 13px; font-size: 15px; font-weight: 700;'
    }, '🚀 Send Support Message ➔')
  ]);

  const leftCard = uiTag('div', { className: 'card', style: 'margin-bottom: 0;' }, [
    uiTag('div', { className: 'section-head', style: 'margin-bottom: 14px;' },
      uiTag('h3', { className: 'section-title' }, '✉️ Send a Support Message')
    ),
    workspaceSummary,
    supportForm
  ]);

  const officialInfoCard = uiTag('div', { className: 'card', style: 'margin-bottom: 20px; border-left: 4px solid var(--primary);' }, [
    uiTag('h3', { style: 'font-size: 15px; font-weight: 800; color: var(--text-main); margin-bottom: 10px;' }, 'ℹ️ Direct Support Channels'),
    uiTag('div', { style: 'font-size: 13px; color: var(--text-muted); line-height: 1.6;' }, [
      uiTag('div', { style: 'margin-bottom: 8px;' },
        '📧 <strong>Official Email:</strong> <a href="mailto:kidsstudytracker@gmail.com" style="color: var(--primary); font-weight: 700; text-decoration: none;">kidsstudytracker@gmail.com</a>'
      ),
      uiTag('div', { style: 'margin-bottom: 8px;' }, '⏱️ <strong>Response Window:</strong> We typically respond within 24 hours.'),
      uiTag('div', {},
        '📖 <strong>Self-Help:</strong> Need quick answers? Check our <a href="javascript:void(0)" onclick="switchTab(\'help\')" style="color: var(--primary); font-weight: 700; text-decoration: none;">Help &amp; User Guide</a> tab for step-by-step instructions.'
      )
    ])
  ]);

  const ticketsBody = familyTickets.length === 0
    ? uiTag('div', { style: 'text-align: center; padding: 24px 10px; color: var(--text-muted); font-size: 13px;' }, [
        uiTag('div', { style: 'font-size: 28px; margin-bottom: 6px;' }, '📬'),
        'No support requests submitted yet. Use the form to reach out to our team whenever you need help!'
      ])
    : uiTag('div', { style: 'display: flex; flex-direction: column; gap: 10px;' }, familyTickets.map(renderSupportTicketCard));

  const recentTicketsCard = uiTag('div', { className: 'card', style: 'margin-bottom: 0;' }, [
    uiTag('h3', { style: 'font-size: 15px; font-weight: 800; color: var(--text-main); margin-bottom: 12px; display: flex; align-items: center; justify-content: space-between;' }, [
      uiTag('span', {}, '📋 My Recent Requests'),
      uiTag('span', { className: 'badge badge-primary', style: 'font-size: 11px;' }, String(familyTickets.length))
    ]),
    ticketsBody
  ]);

  const rightColumn = uiTag('div', {}, [officialInfoCard, recentTicketsCard]);
  const grid = uiTag('div', { style: 'display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 20px; align-items: start;' }, [
    leftCard,
    rightColumn
  ]);

  return heroCard + grid;
}

async function handleSupportFormSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const replyEmail = form.replyEmail.value.trim();
  const category = form.category.value;
  const subject = form.subject.value.trim();
  const message = form.message.value.trim();

  const currentFamily = store.getCurrentFamily();
  const currentUser = store.getCurrentUser();

  if (!replyEmail || !replyEmail.includes('@')) {
    showToast('Please enter a valid email address for replies.', 'warning');
    return;
  }

  const submitBtn = document.getElementById('support-submit-btn');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '⏳ Sending Message...';
  }

  const ticketNumber = 'TKT-' + Math.floor(1000 + Math.random() * 9000);
  const ticket = {
    id: 'tkt_' + Date.now(),
    ticketNumber,
    familyId: currentFamily ? currentFamily.id : null,
    familyName: currentFamily ? currentFamily.name : 'Unknown Family',
    familyCode: currentFamily ? currentFamily.code : 'N/A',
    parentName: currentUser ? currentUser.name : 'Parent',
    replyEmail,
    category,
    subject,
    message,
    status: 'open',
    createdAt: new Date().toISOString()
  };

  store.addSupportTicket(ticket);

  try {
    const emailPayload = {
      _subject: `[KST Support ${ticketNumber}] ${category}: ${subject}`,
      name: `${currentUser ? currentUser.name : 'Parent'} (${currentFamily ? currentFamily.name : ''} - ${currentFamily ? currentFamily.code : ''})`,
      email: replyEmail,
      family_code: currentFamily ? currentFamily.code : 'N/A',
      category,
      message: `TICKET: ${ticketNumber}\nFAMILY: ${currentFamily ? currentFamily.name : ''} (${currentFamily ? currentFamily.code : ''})\nPARENT: ${currentUser ? currentUser.name : ''}\nREPLY TO: ${replyEmail}\nCATEGORY: ${category}\n\nMESSAGE:\n${message}`,
      _captcha: 'false'
    };

    fetch('https://formsubmit.co/ajax/kidsstudytracker@gmail.com', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(emailPayload)
    }).catch(err => console.warn('Email gateway notice:', err));
  } catch (err) {
    console.warn('Email dispatch skipped:', err);
  }

  showToast(`🎉 Support ticket ${ticketNumber} submitted! We will reply to ${replyEmail} shortly.`, 'success');
  form.reset();
  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.innerHTML = '🚀 Send Support Message ➔';
  }
  renderApp();
}
