/**
 * Kids Study Tracker - Parent Settings, Curriculum & Local Backup
 * Function-oriented UI built with ui-kit.js
 */

function changeSettingsSyllabus(syllabusType) {
  selectedSettingsSyllabus = syllabusType;
  renderApp();
}

function changeSettingsGrade(val) {
  selectedSettingsGrade = parseInt(val, 10);
  renderApp();
}

function renderSettingsTable(headers, rowsHtml) {
  return uiTag('div', { className: 'item-list-table-wrapper' },
    uiTag('table', { className: 'item-list-table' }, [
      uiTag('thead', {}, uiTag('tr', {}, headers)),
      uiTag('tbody', {}, rowsHtml)
    ])
  );
}

function renderParentSettingsTab() {
  const currentFamily = store.getCurrentFamily();
  const isCbse = selectedSettingsSyllabus === 'cbse';
  const boardName = isCbse ? 'CBSE (Central Board)' : 'Kerala State Syllabus';
  const subjects = store.getSubjectsForGrade(selectedSettingsGrade, selectedSettingsSyllabus);
  const categories = store.getCategories();

  const familyCard = uiTag('div', {
    className: 'card settings-family-card',
    style: 'background: linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%); border-color: #c4b5fd; margin-bottom: 20px;'
  }, uiTag('div', { className: 'settings-family-banner' }, [
    uiTag('div', {}, [
      uiTag('div', { style: 'font-size: 11px; font-weight: 700; color: #6d28d9; text-transform: uppercase; letter-spacing: 0.5px;' }, 'Family Workspace Details'),
      uiTag('h3', { style: 'font-size: 18px; font-weight: 800; color: #4c1d95; margin: 2px 0 6px;' }, `🏡 ${currentFamily ? escapeHtml(currentFamily.name) : 'Family Workspace'}`),
      uiTag('p', { style: 'font-size: 13px; color: #5b21b6; margin: 0;' }, 'Share this Family Code with your kids so they can sign in from their phone, tablet, or browser.')
    ]),
    uiTag('div', { className: 'settings-family-code-box' }, [
      uiTag('span', { style: 'font-size: 11px; font-weight: 700; color: #6d28d9; display: block;' }, 'FAMILY CODE'),
      uiTag('span', { style: 'font-size: 22px; font-weight: 900; color: #5b21b6; letter-spacing: 1.5px;' }, escapeHtml(currentFamily ? currentFamily.code : 'KIDS101'))
    ])
  ]));

  const boardRow = uiTag('div', { className: 'settings-board-row' }, [
    uiTag('div', { className: 'settings-board-col' }, [
      uiTag('span', { style: 'font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; display: block; margin-bottom: 6px;' }, 'Select Curriculum Board'),
      uiTag('div', { className: 'settings-board-pills' }, [
        uiTag('button', {
          type: 'button',
          className: `family-pill-btn ${!isCbse ? 'active' : ''}`,
          onclick: "changeSettingsSyllabus('kerala')"
        }, '🌴 Kerala State Syllabus'),
        uiTag('button', {
          type: 'button',
          className: `family-pill-btn ${isCbse ? 'active' : ''}`,
          onclick: "changeSettingsSyllabus('cbse')"
        }, '🏛️ CBSE (Central Board)')
      ])
    ]),
    uiTag('div', { className: 'settings-grade-col' }, [
      uiTag('label', { style: 'font-size: 13px; font-weight: 600;' }, 'Select Grade / Class:'),
      uiSelect({
        className: 'form-select settings-grade-select',
        onchange: 'changeSettingsGrade(this.value)',
        value: selectedSettingsGrade,
        options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(g => ({ value: g, label: getGradeLabel(g) }))
      })
    ])
  ]);

  const subjectRows = subjects.map(s =>
    uiTag('tr', {}, [
      uiTag('td', { style: 'font-size: 20px;' }, s.icon || '📚'),
      uiTag('td', { style: 'font-weight: 600; color: var(--slate-900);' }, escapeHtml(s.name)),
      uiTag('td', { style: 'text-align: right; white-space: nowrap;' }, [
        uiButton({
          label: '✏️ Edit',
          variant: '',
          onclick: `openEditSubjectModal(${selectedSettingsGrade}, '${s.id}', '${selectedSettingsSyllabus}')`,
          style: 'width:auto; padding:4px 8px; font-size:12px; background:var(--slate-200); color:var(--slate-800);'
        }),
        ' ',
        uiButton({
          label: '🗑️ Delete',
          variant: 'outline-danger',
          onclick: `handleDeleteSubject(${selectedSettingsGrade}, '${s.id}', '${selectedSettingsSyllabus}')`
        })
      ])
    ])
  );

  const subjectsSection = uiTag('div', { className: 'settings-section' }, [
    boardRow,
    uiTag('div', { className: 'settings-active-catalog-banner' }, [
      uiTag('span', {}, `Active Catalog: <strong>${boardName} • ${getGradeLabel(selectedSettingsGrade)}</strong>`),
      uiTag('span', { style: 'font-weight: 700; color: var(--primary);' }, `${subjects.length} Subjects`)
    ]),
    renderSettingsTable([
      uiTag('th', { style: 'width: 50px;' }, 'Icon'),
      uiTag('th', {}, 'Subject Name'),
      uiTag('th', { style: 'text-align: right;' }, 'Action')
    ], subjectRows),
    uiTag('div', { className: 'settings-actions-row' }, [
      uiButton({
        label: `➕ Add Subject to ${isCbse ? 'CBSE' : 'Kerala'} Class ${selectedSettingsGrade}`,
        variant: 'primary',
        onclick: `openAddSubjectModal(${selectedSettingsGrade}, '${selectedSettingsSyllabus}')`
      }),
      uiButton({
        label: `🔄 Reset ${isCbse ? 'CBSE' : 'Kerala'} Class ${selectedSettingsGrade} to Defaults`,
        variant: 'secondary-slate',
        onclick: `handleResetSubjectsForGrade(${selectedSettingsGrade}, '${selectedSettingsSyllabus}')`
      })
    ])
  ]);

  const categoryRows = categories.map(c =>
    uiTag('tr', {}, [
      uiTag('td', { style: 'font-size: 20px;' }, c.icon || '🏷️'),
      uiTag('td', { style: 'font-weight: 600; color: var(--slate-900);' }, escapeHtml(c.label)),
      uiTag('td', {}, uiTag('strong', {}, `⭐ ${c.defaultPoints} pts`)),
      uiTag('td', { style: 'text-align: right; white-space: nowrap;' }, [
        uiButton({
          label: '✏️ Edit Points & Name',
          variant: '',
          onclick: `openEditCategoryModal('${c.id}')`,
          style: 'width:auto; padding:4px 8px; font-size:12px; background:var(--slate-200); color:var(--slate-800);'
        }),
        ' ',
        uiButton({
          label: '🗑️ Delete',
          variant: 'outline-danger',
          onclick: `handleDeleteCategory('${c.id}')`
        })
      ])
    ])
  );

  const categoriesSection = uiTag('div', { className: 'settings-section' }, [
    uiTag('h4', { style: 'font-size: 15px; font-weight: 700; color: var(--slate-900); margin-bottom: 8px;' }, '2. Task Categories & Default Points (Editable)'),
    renderSettingsTable([
      uiTag('th', { style: 'width: 50px;' }, 'Icon'),
      uiTag('th', {}, 'Category Name'),
      uiTag('th', {}, 'Default Points'),
      uiTag('th', { style: 'text-align: right;' }, 'Action')
    ], categoryRows),
    uiTag('div', { className: 'settings-actions-row' }, [
      uiButton({ label: '➕ Add New Category', variant: 'primary', onclick: 'openAddCategoryModal()' }),
      uiButton({ label: '🔄 Reset Categories', variant: 'secondary-slate', onclick: 'handleResetCategories()' })
    ])
  ]);

  const backupSection = uiTag('div', { className: 'settings-section' }, [
    uiTag('h4', { style: 'font-size: 15px; font-weight: 700; color: var(--slate-900); margin-bottom: 6px;' }, '3. Local Backup &amp; Device Portability (Cloud-Ready)'),
    uiTag('p', { style: 'font-size: 12.5px; color: var(--slate-600); margin-bottom: 14px;' },
      'Download a complete backup file (.json) to safeguard student tasks, reward points, and custom curriculum. You can import this file to restore or sync data onto other laptops or mobile devices.'
    ),
    uiTag('div', { className: 'settings-actions-row' }, [
      uiButton({ label: '💾 Download Backup (.json)', variant: 'primary', onclick: 'handleExportBackup()' }),
      uiTag('label', {
        className: 'btn btn-secondary-slate',
        style: 'cursor: pointer; display: inline-flex; align-items: center; justify-content: center; margin: 0;'
      }, [
        '📂 Restore from Backup File',
        uiTag('input', { type: 'file', accept: '.json', onchange: 'handleImportBackup(event)', style: 'display: none;' })
      ])
    ])
  ]);

  const mainCard = uiTag('div', { className: 'card' }, [
    uiTag('div', { className: 'section-head' }, uiTag('h3', { className: 'section-title' }, '⚙️ Admin Curriculum & Category Settings')),
    uiTag('p', { style: 'font-size: 13px; color: var(--slate-600); margin-bottom: 16px;' },
      'As Parent Admin, you can customize subjects for both Kerala State Syllabus and CBSE (Classes 1 to 12 / Plus Two), as well as task categories and default points.'
    ),
    subjectsSection,
    categoriesSection,
    backupSection
  ]);

  return familyCard + mainCard;
}

function handleExportBackup() {
  const jsonStr = store.exportBackup();
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `KidsStudyTracker_Backup_${TODAY_STR}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Data backup downloaded successfully! 💾', 'success');
}

function handleImportBackup(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);
      showConfirmDialog({
        title: 'Restore Data Backup?',
        message: 'This will restore tasks, student profiles, and custom syllabus from the selected backup file. Continue?',
        icon: '⚠️',
        confirmText: 'Restore Backup',
        isDanger: true,
        onConfirm: () => {
          store.importBackup(data);
          showToast('Data restored successfully! ✅', 'success');
          renderApp();
        }
      });
    } catch (err) {
      showToast('Invalid backup file: ' + err.message, 'error');
    }
  };
  reader.readAsText(file);
}
