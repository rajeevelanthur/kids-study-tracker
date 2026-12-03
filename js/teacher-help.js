/**
 * Kids Study Tracker - Teacher Help & Learning Center
 * Data-driven & function-oriented UI built with ui-kit.js
 */

function renderTeacherHelpTab(currentUser, classrooms, activeCls) {
  const sampleCode = escapeHtml(activeCls ? activeCls.code : (classrooms[0] ? classrooms[0].code : 'CLS-101'));
  const instName = escapeHtml((activeCls && activeCls.institution) || (currentUser && currentUser.institution) || (currentUser && currentUser.name) || 'Your Institution');
  const quotaCfg = (typeof store !== 'undefined' && typeof store.getClassroomQuotaConfig === 'function')
    ? store.getClassroomQuotaConfig()
    : {
        rules: { maxActiveClassrooms: 10, maxArchivedClassrooms: 25, maxStudentsPerClassroom: 50 },
        freelancerRules: { maxActiveClassrooms: 1, maxArchivedClassrooms: 5, maxStudentsPerClassroom: 10 }
      };
  const fRules = quotaCfg.freelancerRules;
  const iRules = quotaCfg.rules;

  const heroBanner = uiTag('div', { className: 'help-hero-card' }, [
    uiTag('div', { style: 'font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; opacity: 0.9;' }, 'Teacher Hub Manual &amp; FAQ'),
    uiTag('h2', { style: 'font-size: 20px; font-weight: 800; margin: 4px 0 6px; color: #ffffff;' }, '❓ Teacher Help &amp; Learning Center'),
    uiTag('p', { style: 'font-size: 13px; margin: 0; opacity: 0.95; line-height: 1.45;' },
      'Everything you need to know about Institution &amp; Freelancer workspaces, creating classrooms, approving students, assigning tasks, reviewing homework with stickers, posting notices, and generating reports.'
    )
  ]);

  const topics = [
    {
      icon: '🏫',
      title: '1. Getting Started, Institutions &amp; Classroom Setup',
      steps: [
        `<strong>Institution vs. Freelancer Workspace:</strong> Teachers linked to a registered <strong>Institution ID</strong> (<code>INST-XXXXXX</code>) get full capacity (up to <strong>${iRules.maxActiveClassrooms}</strong> active classrooms, <strong>${iRules.maxStudentsPerClassroom}</strong> students/class) with their Institution Name (<code>${instName}</code>) locked for consistency. Independent tutors joining as a <strong>Freelancer</strong> (<code>FREE-XXXXXXXX</code>) can manage up to <strong>${fRules.maxActiveClassrooms}</strong> active classroom, <strong>${fRules.maxArchivedClassrooms}</strong> archived classrooms, and <strong>${fRules.maxStudentsPerClassroom}</strong> students per class.`,
        `<strong>Create a Classroom:</strong> Click <strong>"➕ New Classroom"</strong> in the sidebar or inside <strong>"🏫 Classrooms"</strong>. Enter your Classroom Name, Syllabus, Class/Standard, and Subject (your Institution Name is auto-filled; locked 🔒 for Institution teachers, editable for Freelancers).`,
        `<strong>Share Class Code &amp; Invite Link:</strong> Every classroom gets a unique code (e.g., <code>${sampleCode}</code>). Use <strong>"📋 Code"</strong> to copy just the code, or <strong>"🔗 Link"</strong> to copy a direct join link for WhatsApp/Parent groups.`,
        '<strong>Switch Classrooms Anytime:</strong> Click the green <strong>Classroom Pill</strong> in the sidebar or top bar to open the <strong>Switch Classroom</strong> sheet and jump between your active classrooms.'
      ]
    },
    {
      icon: '🎓',
      title: '2. Student Join Requests &amp; Directory',
      steps: [
        '<strong>Approve or Decline Requests:</strong> When a parent or student requests to join using your Class Code, it appears in <strong>"🚪 Pending Join Requests"</strong> on the Dashboard. Click <strong>"ℹ️ Details"</strong> to inspect their Class, Syllabus, Family, and Parent email before clicking <strong>"✓ Approve"</strong>.',
        '<strong>Students Directory:</strong> Open the <strong>"🎓 Students"</strong> tab to search students by name or parent, check their completion progress bar and points, or click <strong>"➕ Assign Task"</strong>, <strong>"📋 Active (N)"</strong> (to view that student\'s current active tasks), or <strong>"📄 Report"</strong> directly.'
      ]
    },
    {
      icon: '📊',
      title: '3. Dashboard &amp; Interactive Widgets',
      steps: [
        '<strong>🍩 Weekly Task Status Donut Chart:</strong> Hover over any slice or legend item (<em>Completed</em>, <em>Awaiting Review</em>, <em>Due Today</em>, <em>Overdue</em>, <em>Upcoming</em>) to inspect live counts. <strong>Click any slice</strong> to jump straight to the Tasks tab filtered to that status.',
        '<strong>📈 7-Day Activity Trend:</strong> Toggle between <strong>This Week</strong> and <strong>Last 7d</strong>. Click any day bar to inspect that day\'s completed, submitted, and pending task breakdown.',
        '<strong>🎯 Student Progress Rings:</strong> View circular completion rings per student. Click any student row to view their tasks, or click <strong>"➕"</strong> to quickly assign a new task to that student.'
      ]
    },
    {
      icon: '📝',
      title: '4. Task Manager, Weekly Cycle &amp; Due Dates',
      steps: [
        '<strong>Assign Tasks &amp; Priority:</strong> Click <strong>"➕ Assign Task"</strong> in the top bar to assign homework to the <strong>Whole Class</strong> or <strong>Specific Students</strong> with <strong>Task Priority</strong> (<code>🔴 High</code>, <code>🟡 Medium</code>, <code>🟢 Low</code>), optional worksheet links, and Due Date.',
        '<strong>Weekly Cycle &amp; Auto-Carryover:</strong> The Task Manager follows a <strong>Monday–Sunday</strong> study week. Unfinished tasks from previous weeks automatically carry over into <strong>Active Week</strong>, while completed tasks from past weeks are archived cleanly in <strong>Classroom Reports</strong>.',
        '<strong>Likes, Class Discussion &amp; Filters:</strong> Switch between <strong>📚 By Assignment</strong> and <strong>🎓 By Student</strong>, track student <strong>👍 Likes</strong> and <strong>💬 Comments</strong> directly on cards or in <strong>Track &amp; Review</strong>, and filter by week scope or status pills.'
      ]
    },
    {
      icon: '✅',
      title: '5. Homework Review, Stickers &amp; Approval',
      steps: [
        '<strong>Teacher-Exclusive Approval:</strong> Only the <strong>Teacher</strong> can approve, request revision, edit, or delete Classroom Tasks. Parents can monitor progress in their dashboard as read-only (<em>Awaiting Teacher Approval</em>).',
        '<strong>@Mentions &amp; Comment Moderation:</strong> Open <strong>"💬 N Comments"</strong> on any active task to reply to the class—type <code>@</code> to mention specific students. As Classroom Moderator, you can delete any inappropriate comment with <code>🗑️</code>. Completed tasks become read-only.',
        '<strong>Stickers &amp; Quick Remarks:</strong> When approving in <strong>Homework Review Queue</strong> or <strong>Tasks</strong>, pick a digital reward sticker, tap a quick remark chip (or write your own note), and award points. Or click <strong>"↩️"</strong> to send it back for revision with feedback.'
      ]
    },
    {
      icon: '📢',
      title: '6. Notices &amp; Study Materials',
      steps: [
        '<strong>Post Announcements &amp; Links:</strong> Open <strong>"📢 Notices"</strong> in the sidebar to compose announcements. Any <code>https://</code> link pasted inside your message automatically turns into a clickable link, and you can also attach a dedicated Study Material URL.',
        '<strong>Latest Notice Highlight:</strong> Notices are sorted newest-first with a highlighted <strong>🆕 LATEST</strong> badge and date pill so students and parents spot new updates immediately.'
      ]
    },
    {
      icon: '📈',
      title: '7. Parent Progress Cards &amp; Classroom Reports',
      steps: [
        '<strong>Parent Progress Cards:</strong> In <strong>"📄 Parent Cards"</strong>, publish monthly or periodic evaluations using the searchable student dropdown and quick remark chips. Before a parent signs off, you can <strong>✏️ Edit</strong> or <strong>🗑️ Delete</strong> any card; once signed (<code>✍️ Signed by Parent</code>), it is locked.',
        '<strong>Classroom Reports Center:</strong> Open <strong>"📈 Classroom Reports"</strong> for tabular logs across 4 views (<em>Detailed Tasks Log</em>, <em>Student-wise</em>, <em>Assignment Summary</em>, <em>Parent Cards</em>) with <strong>Priority</strong> column &amp; filter, date presets, <strong>⬇️ Export CSV</strong>, <strong>🖨️ Print / PDF</strong>, and <strong>💬 WhatsApp Summary</strong>.'
      ]
    }
  ];

  const faqs = [
    [
      'Q: Can a Parent approve, edit, or delete a Classroom Task?',
      'A: No. Classroom Tasks are managed exclusively by the Teacher who created them. Parents can track whether a task is Pending, Submitted (<em>Awaiting Teacher Approval</em>), or Completed with your sticker and remarks.'
    ],
    [
      'Q: What happens to unfinished tasks when a new week starts?',
      'A: Any task that is not yet completed automatically carries over into the new week\'s <strong>Active Week</strong> list so nothing is forgotten. Completed tasks from previous weeks are preserved in <strong>Classroom Reports</strong>.'
    ],
    [
      'Q: How do students see my Institution or Classroom name on their tasks?',
      'A: Every classroom task displays <strong>🏫 Task from &lt;Classroom Name&gt; (&lt;Institution or Teacher Name&gt;)</strong> on both Student and Parent dashboards.'
    ],
    [
      'Q: Can I edit or delete a Parent Progress Card after sending it?',
      'A: Yes, while its status is <code>⏳ Awaiting Parent Sign-off</code>, you can edit or delete it anytime. Once the parent signs off, the card is locked to preserve official records.'
    ],
    [
      'Q: Where can I view or restore an Archived Classroom?',
      'A: Open <strong>Teacher Account → Classrooms</strong> in the sidebar and switch to the <strong>📦 Archived</strong> tab. You can inspect its details and click <strong>♻️ Restore</strong> anytime.'
    ],
    [
      'Q: Why is the Institution Name field locked (🔒) when I create or edit a classroom?',
      'A: When your Teacher account is linked to a registered Institution (<code>INST-XXXXXX</code>), the Institution Name is locked so all teachers and classrooms in your school stay consistent. Freelancer accounts can edit their Centre Name freely.'
    ],
    [
      'Q: How can a Freelancer Teacher create another classroom or unlock higher student limits?',
      `A: Under the Freelancer Plan (currently <strong>${fRules.maxActiveClassrooms}</strong> active, <strong>${fRules.maxArchivedClassrooms}</strong> archived, <strong>${fRules.maxStudentsPerClassroom}</strong> students/class), you can archive your finished batch to start a new one, or ask your Super Admin to link your account to an Institution ID (<code>INST-XXXXXX</code>) to unlock full capacity.`
    ],
    [
      'Q: How do I contact support or report an issue?',
      'A: Open the <strong>"🎧 Contact Support"</strong> tab in the sidebar or email <strong>kidsstudytracker@gmail.com</strong>. Our team will reply directly to your registered email address.'
    ]
  ];

  const faqHtml = faqs.map(([q, a]) =>
    uiTag('div', { className: 'help-faq-item' }, [
      uiTag('div', { className: 'help-faq-q' }, q),
      uiTag('div', { className: 'help-faq-a' }, a)
    ])
  ).join('') + uiTag('div', { style: 'margin-top: 14px;' },
    uiButton({
      label: '🎧 Open Contact Support Tab',
      variant: 'outline-primary',
      onclick: "switchTeacherHubTab('support')",
      style: 'padding: 6px 14px; font-size: 12px; font-weight: 700;'
    })
  );

  const topicCards = topics.map(renderHelpTopicCard);
  const faqCard = renderHelpTopicCard({
    icon: '❓',
    title: '8. Frequently Asked Questions (FAQ)',
    extraHtml: faqHtml
  });

  return heroBanner + topicCards.join('') + faqCard;
}
