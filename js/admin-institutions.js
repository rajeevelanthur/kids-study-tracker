/**
 * Kids Study Tracker - Super Admin Institution Registration Module
 * - Register Institutions, Generate Codes, Search & Paginate Directory
 */

var saInstitutionSearch = '';
var saLastRegisteredInstitution = null;
var saInstitutionsPage = 1;
var saInstitutionsPageSize = 10;

function setSaInstitutionSearch(q) {
  saInstitutionSearch = q || '';
  saInstitutionsPage = 1;
  refreshSaInstitutionsListDom();
}

function setSaInstitutionsPage(page) {
  saInstitutionsPage = Math.max(1, Number(page) || 1);
  refreshSaInstitutionsListDom();
}

function setSaInstitutionsPageSize(size) {
  saInstitutionsPageSize = Number(size) || 10;
  saInstitutionsPage = 1;
  refreshSaInstitutionsListDom();
}

function refreshSaInstitutionsListDom() {
  const listWrap = document.getElementById('sa-institutions-list-wrap');
  const titleEl = document.getElementById('sa-institutions-heading');
  if (!listWrap) {
    renderApp();
    return;
  }
  const { listHtml, count } = buildSaInstitutionsList();
  listWrap.innerHTML = listHtml;
  if (titleEl) titleEl.textContent = `🏛️ Registered Institutions (${count})`;
}

function handleSaRegisterInstitutionSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('sa-inst-name')?.value || '';
  const place = document.getElementById('sa-inst-place')?.value || '';
  const pincode = document.getElementById('sa-inst-pincode')?.value || '';

  const res = store.registerInstitution({ name, place, pincode });
  if (res.error) {
    showToast(res.error, 'warning');
    return;
  }

  saLastRegisteredInstitution = res.institution;
  showToast(`Institution registered! Code: ${res.institution.code} 🎉`, 'success');
  renderApp();
}

function copySaInstitutionCode(code, btnEl) {
  if (!code) return;
  const triggerFeedback = () => {
    if (btnEl) {
      if (!btnEl.dataset.origHtml) {
        btnEl.dataset.origHtml = btnEl.innerHTML;
      }
      if (btnEl._copyTimer) clearTimeout(btnEl._copyTimer);
      const isBannerBtn = btnEl.dataset.origHtml.includes('Copy Code');
      btnEl.innerHTML = `<span class="sa-copy-tick">✓</span> ${isBannerBtn ? 'Copied!' : 'Copied'}`;
      btnEl.classList.add('sa-copied-pop');
      btnEl._copyTimer = setTimeout(() => {
        btnEl.classList.remove('sa-copied-pop');
        if (btnEl.dataset.origHtml) {
          btnEl.innerHTML = btnEl.dataset.origHtml;
        }
      }, 1600);
    }
    showToast(`Copied code ${code} 📋`, 'success');
  };

  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    navigator.clipboard.writeText(code)
      .then(triggerFeedback)
      .catch(triggerFeedback);
  } else {
    triggerFeedback();
  }
}

function handleSaDeleteInstitution(instId, instName) {
  showConfirmDialog({
    title: 'Delete Institution?',
    message: `Remove "${instName}" from the registered institutions list?`,
    icon: '🗑️',
    confirmText: 'Yes, Delete',
    isDanger: true,
    onConfirm: () => {
      store.deleteInstitution(instId);
      if (saLastRegisteredInstitution && saLastRegisteredInstitution.id === instId) {
        saLastRegisteredInstitution = null;
      }
      showToast(`Institution "${instName}" deleted.`, 'info');
      renderApp();
    }
  });
}

function buildSaInstitutionsList() {
  const all = typeof store.getInstitutions === 'function' ? store.getInstitutions() : [];
  const q = saInstitutionSearch.trim().toLowerCase();
  const filtered = all.filter(inst => {
    if (!q) return true;
    const hay = `${inst.name || ''} ${inst.place || ''} ${inst.pincode || ''} ${inst.code || ''}`.toLowerCase();
    return hay.includes(q);
  });

  const paged = paginateSaList(filtered, saInstitutionsPage, saInstitutionsPageSize);
  saInstitutionsPage = paged.page;

  const listHtml = filtered.length === 0
    ? uiEmptyState('No institutions registered yet. Use the form above to register your first institution.', 'border:1px dashed var(--border-color);border-radius:12px;')
    : uiTag('div', { className: 't-stu-grid' }, paged.items.map(inst => {
        const instTeachers = typeof store.getInstitutionTeachers === 'function'
          ? store.getInstitutionTeachers(inst.id)
          : [];
        const adminIdSet = new Set(Array.isArray(inst.adminTeacherIds) ? inst.adminTeacherIds : []);
        const adminTeachers = instTeachers.filter(t => adminIdSet.has(t.id) || (t.isInstitutionAdmin && t.adminInstitutionId === inst.id));
        const adminSummary = adminTeachers.length > 0
          ? `<span style="color:#047857;font-weight:700;">👑 Admin: ${adminTeachers.map(t => escapeHtml(t.name)).join(', ')}</span>`
          : '<span style="color:var(--text-muted);">👑 No Admin Assigned</span>';

        return uiTag('div', { className: 't-stu-card sa-inst-card' }, [
          uiTag('div', { className: 't-stu-top' }, [
            uiTag('div', { className: 'sa-minw-0 sa-flex-1' }, [
              uiTag('div', { className: 'sa-row-xs' }, [
                uiTag('span', { className: 'sa-inst-name' }, `🏛️ ${escapeHtml(inst.name)}`),
                uiBadge(inst.code, 'solid-indigo')
              ]),
              uiTag('div', { className: 'sa-inst-meta' },
                `📍 ${escapeHtml(inst.place)} • 📮 PIN: <strong>${escapeHtml(inst.pincode)}</strong>`
              ),
              uiTag('div', { className: 'sa-inst-meta', style: 'margin-top:4px;' },
                `👩‍🏫 ${instTeachers.length} Teacher${instTeachers.length === 1 ? '' : 's'} • ${adminSummary}`
              )
            ]),
            uiTag('div', { className: 'sa-row-xs' }, [
              uiTag('button', {
                type: 'button',
                class: 'btn btn-outline-primary sa-btn-2xs',
                onclick: `openSaInstitutionAdminsModal('${escapeHtml(inst.id)}')`,
                title: 'Assign or Manage Institution Admins'
              }, '👑 Admins'),
              uiTag('button', {
                type: 'button',
                class: 'btn btn-outline-primary sa-btn-2xs',
                onclick: `copySaInstitutionCode('${escapeHtml(inst.code)}', this)`,
                title: 'Copy Institution Code'
              }, '📋 Copy'),
              uiTag('button', {
                type: 'button',
                class: 'btn btn-outline-danger sa-btn-2xs',
                onclick: `handleSaDeleteInstitution('${escapeHtml(inst.id)}', '${escapeHtml(inst.name)}')`,
                title: 'Delete Institution'
              }, '🗑️')
            ])
          ])
        ]);
      })) + renderSaPaginationControls({
        total: paged.total,
        page: paged.page,
        totalPages: paged.totalPages,
        pageSize: saInstitutionsPageSize,
        onPageFn: 'setSaInstitutionsPage',
        onSizeFn: 'setSaInstitutionsPageSize',
        label: 'institutions'
      });

  return { listHtml, count: filtered.length };
}

function renderSaInstitutionRegistrationTab() {
  const { listHtml, count } = buildSaInstitutionsList();

  const successBanner = saLastRegisteredInstitution
    ? uiTag('div', { className: 'sa-inst-success-banner' }, [
        uiTag('div', {}, [
          uiTag('div', { className: 'sa-inst-success-title' }, `✅ Institution Registered: ${escapeHtml(saLastRegisteredInstitution.name)}`),
          uiTag('div', { className: 'sa-inst-success-sub' }, `📍 ${escapeHtml(saLastRegisteredInstitution.place)} • 📮 ${escapeHtml(saLastRegisteredInstitution.pincode)}`)
        ]),
        uiTag('div', { className: 'sa-row-tight' }, [
          uiTag('span', { className: 'sa-inst-code-display' }, escapeHtml(saLastRegisteredInstitution.code)),
          uiTag('button', {
            type: 'button',
            class: 'btn btn-primary sa-btn-xs-bold',
            onclick: `copySaInstitutionCode('${escapeHtml(saLastRegisteredInstitution.code)}', this)`
          }, '📋 Copy Code')
        ])
      ])
    : '';

  const formCard = uiTag('div', { className: 'card sa-inst-form-card' }, [
    uiTag('div', { className: 'sa-mb-12' }, [
      uiTag('h3', { className: 'sa-inst-heading' }, '🏛️ Institution Registration'),
      uiTag('p', { className: 'sa-inst-subheading' }, 'Enter Institution Name, Place, and 6-digit Pincode to register and generate a unique Institution Code (INST-XXXXXX).')
    ]),
    successBanner,
    uiTag('form', { onsubmit: 'handleSaRegisterInstitutionSubmit(event)', className: 'sa-inst-form-grid' }, [
      uiTag('div', { className: 'form-group sa-mb-0' }, [
        uiTag('label', { className: 'sa-form-label-sm' }, 'Institution Name *'),
        uiTag('input', {
          type: 'text',
          id: 'sa-inst-name',
          class: 'form-input',
          placeholder: "e.g. St. Mary's Higher Secondary School",
          required: true
        })
      ]),
      uiTag('div', { className: 'form-group sa-mb-0' }, [
        uiTag('label', { className: 'sa-form-label-sm' }, 'Place / Location *'),
        uiTag('input', {
          type: 'text',
          id: 'sa-inst-place',
          class: 'form-input',
          placeholder: 'e.g. Pattom, Thiruvananthapuram',
          required: true
        })
      ]),
      uiTag('div', { className: 'form-group sa-mb-0' }, [
        uiTag('label', { className: 'sa-form-label-sm' }, 'Pincode (6 digits) *'),
        uiTag('input', {
          type: 'text',
          id: 'sa-inst-pincode',
          class: 'form-input',
          placeholder: 'e.g. 695004',
          maxlength: 6,
          pattern: '\\d{6}',
          inputmode: 'numeric',
          required: true
        })
      ]),
      uiTag('div', { className: 'sa-inst-submit-wrap' }, [
        uiTag('button', { type: 'submit', class: 'btn btn-primary sa-inst-submit-btn' }, '✨ Register & Generate Code')
      ])
    ])
  ]);

  const listCard = uiTag('div', { className: 'card sa-team-card' }, [
    uiTag('div', { className: 'sa-team-head' }, [
      uiTag('h3', { id: 'sa-institutions-heading', className: 'sa-inst-heading' }, `🏛️ Registered Institutions (${count})`),
      uiTag('input', {
        type: 'text',
        value: escapeHtml(saInstitutionSearch),
        oninput: 'setSaInstitutionSearch(this.value)',
        placeholder: '🔍 Search name, place, pincode, code...',
        class: 'form-input sa-inst-search'
      })
    ]),
    uiTag('div', { id: 'sa-institutions-list-wrap' }, listHtml)
  ]);

  return formCard + listCard;
}

function buildSaInstitutionAdminsModalBody(inst) {
  const teachers = typeof store.getInstitutionTeachers === 'function'
    ? store.getInstitutionTeachers(inst.id)
    : [];
  const adminIdSet = new Set(Array.isArray(inst.adminTeacherIds) ? inst.adminTeacherIds : []);
  const workspaces = store.getFamilies();

  if (teachers.length === 0) {
    return uiEmptyState(
      'No teachers are linked to this institution yet. Teachers must register or be assigned using this Institution Code first.',
      'border:1px dashed var(--border-color);border-radius:12px;'
    );
  }

  return uiTag('div', { style: 'display:flex;flex-direction:column;gap:10px;max-height:55vh;overflow-y:auto;' },
    teachers.map(t => {
      const ws = workspaces.find(f => f.id === t.familyId);
      const isAdmin = adminIdSet.has(t.id) || (t.isInstitutionAdmin && t.adminInstitutionId === inst.id);
      return uiTag('div', {
        style: `display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:12px;border:1px solid ${isAdmin ? '#a7f3d0' : 'var(--border-color)'};background:${isAdmin ? '#ecfdf5' : 'var(--bg-surface-alt)'};`
      }, [
        uiTag('div', { style: 'min-width:0;flex:1;' }, [
          uiTag('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;' }, [
            uiTag('span', { style: 'font-size:13.5px;font-weight:800;color:var(--text-main);' }, `${t.avatar || '🧑‍🏫'} ${escapeHtml(t.name)}`),
            ws && ws.code ? uiBadge(ws.code, 'solid-indigo') : '',
            isAdmin ? uiBadge('👑 Admin', 'solid-emerald') : ''
          ]),
          uiTag('div', { style: 'font-size:11.5px;color:var(--text-muted);margin-top:2px;' },
            escapeHtml(t.email || (ws && ws.parentEmail) || 'No email')
          )
        ]),
        uiTag('button', {
          type: 'button',
          class: `btn sa-btn-2xs ${isAdmin ? 'btn-outline-danger' : 'btn-primary'}`,
          style: 'white-space:nowrap;flex-shrink:0;',
          onclick: `handleToggleSaInstitutionAdmin('${escapeHtml(inst.id)}', '${escapeHtml(t.id)}', ${!isAdmin})`
        }, isAdmin ? '✖ Remove Admin' : '👑 Make Admin')
      ]);
    })
  );
}

function openSaInstitutionAdminsModal(institutionId) {
  const inst = typeof store.getInstitutionById === 'function' ? store.getInstitutionById(institutionId) : null;
  if (!inst) return;

  closeModal('sa-inst-admins-modal');
  const modalHtml = `
    <div class="modal-overlay" id="sa-inst-admins-modal" onclick="closeModalOnOutsideClick(event, 'sa-inst-admins-modal')">
      <div class="modal-card" style="max-width:520px;">
        <div class="modal-header">
          <div>
            <h3 class="modal-title" style="margin:0;">👑 Institution Admins</h3>
            <div style="font-size:12px;color:var(--text-muted);margin-top:2px;">🏛️ ${escapeHtml(inst.name)} (${escapeHtml(inst.code)})</div>
          </div>
          <button type="button" class="modal-close" onclick="closeModal('sa-inst-admins-modal')">✕</button>
        </div>
        <div id="sa-inst-admins-modal-body" style="margin-top:12px;">
          ${buildSaInstitutionAdminsModalBody(inst)}
        </div>
        <div class="sa-modal-actions-end sa-mt-16">
          <button type="button" class="btn btn-outline-secondary" onclick="closeModal('sa-inst-admins-modal')">Done</button>
        </div>
      </div>
    </div>
  `;

  const container = document.getElementById('modal-container') || document.body;
  const temp = document.createElement('div');
  temp.innerHTML = modalHtml;
  container.appendChild(temp.firstElementChild);
}

function handleToggleSaInstitutionAdmin(institutionId, teacherUserId, makeAdmin) {
  if (typeof store.setInstitutionAdmin !== 'function') return;
  const res = store.setInstitutionAdmin(institutionId, teacherUserId, makeAdmin);
  if (res && res.error) {
    showToast(res.error, 'error');
    return;
  }
  const teacher = store.getUserById(teacherUserId);
  const tName = teacher ? teacher.name : 'Teacher';
  showToast(
    makeAdmin ? `👑 ${tName} assigned as Institution Admin!` : `${tName} removed from Institution Admins.`,
    makeAdmin ? 'success' : 'info'
  );
  const bodyEl = document.getElementById('sa-inst-admins-modal-body');
  const updatedInst = store.getInstitutionById(institutionId);
  if (bodyEl && updatedInst) {
    bodyEl.innerHTML = buildSaInstitutionAdminsModalBody(updatedInst);
  }
  refreshSaInstitutionsListDom();
}
