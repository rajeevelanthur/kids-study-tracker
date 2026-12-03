/**
 * Kids Study Tracker - Parent Help & Learning Center
 * Data-driven & function-oriented UI built with ui-kit.js
 */

function renderHelpTopicCard({ icon, title, subtitle = '', steps = [], extraHtml = '' }) {
  const header = uiTag('div', { className: 'help-topic-header' }, [
    uiTag('span', { style: 'font-size: 22px;' }, icon),
    uiTag('h3', { className: 'help-topic-title' }, title)
  ]);

  const subtitleEl = subtitle
    ? uiTag('p', { style: 'font-size: 13px; color: var(--text-muted); margin-bottom: 12px;' }, subtitle)
    : '';

  const stepsList = steps.length > 0
    ? uiTag('div', { className: 'help-step-list' },
        steps.map((stepHtml, idx) =>
          uiTag('div', { className: 'help-step-item' }, [
            uiTag('span', { className: 'help-step-num' }, String(idx + 1)),
            uiTag('div', {}, stepHtml)
          ])
        )
      )
    : '';

  return uiTag('div', { className: 'help-topic-card' }, [header, subtitleEl, stepsList, extraHtml]);
}

function renderHelpPwaInstallBoxes() {
  const platforms = [
    {
      title: '🤖 Android (Google Chrome)',
      color: '#16a34a',
      steps: [
        'Open the site in Google Chrome.',
        'Tap the 3-dots menu (<strong>⋮</strong>) in the top-right corner.',
        'Tap <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.',
        'Tap <strong>Install</strong> to add the icon to your home screen.'
      ]
    },
    {
      title: '🍎 iPhone &amp; iPad (Safari)',
      color: '#2563eb',
      steps: [
        'Open the site in Apple Safari.',
        'Tap the <strong>Share</strong> button (box with upward arrow).',
        'Scroll down and tap <strong>"Add to Home Screen"</strong>.',
        'Tap <strong>Add</strong> in the top-right corner.'
      ]
    }
  ];

  return uiTag('div', { style: 'display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; margin-top: 10px;' },
    platforms.map(p =>
      uiTag('div', { style: 'background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 12px 14px;' }, [
        uiTag('div', { style: `font-weight: 700; color: ${p.color}; font-size: 14px; margin-bottom: 6px;` }, p.title),
        uiTag('ol', { style: 'padding-left: 18px; font-size: 12.5px; color: var(--text-main); line-height: 1.5; margin: 0;' },
          p.steps.map(s => uiTag('li', {}, s))
        )
      ])
    )
  );
}

function renderHelpFaqTopic() {
  const faqs = [
    [
      'Q: How do I contact support or report an issue?',
      'A: Click the <strong>"🎧 Contact Support"</strong> tab in the navigation menu. Select an inquiry category, type your question, and submit. Our support team will reply directly to your registered email address from <code>kidsstudytracker@gmail.com</code>.'
    ],
    [
      'Q: Why is a parent email address required?',
      'A: The parent email address ensures family workspace security, verifies legitimate account registration, and allows our support team to respond directly to your help inquiries.'
    ],
    [
      'Q: What if my child forgets their 4-digit PIN?',
      'A: Parents can easily view and change any child\'s PIN at any time. Go to the Parent Dashboard, choose the child from the topbar, click <strong>"✏️ Edit Profile"</strong> on their banner, enter a new 4-digit PIN, and save.'
    ],
    [
      'Q: Can both father and mother access the tracker from separate phones?',
      'A: Yes! Both parents can sign in using the same <strong>Family Code</strong> and <strong>Parent PIN</strong> on their phones. All updates synchronize in real time through Google Firebase cloud sync.'
    ],
    [
      'Q: How do I change the color theme?',
      'A: Click the <strong>"🎨 Theme"</strong> button in the top bar. You can choose from 6 beautiful color palettes: Classic Indigo, Emerald Forest, Sunset Amber, Ocean Breeze, Sweet Candy, or Midnight Dark.'
    ],
    [
      'Q: How can I back up my family\'s records?',
      'A: Go to <strong>"Curriculum &amp; Categories"</strong> ➡️ <em>Section 3: Local Backup</em>. Click <strong>"💾 Download Backup (.json)"</strong> to save an offline copy of all tasks, student profiles, and reward records.'
    ]
  ];

  const itemsHtml = faqs.map(([q, a]) =>
    uiTag('div', { className: 'help-faq-item' }, [
      uiTag('div', { className: 'help-faq-q' }, q),
      uiTag('div', { className: 'help-faq-a' }, a)
    ])
  ).join('');

  return renderHelpTopicCard({
    icon: '❓',
    title: '8. Frequently Asked Questions (FAQ)',
    extraHtml: itemsHtml
  });
}

function renderParentHelpTab() {
  const currentFamily = store.getCurrentFamily();
  const familyCode = escapeHtml(currentFamily ? currentFamily.code : 'KIDS101');

  const heroBanner = uiTag('div', { className: 'help-hero-card' }, [
    uiTag('div', { style: 'font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; opacity: 0.9;' }, 'Documentation &amp; User Manual'),
    uiTag('h2', { style: 'font-size: 20px; font-weight: 800; margin: 4px 0 6px; color: #ffffff;' }, '❓ Help &amp; Learning Center'),
    uiTag('p', { style: 'font-size: 13px; margin: 0; opacity: 0.95; line-height: 1.4;' },
      'Everything you need to know about setting up routines, awarding reward points, approving homework, and installing the app on your phones.'
    )
  ]);

  const kpiBullets = uiTag('ul', { style: 'margin: 4px 0 0 16px; padding: 0; font-size: 12.5px; color: var(--text-muted); line-height: 1.5;' }, [
    uiTag('li', {}, '<strong>Weekly Completion:</strong> Visual circular gauge displaying completion percentage and total tasks done this study week.'),
    uiTag('li', {}, '<strong>Needs Approval Alert:</strong> Real-time counter of study tasks submitted by the student ready for your review.'),
    uiTag('li', {}, '<strong>Today\'s Focus:</strong> Pending vs completed count for today\'s scheduled study sessions with today\'s date badge.'),
    uiTag('li', {}, '<strong>Weekend Target:</strong> Active weekend reward goal and percentage of target stars accumulated so far.')
  ]);

  const topics = [
    renderHelpTopicCard({
      icon: '👨‍👩‍👧',
      title: '1. Getting Started &amp; Student Setup',
      subtitle: 'Connect your entire household with one private workspace code and personal student PINs.',
      steps: [
        `<strong>Family Code:</strong> Your private family code is <code style="background: var(--bg-surface-alt); padding: 2px 7px; border-radius: 4px; font-weight: 800; color: var(--primary); border: 1px solid var(--border-color);">${familyCode}</code>. Share this code with your kids so they can sign in from their phone, tablet, or PC.`,
        '<strong>Adding Children:</strong> Click <strong>"➕ Add Child"</strong> in the top bar to create a profile. Set their Name, Avatar, Standard (Classes 1–10), Syllabus (Kerala State or CBSE), and a secret 4-digit student PIN.',
        `<strong>Student Login:</strong> Open this app on the child's device, enter the Family Code (<code style="color: var(--primary); font-weight: 700;">${familyCode}</code>) and their 4-digit PIN. They will see a cheerful dashboard with their daily checklist!`
      ]
    }),
    renderHelpTopicCard({
      icon: '📊',
      title: '2. Executive Dashboard &amp; Real-Time Monitoring',
      subtitle: 'Get an instant executive birds-eye view of your child\'s weekly momentum, pending approvals, and syllabus health.',
      steps: [
        `<strong>4 Top KPI Health Cards:</strong>${kpiBullets}`,
        '<strong>One-Click \'Needs Approval\' Action Feed:</strong> When a child submits written homework, a dedicated review card appears directly on the executive dashboard. Click <strong>"✅ Review &amp; Approve"</strong> to inspect their work, write encouragement, and award stars &amp; stickers without switching tabs.',
        '<strong>Subject Study Distribution (SVG Donut Chart):</strong> Analyzes where your child spends study time across Malayalam, English, Mathematics, Science, and Social Studies. Color-coded slices and percentages help prevent subject imbalance.',
        '<strong>Curriculum Balance &amp; Missed Subjects Alert:</strong> The dashboard automatically cross-checks your child\'s class syllabus against active tasks and flags unattended subjects (e.g. Hindi, Science). Click <strong>"➕ Assign Study Task for Missed Subjects"</strong> to instantly schedule lessons for neglected areas.'
      ]
    }),
    renderHelpTopicCard({
      icon: '📋',
      title: '3. Assigning Daily Tasks &amp; Habits',
      steps: [
        '<strong>Assign Task &amp; Priority:</strong> Go to the <strong>"➕ Assign Task"</strong> tab. Pick the subject, study category (Reading, Homework, Revision), set <strong>Task Priority</strong> (<code>🔴 High</code>, <code>🟡 Medium</code>, <code>🟢 Low</code>), write specific instructions, and set the reward points (default 10 pts). Active tasks automatically sort High priority first.',
        '<strong>Duplicate Routine Tasks:</strong> For recurring daily homework (like Daily Math Practice), click the <strong>"📋 Duplicate"</strong> button on any task card to instantly schedule it again without retyping.',
        '<strong>Detailed Reports &amp; Priority Filter:</strong> In <strong>"📈 Detailed Reports"</strong>, view the <strong>Priority</strong> column, filter tasks by Priority (High/Medium/Low), and export reports to CSV with Priority included.',
        '<strong>Automatic Carryover:</strong> If a task is not finished on the assigned date, it automatically carries over to the next day as <em>"⚠️ Carried Over"</em> until it is completed.'
      ]
    }),
    renderHelpTopicCard({
      icon: '📬',
      title: '4. Student Submission &amp; Parent Approval',
      subtitle: 'Maintain high study standards with two-way verification before points are credited to the student\'s wallet.',
      steps: [
        '<strong>Child Submits:</strong> After finishing reading or writing, the student clicks <em>"📬 Submit for Parent Approval"</em> on their phone.',
        '<strong>Comments &amp; @Mentions:</strong> Tap <strong>"💬 N Comments"</strong> on any active or submitted task to chat with your child (private on Home tasks; shared Class Discussion on Classroom tasks). Type <code>@</code> to mention participants, delete your own comments with <code>🗑️</code>, and view read-only history after completion.',
        '<strong>Parent Approves:</strong> On the Parent Dashboard, review their work and click <strong>"✅ Approve (+Points)"</strong>. You can award encouraging digital stickers (⭐ 🌟 🏆 🚀 💯) and write a proud remark.',
        '<strong>Needs Revision:</strong> If homework is messy or incomplete, click <strong>"🔄 Needs Revision"</strong>. It will be sent back to the child\'s pending list with a friendly revision note.'
      ]
    }),
    renderHelpTopicCard({
      icon: '🏆',
      title: '5. Weekend Prizes, Target Stars &amp; Trophies',
      steps: [
        '<strong>Set Target Stars:</strong> In the <strong>"🏆 Weekend Prize"</strong> tab, enter an agreed weekend reward (e.g., <em>"Beach Outing &amp; Ice Cream"</em>) and the goal stars needed (e.g., <em>100 points</em>).',
        '<strong>Target Unlocked:</strong> When the student earns 100 points during the week, festive confetti fires on their screen with the message <em>"Target Unlocked!"</em>.',
        '<strong>Mark Reward Given:</strong> Over the weekend, click <em>"🎁 Mark Reward Given"</em> to permanently record the prize in the child\'s <strong>📜 Trophy Case</strong>.'
      ]
    }),
    renderHelpTopicCard({
      icon: '📱',
      title: '6. Install as Mobile App (Android &amp; iOS)',
      subtitle: 'You don\'t need app stores. This web app installs directly onto your phone screen with full offline caching!',
      extraHtml: renderHelpPwaInstallBoxes()
    }),
    renderHelpTopicCard({
      icon: '🎧',
      title: '7. Contact Support &amp; Help Desk',
      subtitle: 'Have a question about routines, point allocations, or spotted an issue? Our direct helpdesk is built right into your dashboard.',
      steps: [
        '<strong>Submit Inquiries:</strong> Click the <strong>"🎧 Contact Support"</strong> tab in the navigation menu. Select a category (e.g., <em>Curriculum &amp; Syllabus Question</em> or <em>Bug Report</em>), write your message, and submit.',
        '<strong>Direct Email Replies:</strong> Your ticket is immediately logged with a tracking number (e.g., <code>TKT-1042</code>) and delivered to <strong>kidsstudytracker@gmail.com</strong>. Our team replies directly to your verified parent email address.',
        '<strong>Live Ticket Tracking:</strong> View the live status (<code>🟢 Open</code> or <code>✅ Resolved</code>) of all your past requests in the <strong>"My Recent Requests"</strong> section of the support page.'
      ],
      extraHtml: uiTag('div', { style: 'margin-top: 14px;' },
        uiButton({
          label: '🎧 Open Contact Support Tab',
          variant: 'outline-primary',
          onclick: "switchTab('support')",
          style: 'padding: 6px 14px; font-size: 12px; font-weight: 700;'
        })
      )
    }),
    renderHelpFaqTopic()
  ];

  return heroBanner + topics.join('');
}
