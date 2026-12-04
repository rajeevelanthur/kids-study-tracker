/**
 * Kids Study Tracker - Super Admin Platform Settings & Quota Limits
 * Manages global configurable limits synced via app_settings/classroom_quota.
 */

function handleSaSaveQuotaSubmit(e) {
  e.preventDefault();
  if (typeof store.saveClassroomQuotaConfig !== 'function') return;

  const freeActive = Number(document.getElementById('sa-quota-free-active')?.value || 1);
  const freeArchived = Number(document.getElementById('sa-quota-free-archived')?.value || 5);
  const freeStudents = Number(document.getElementById('sa-quota-free-students')?.value || 10);

  const instActive = Number(document.getElementById('sa-quota-inst-active')?.value || 10);
  const instArchived = Number(document.getElementById('sa-quota-inst-archived')?.value || 25);
  const instStudents = Number(document.getElementById('sa-quota-inst-students')?.value || 50);

  const familyMaxStudents = Number(document.getElementById('sa-quota-family-students')?.value || 5);

  store.saveClassroomQuotaConfig({
    freelancerRules: {
      maxActiveClassrooms: freeActive,
      maxArchivedClassrooms: freeArchived,
      maxStudentsPerClassroom: freeStudents
    },
    rules: {
      maxActiveClassrooms: instActive,
      maxArchivedClassrooms: instArchived,
      maxStudentsPerClassroom: instStudents
    },
    familyRules: {
      maxStudentsPerFamily: familyMaxStudents
    }
  });

  showToast('⚙️ Quota Limits saved & synced to Cloud!', 'success');
  renderApp();
}

function renderSuperAdminSettingsTab() {
  return renderSaQuotaSettingsTab();
}

function renderSaQuotaSettingsTab() {
  const quotaCfg = typeof store.getClassroomQuotaConfig === 'function'
    ? store.getClassroomQuotaConfig()
    : {
        rules: { maxActiveClassrooms: 10, maxArchivedClassrooms: 25, maxStudentsPerClassroom: 50 },
        freelancerRules: { maxActiveClassrooms: 1, maxArchivedClassrooms: 5, maxStudentsPerClassroom: 10 },
        familyRules: { maxStudentsPerFamily: 5 }
      };

  return uiTag('div', { class: 'card sa-inst-form-card' }, [
    uiTag('div', { class: 'sa-mb-16' }, [
      uiTag('h3', { class: 'sa-inst-heading' }, '⚙️ Platform Settings & Quota Limits'),
      uiTag('p', { class: 'sa-inst-subheading' }, 'Configure global limits for Family Mode, Freelancer Educators, and Institution Teachers without code changes. Updates sync to Firebase Cloud immediately.')
    ]),
    uiTag('form', { onsubmit: 'handleSaSaveQuotaSubmit(event)' }, [
      uiTag('div', { class: 'sa-quota-grid' }, [
        uiTag('div', { class: 'sa-quota-box is-freelancer' }, [
          uiTag('div', { class: 'sa-quota-box-head' }, [
            uiTag('span', { class: 'sa-quota-box-title' }, '🆓 Freelancer Plan'),
            uiBadge('Restricted Tier', 'solid-amber')
          ]),
          uiFormGroup('Max Active Classrooms *', uiInput({
            id: 'sa-quota-free-active',
            type: 'number',
            min: 1,
            max: 100,
            required: true,
            value: quotaCfg.freelancerRules.maxActiveClassrooms
          })),
          uiFormGroup('Max Archived Classrooms *', uiInput({
            id: 'sa-quota-free-archived',
            type: 'number',
            min: 0,
            max: 100,
            required: true,
            value: quotaCfg.freelancerRules.maxArchivedClassrooms
          })),
          uiFormGroup('Max Students per Classroom *', uiInput({
            id: 'sa-quota-free-students',
            type: 'number',
            min: 1,
            max: 500,
            required: true,
            value: quotaCfg.freelancerRules.maxStudentsPerClassroom
          }))
        ]),
        uiTag('div', { class: 'sa-quota-box is-institution' }, [
          uiTag('div', { class: 'sa-quota-box-head' }, [
            uiTag('span', { class: 'sa-quota-box-title' }, '🏛️ Institution Teacher Plan'),
            uiBadge('Full Capacity', 'solid-emerald')
          ]),
          uiFormGroup('Max Active Classrooms *', uiInput({
            id: 'sa-quota-inst-active',
            type: 'number',
            min: 1,
            max: 500,
            required: true,
            value: quotaCfg.rules.maxActiveClassrooms
          })),
          uiFormGroup('Max Archived Classrooms *', uiInput({
            id: 'sa-quota-inst-archived',
            type: 'number',
            min: 0,
            max: 500,
            required: true,
            value: quotaCfg.rules.maxArchivedClassrooms
          })),
          uiFormGroup('Max Students per Classroom *', uiInput({
            id: 'sa-quota-inst-students',
            type: 'number',
            min: 1,
            max: 1000,
            required: true,
            value: quotaCfg.rules.maxStudentsPerClassroom
          }))
        ]),
        uiTag('div', { class: 'sa-quota-box' }, [
          uiTag('div', { class: 'sa-quota-box-head' }, [
            uiTag('span', { class: 'sa-quota-box-title' }, '🏡 Family Plan'),
            uiBadge('Parent Mode', 'solid-indigo')
          ]),
          uiFormGroup('Max Students per Family *', uiInput({
            id: 'sa-quota-family-students',
            type: 'number',
            min: 1,
            max: 50,
            required: true,
            value: (quotaCfg.familyRules && quotaCfg.familyRules.maxStudentsPerFamily) || 5
          })),
          uiTag('p', { style: 'font-size:12px;color:var(--text-muted);margin:4px 0 0;' },
            'Controls how many student profiles a parent can create in Family mode. Syncs immediately.'
          )
        ])
      ]),
      uiTag('div', { class: 'sa-modal-actions-end sa-mt-16' }, [
        uiTag('button', { type: 'submit', id: 'sa-save-quota-btn', class: 'btn btn-primary sa-btn-add-admin' }, '💾 Save Quota Limits')
      ])
    ])
  ]);
}
