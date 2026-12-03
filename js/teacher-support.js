/**
 * Kids Study Tracker - Teacher Contact Support & Help Desk
 * Function-oriented UI built with ui-kit.js
 */

function renderTeacherSupportTab(currentUser, activeCls) {
  const currentFamily = store.getCurrentFamily();
  const teacherEmail = (currentUser && currentUser.email) || (currentFamily && currentFamily.parentEmail) || '';
  const instName = (activeCls && activeCls.institution) || (currentUser && currentUser.institution) || (currentUser && currentUser.name) || 'Teacher Workspace';
  const teacherCode = (currentUser && currentUser.teacherCode) || (currentFamily && currentFamily.code) || 'TCH';
  const teacherTickets = store.getSupportTicketsForTeacher(currentUser ? currentUser.id : null, currentFamily ? currentFamily.id : null);

  const heroCard = uiTag('div', {
    className: 'card',
    style: 'background: linear-gradient(135deg, #4338ca 0%, #6d28d9 100%); color: #ffffff; padding: 24px 20px; border-radius: var(--radius-md); margin-bottom: 20px; box-shadow: var(--shadow-md);'
  }, [
    uiTag('div', { style: 'font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; opacity: 0.9;' }, 'Direct Help Desk &amp; Inquiries'),
    uiTag('h2', { style: 'font-size: 22px; font-weight: 800; margin: 4px 0 8px; color: #ffffff;' }, '🎧 Contact Support &amp; Feedback'),
    uiTag('p', { style: 'font-size: 13px; margin: 0; opacity: 0.95; line-height: 1.5; max-width: 650px;' },
      'Have questions about classrooms, student enrollments, weekly tasks, reports, or spotted an issue? Send us a direct message here and our support team will reply to your registered email.'
    )
  ]);

  const workspaceSummary = uiTag('div', {
    style: 'background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 10px 14px; margin-bottom: 16px; font-size: 12px; color: var(--text-muted); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;'
  }, [
    uiTag('div', {}, [
      uiTag('span', {}, `Institution: <strong>${escapeHtml(instName)}</strong>`),
      uiTag('span', { style: 'margin: 0 4px;' }, '•'),
      uiTag('span', { className: 'family-code-badge', style: 'font-size: 11px;' }, escapeHtml(teacherCode))
    ]),
    uiTag('div', {}, `Teacher: <strong>${escapeHtml(currentUser ? currentUser.name : 'Teacher')}</strong>`)
  ]);

  const categoryOptions = [
    { value: 'Classroom & Student Setup', label: '🏫 Classroom & Student Setup' },
    { value: 'Tasks & Weekly Cycle', label: '📝 Tasks, Due Dates & Reviews' },
    { value: 'Reports & Parent Cards', label: '📈 Reports & Parent Progress Cards' },
    { value: 'Technical Issue', label: '⚙️ App Issue or Bug Report' },
    { value: 'Feature Suggestion', label: '💡 Feature Request & Feedback' }
  ];

  const reqMark = '<span style="color: #dc2626;">*</span>';
  const supportForm = uiTag('form', { onsubmit: 'handleTeacherSupportFormSubmit(event)' }, [
    uiTag('div', { className: 'form-group' }, [
      uiTag('label', { className: 'form-label' }, `Your Email for Replies ${reqMark}`),
      uiInput({ type: 'email', name: 'replyEmail', value: teacherEmail, placeholder: 'e.g. teacher@gmail.com', required: true }),
      uiTag('small', { style: 'color: var(--text-muted); font-size: 11px;' }, 'Our support reply will be sent directly to this email address.')
    ]),
    uiTag('div', { className: 'form-group' }, [
      uiTag('label', { className: 'form-label' }, `Support Category ${reqMark}`),
      uiSelect({ name: 'category', options: categoryOptions, value: 'Classroom & Student Setup', required: true })
    ]),
    uiTag('div', { className: 'form-group' }, [
      uiTag('label', { className: 'form-label' }, `Subject / Topic ${reqMark}`),
      uiInput({ type: 'text', name: 'subject', placeholder: 'e.g. Need help exporting monthly classroom report', required: true })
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
      id: 'teacher-support-submit-btn',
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
        '📖 <strong>Self-Help:</strong> Need quick answers? Check our <a href="javascript:void(0)" onclick="switchTeacherHubTab(\'help\')" style="color: var(--primary); font-weight: 700; text-decoration: none;">Help &amp; User Guide</a> tab for step-by-step instructions.'
      )
    ])
  ]);

  const ticketsBody = teacherTickets.length === 0
    ? uiTag('div', { style: 'text-align: center; padding: 24px 10px; color: var(--text-muted); font-size: 13px;' }, [
        uiTag('div', { style: 'font-size: 28px; margin-bottom: 6px;' }, '📬'),
        'No support requests submitted yet. Use the form to reach out to our team whenever you need help!'
      ])
    : uiTag('div', { style: 'display: flex; flex-direction: column; gap: 10px;' }, teacherTickets.map(renderSupportTicketCard));

  const recentTicketsCard = uiTag('div', { className: 'card', style: 'margin-bottom: 0;' }, [
    uiTag('h3', { style: 'font-size: 15px; font-weight: 800; color: var(--text-main); margin-bottom: 12px; display: flex; align-items: center; justify-content: space-between;' }, [
      uiTag('span', {}, '📋 My Recent Requests'),
      uiTag('span', { className: 'badge badge-primary', style: 'font-size: 11px;' }, String(teacherTickets.length))
    ]),
    ticketsBody
  ]);

  const grid = uiTag('div', { style: 'display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 310px), 1fr)); gap: 20px; align-items: start;' }, [
    leftCard,
    uiTag('div', {}, [officialInfoCard, recentTicketsCard])
  ]);

  return heroCard + grid;
}

async function handleTeacherSupportFormSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const replyEmail = form.replyEmail.value.trim();
  const category = form.category.value;
  const subject = form.subject.value.trim();
  const message = form.message.value.trim();

  const currentFamily = store.getCurrentFamily();
  const currentUser = store.getCurrentUser();
  const activeCls = activeTeacherClassroomId ? store.getClassroomById(activeTeacherClassroomId) : null;

  if (!replyEmail || !replyEmail.includes('@')) {
    showToast('Please enter a valid email address for replies.', 'warning');
    return;
  }

  const submitBtn = document.getElementById('teacher-support-submit-btn');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '⏳ Sending Message...';
  }

  const instName = (activeCls && activeCls.institution) || (currentUser && currentUser.institution) || (currentUser && currentUser.name) || 'Teacher Workspace';
  const teacherCode = (currentUser && currentUser.teacherCode) || (currentFamily && currentFamily.code) || 'TCH';
  const ticketNumber = 'TKT-' + Math.floor(1000 + Math.random() * 9000);
  const ticket = {
    id: 'tkt_' + Date.now(),
    ticketNumber,
    portal: 'teacher',
    teacherId: currentUser ? currentUser.id : null,
    submittedByUserId: currentUser ? currentUser.id : null,
    familyId: currentFamily ? currentFamily.id : null,
    familyName: instName,
    familyCode: teacherCode,
    parentName: currentUser ? currentUser.name : 'Teacher',
    classroomName: activeCls ? activeCls.name : '',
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
      _subject: `[KST Teacher Support ${ticketNumber}] ${category}: ${subject}`,
      name: `${currentUser ? currentUser.name : 'Teacher'} (${instName} - ${teacherCode})`,
      email: replyEmail,
      family_code: teacherCode,
      category,
      message: `TICKET: ${ticketNumber}\nPORTAL: Teacher Hub\nINSTITUTION: ${instName} (${teacherCode})\nCLASSROOM: ${activeCls ? activeCls.name : 'N/A'}\nTEACHER: ${currentUser ? currentUser.name : ''}\nREPLY TO: ${replyEmail}\nCATEGORY: ${category}\n\nMESSAGE:\n${message}`,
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
