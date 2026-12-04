/**
 * Unified Storage Adapter
 * Stores data locally in localStorage with Task Editing, Parent Approval Workflow, and History.
 */

const ENV_PREFIX = (typeof CURRENT_ENV_KEY !== 'undefined' && CURRENT_ENV_KEY === 'demo') ? 'kst_demo_' : 'kst_prod_';

const STORAGE_KEYS = {
  FAMILIES: ENV_PREFIX + 'families',
  USERS: ENV_PREFIX + 'users',
  TASKS: ENV_PREFIX + 'tasks',
  REWARDS: ENV_PREFIX + 'rewards',
  CURRENT_USER_ID: ENV_PREFIX + 'current_user_id',
  SYLLABUS: ENV_PREFIX + 'syllabus',
  CATEGORIES: ENV_PREFIX + 'categories',
  SUPPORT_TICKETS: ENV_PREFIX + 'support_tickets',
  CLASSROOMS: ENV_PREFIX + 'classrooms',
  CLASSROOM_ENROLLMENTS: ENV_PREFIX + 'classroom_enrollments',
  CLASSROOM_NOTICES: ENV_PREFIX + 'classroom_notices',
  PROGRESS_REPORTS: ENV_PREFIX + 'progress_reports',
  INSTITUTIONS: ENV_PREFIX + 'institutions',
  CLASSROOM_QUOTA_SETTINGS: ENV_PREFIX + 'classroom_quota_settings'
};

const SESSION_KEYS = {
  ACTIVE_USER_ID: ENV_PREFIX + 'session_user_id'
};

// Helper date formatter
function getFormattedDate(d = new Date()) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

var TODAY_STR = getFormattedDate();
var YESTERDAY_DATE = new Date(Date.now() - 86400000);
var YESTERDAY_STR = getFormattedDate(YESTERDAY_DATE);

// Fallback seed loader from data/demo_seed_data.json
function getDemoSeedData() {
  if (typeof MasterDataLoader !== 'undefined' && MasterDataLoader.getSeedData()) {
    return MasterDataLoader.getSeedData();
  }
  return {
    families: [
      { id: 'fam_101', name: "Rajeev's Family", code: 'KIDS101', parentEmail: 'kidsstudytracker@gmail.com', createdAt: new Date().toISOString() },
      { id: 'fam_202', name: "Anand's Family", code: 'KIDS202', parentEmail: 'anand.parent@gmail.com', createdAt: new Date().toISOString() }
    ],
    users: [
      { id: 'user_parent', familyId: 'fam_101', name: 'Rajeev (Parent)', email: 'kidsstudytracker@gmail.com', role: 'parent', pin: '9999', avatar: '👨‍👩‍👧‍👦' },
      { id: 'user_child_1', familyId: 'fam_101', name: 'Arjun', role: 'child', pin: '1234', grade: 7, syllabus: 'Kerala State Syllabus', avatar: '👦', weeklyPoints: 65, totalPoints: 240 },
      { id: 'user_child_2', familyId: 'fam_101', name: 'Meera', role: 'child', pin: '1111', grade: 4, syllabus: 'Kerala State Syllabus', avatar: '👧', weeklyPoints: 50, totalPoints: 190 },
      { id: 'user_parent_2', familyId: 'fam_202', name: 'Anand (Parent)', email: 'anand.parent@gmail.com', role: 'parent', pin: '8888', avatar: '👨‍🏫' },
      { id: 'user_child_3', familyId: 'fam_202', name: 'Appu', role: 'child', pin: '5555', grade: 5, syllabus: 'CBSE', avatar: '🧒', weeklyPoints: 40, totalPoints: 120 }
    ],
    tasks: [],
    rewards: []
  };
}

class DataStore {
  constructor() {
    this._memCache = {};
    this.init();
  }

  init() {
    // Clear legacy persistent session key so fresh browser restarts start on PIN login page
    try {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ID);
    } catch (e) {}

    // Initialize storage arrays cleanly without auto-injecting dummy data
    if (!localStorage.getItem(STORAGE_KEYS.FAMILIES)) {
      this.save(STORAGE_KEYS.FAMILIES, []);
    }
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      this.save(STORAGE_KEYS.USERS, []);
    }
    if (!localStorage.getItem(STORAGE_KEYS.TASKS)) {
      this.save(STORAGE_KEYS.TASKS, []);
    }
    if (!localStorage.getItem(STORAGE_KEYS.REWARDS)) {
      this.save(STORAGE_KEYS.REWARDS, []);
    }
    if (!localStorage.getItem(STORAGE_KEYS.CLASSROOMS)) {
      this.save(STORAGE_KEYS.CLASSROOMS, []);
    }
    if (!localStorage.getItem(STORAGE_KEYS.CLASSROOM_ENROLLMENTS)) {
      this.save(STORAGE_KEYS.CLASSROOM_ENROLLMENTS, []);
    }
    if (!localStorage.getItem(STORAGE_KEYS.CLASSROOM_NOTICES)) {
      this.save(STORAGE_KEYS.CLASSROOM_NOTICES, []);
    }
    if (!localStorage.getItem(STORAGE_KEYS.PROGRESS_REPORTS)) {
      this.save(STORAGE_KEYS.PROGRESS_REPORTS, []);
    }
    if (!localStorage.getItem(STORAGE_KEYS.INSTITUTIONS)) {
      this.save(STORAGE_KEYS.INSTITUTIONS, []);
    }

    // Initialize or migrate Syllabus (Kerala & CBSE support)
    const existingSyllabus = this.get(STORAGE_KEYS.SYLLABUS);
    if (!existingSyllabus) {
      this.save(STORAGE_KEYS.SYLLABUS, {
        kerala: DEFAULT_KERALA_SYLLABUS,
        cbse: DEFAULT_CBSE_SYLLABUS
      });
    } else if (!existingSyllabus.kerala && !existingSyllabus.cbse) {
      this.save(STORAGE_KEYS.SYLLABUS, {
        kerala: existingSyllabus,
        cbse: DEFAULT_CBSE_SYLLABUS
      });
    } else if (!existingSyllabus.cbse) {
      existingSyllabus.cbse = DEFAULT_CBSE_SYLLABUS;
      this.save(STORAGE_KEYS.SYLLABUS, existingSyllabus);
    }

    // Auto-migrate Higher Secondary Grades (Classes 11 & 12) if missing
    if (existingSyllabus) {
      let syllabusMigrated = false;
      if (existingSyllabus.kerala) {
        if (!existingSyllabus.kerala[11]) { existingSyllabus.kerala[11] = DEFAULT_KERALA_SYLLABUS[11]; syllabusMigrated = true; }
        if (!existingSyllabus.kerala[12]) { existingSyllabus.kerala[12] = DEFAULT_KERALA_SYLLABUS[12]; syllabusMigrated = true; }
      }
      if (existingSyllabus.cbse) {
        if (!existingSyllabus.cbse[11]) { existingSyllabus.cbse[11] = DEFAULT_CBSE_SYLLABUS[11]; syllabusMigrated = true; }
        if (!existingSyllabus.cbse[12]) { existingSyllabus.cbse[12] = DEFAULT_CBSE_SYLLABUS[12]; syllabusMigrated = true; }
      }

      // Sanitize stored subjects to ensure pure English names (strips legacy Malayalam brackets)
      ['kerala', 'cbse'].forEach(boardKey => {
        if (existingSyllabus[boardKey]) {
          Object.keys(existingSyllabus[boardKey]).forEach(gradeKey => {
            const list = existingSyllabus[boardKey][gradeKey];
            if (Array.isArray(list)) {
              list.forEach(sub => {
                if (sub && sub.name && /[\u0D00-\u0D7F]/.test(sub.name)) {
                  sub.name = sub.name.replace(/\s*\([\u0D00-\u0D7F\s\.\,\-\/\d]+\)/g, '').trim();
                  syllabusMigrated = true;
                }
              });
            }
          });
        }
      });

      if (syllabusMigrated) {
        this.save(STORAGE_KEYS.SYLLABUS, existingSyllabus);
      }
    }
    if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
      this.save(STORAGE_KEYS.CATEGORIES, DEFAULT_TASK_CATEGORIES);
    }

    // Initialize Real-time Cloud Listeners (Firebase Firestore Phase 2)
    this.initCloudSync();
  }

  initCloudSync() {
    if (!CloudSync.isReady()) {
      console.info('ℹ️ Running in Local Storage Mode (Cloud connection not active)');
      return;
    }

    console.log('🚀 Connecting to Firebase Cloud Firestore (Scoped Mode)...');

    // Auto-seed Demo environment when first connected if empty (single limit(1) read)
    if (typeof CURRENT_ENV_KEY !== 'undefined' && CURRENT_ENV_KEY === 'demo') {
      try {
        firestoreDb.collection('families').limit(1).get().then(snap => {
          if (snap.empty) {
            console.info('🧪 Demo environment is empty. Seeding initial demo families & tasks...');
            this.seedDemoData();
          }
        }).catch(err => console.warn('Demo init check note:', err));
      } catch (e) {}
    }

    this.syncCloudForCurrentContext();
  }

  stopCloudListeners() {
    if (Array.isArray(this._cloudUnsubs)) {
      this._cloudUnsubs.forEach(unsub => {
        try { if (typeof unsub === 'function') unsub(); } catch (e) {}
      });
    }
    this._cloudUnsubs = [];
    this._scopedCache = {};
    this._activeSyncSignature = null;
    this._attachedInstFamIds = new Set();
    this._attachedInstTeacherIds = new Set();
    this._attachedInstClsIds = new Set();
  }

  _chunkArray(arr, size = 10) {
    const out = [];
    for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
    return out;
  }

  _attachScopedQuery(queryOrRef, slotKey, onUpdate) {
    try {
      const unsub = queryOrRef.onSnapshot(snapshot => {
        const items = [];
        snapshot.forEach(doc => items.push({ ...doc.data(), id: doc.id }));
        if (!this._scopedCache) this._scopedCache = {};
        this._scopedCache[slotKey] = items;
        if (typeof onUpdate === 'function') onUpdate();
      }, err => console.warn(`Scoped listener (${slotKey}) note:`, err));
      if (!this._cloudUnsubs) this._cloudUnsubs = [];
      this._cloudUnsubs.push(unsub);
    } catch (e) {}
  }

  _mergeScopedSlotsToStorage(slotPrefix, storageKey, sortByCreatedAt = false) {
    if (!this._scopedCache) return;
    const mergedMap = new Map();
    Object.keys(this._scopedCache).forEach(k => {
      if (k === slotPrefix || k.startsWith(slotPrefix + ':')) {
        (this._scopedCache[k] || []).forEach(item => {
          if (item && item.id) mergedMap.set(item.id, item);
        });
      }
    });
    const list = Array.from(mergedMap.values());
    if (sortByCreatedAt) {
      list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    }
    this.save(storageKey, list);
    this.debouncedRender();
  }

  _syncMissingInstEntities(instId, currentTeacherId, isInstHubActive) {
    if (!CloudSync.isReady() || !instId) return;
    if (!this._attachedInstFamIds) this._attachedInstFamIds = new Set();
    if (!this._attachedInstTeacherIds) this._attachedInstTeacherIds = new Set();
    if (!this._attachedInstClsIds) this._attachedInstClsIds = new Set();

    const inst = typeof this.getInstitutionById === 'function' ? this.getInstitutionById(instId) : null;
    const instCode = inst && inst.code ? String(inst.code).trim().toUpperCase() : '';
    const normName = str => (str || '').toString().toLowerCase().replace(/[^a-z0-9]/g, '');
    const instNameNorm = inst && inst.name ? normName(inst.name) : '';

    const matchedWsIds = this.getFamilies()
      .filter(f => f.type === 'teacher' && !f.isFreelancer && (
        f.institutionId === instId ||
        (instCode && String(f.institutionCode || '').trim().toUpperCase() === instCode) ||
        (instNameNorm && normName(f.institution || f.name) === instNameNorm)
      ))
      .map(f => f.id)
      .filter(id => !this._attachedInstFamIds.has(id));

    if (matchedWsIds.length > 0) {
      matchedWsIds.forEach(id => this._attachedInstFamIds.add(id));
      this._chunkArray(matchedWsIds, 10).forEach((chunk, idx) => {
        this._attachScopedQuery(
          firestoreDb.collection('users').where('familyId', 'in', chunk),
          `users:inst_ws_${this._attachedInstFamIds.size}_${idx}`,
          () => {
            this._mergeScopedSlotsToStorage('users', STORAGE_KEYS.USERS);
            this._syncMissingInstEntities(instId, currentTeacherId, isInstHubActive);
          }
        );
      });
    }

    const teachers = typeof this.getInstitutionTeachers === 'function' ? this.getInstitutionTeachers(instId) : [];
    const newTeacherIds = teachers
      .map(t => t.id)
      .filter(id => id && id !== currentTeacherId && !this._attachedInstTeacherIds.has(id));

    if (newTeacherIds.length > 0) {
      newTeacherIds.forEach(id => this._attachedInstTeacherIds.add(id));
      this._chunkArray(newTeacherIds, 10).forEach((chunk, idx) => {
        this._attachScopedQuery(
          firestoreDb.collection('classrooms').where('teacherId', 'in', chunk),
          `classrooms:inst_t_${this._attachedInstTeacherIds.size}_${idx}`,
          () => {
            this._mergeScopedSlotsToStorage('classrooms', STORAGE_KEYS.CLASSROOMS, true);
            if (isInstHubActive) this._syncMissingInstEntities(instId, currentTeacherId, isInstHubActive);
          }
        );
      });
    }

    if (isInstHubActive) {
      const teacherIdSet = new Set(teachers.map(t => t.id));
      const newClsIds = (typeof this.getClassrooms === 'function' ? this.getClassrooms() : [])
        .filter(c => c.status !== 'deleted' && c.teacherId !== currentTeacherId && (
          c.institutionId === instId || teacherIdSet.has(c.teacherId)
        ))
        .map(c => c.id)
        .filter(id => !this._attachedInstClsIds.has(id));

      if (newClsIds.length > 0) {
        newClsIds.forEach(id => this._attachedInstClsIds.add(id));
        this._chunkArray(newClsIds, 10).forEach((chunk, idx) => {
          this._attachScopedQuery(
            firestoreDb.collection('tasks').where('classroomId', 'in', chunk),
            `tasks:inst_${this._attachedInstClsIds.size}_${idx}`,
            () => this._mergeScopedSlotsToStorage('tasks', STORAGE_KEYS.TASKS)
          );
          this._attachScopedQuery(
            firestoreDb.collection('classroom_enrollments').where('classroomId', 'in', chunk),
            `enr:inst_${this._attachedInstClsIds.size}_${idx}`,
            () => this._mergeScopedSlotsToStorage('enr', STORAGE_KEYS.CLASSROOM_ENROLLMENTS, true)
          );
        });
      }
    }
  }

  syncCloudForCurrentContext() {
    if (!CloudSync.isReady()) return;

    const isSuperAdmin = this.isSuperAdminSession();
    const curUser = !isSuperAdmin ? this.getCurrentUser() : null;
    const storedDevCode = (typeof getStoredDeviceFamilyCode === 'function') ? getStoredDeviceFamilyCode() : null;
    const authCode = (typeof activeAuthFamilyCode !== 'undefined' && activeAuthFamilyCode) ? activeAuthFamilyCode : storedDevCode;

    let enrolledClsIds = [];
    let teacherClsIds = [];
    const isInstAdmin = Boolean(
      curUser &&
      curUser.role === 'teacher' &&
      curUser.isInstitutionAdmin &&
      (curUser.adminInstitutionId || curUser.institutionId)
    );
    const activeInstId = isInstAdmin ? (curUser.adminInstitutionId || curUser.institutionId) : '';
    const isInstHubActive = Boolean(
      isInstAdmin &&
      typeof activeTeacherTab !== 'undefined' &&
      activeTeacherTab === 'institution'
    );

    if (curUser) {
      if (curUser.role === 'teacher') {
        const allCls = typeof this.getClassrooms === 'function' ? this.getClassrooms() : [];
        teacherClsIds = allCls
          .filter(c => c.teacherId === curUser.id && c.status !== 'deleted')
          .map(c => c.id)
          .sort();
      } else if (curUser.role === 'child') {
        enrolledClsIds = (typeof this.getAllEnrollments === 'function' ? this.getAllEnrollments() : [])
          .filter(e => e.studentId === curUser.id && e.status === 'active')
          .map(e => e.classroomId)
          .sort();
      } else if (curUser.role === 'parent') {
        const famChildIds = new Set(this.getUsersForFamily(curUser.familyId).filter(u => u.role === 'child').map(u => u.id));
        enrolledClsIds = Array.from(new Set(
          (typeof this.getAllEnrollments === 'function' ? this.getAllEnrollments() : [])
            .filter(e => (e.familyId === curUser.familyId || famChildIds.has(e.studentId)) && e.status === 'active')
            .map(e => e.classroomId)
        )).sort();
      }
    }

    const saTab = (typeof superAdminActiveTab !== 'undefined' && superAdminActiveTab) ? superAdminActiveTab : 'families';
    const instSig = isInstAdmin ? `:inst:${activeInstId}:${isInstHubActive ? 'hub' : 'bg'}` : '';
    const signature = isSuperAdmin
      ? `superadmin:${saTab}`
      : curUser
        ? `${curUser.role}:${curUser.id}:${curUser.familyId}:${enrolledClsIds.join(',')}:${teacherClsIds.join(',')}${instSig}`
        : (authCode ? `auth_ws:${authCode}` : 'unauth');

    if (signature === this._activeSyncSignature) return;
    this.stopCloudListeners();
    this._activeSyncSignature = signature;

    // Always listen to global app_settings/classroom_quota (1 tiny doc)
    try {
      const unsubQuota = firestoreDb.collection('app_settings').doc('classroom_quota').onSnapshot(doc => {
        if (doc.exists && doc.data()) {
          this.save(STORAGE_KEYS.CLASSROOM_QUOTA_SETTINGS, doc.data());
          this.debouncedRender();
        }
      }, err => console.warn('app_settings listener note:', err));
      this._cloudUnsubs.push(unsubQuota);
    } catch (e) {}

    if (signature.startsWith('superadmin:')) {
      const tabColsMap = {
        families: [
          { col: 'families', key: STORAGE_KEYS.FAMILIES, sort: false },
          { col: 'users', key: STORAGE_KEYS.USERS, sort: false },
          { col: 'tasks', key: STORAGE_KEYS.TASKS, sort: false },
          { col: 'rewards', key: STORAGE_KEYS.REWARDS, sort: false }
        ],
        classrooms: [
          { col: 'families', key: STORAGE_KEYS.FAMILIES, sort: false },
          { col: 'users', key: STORAGE_KEYS.USERS, sort: false },
          { col: 'classrooms', key: STORAGE_KEYS.CLASSROOMS, sort: true },
          { col: 'classroom_enrollments', key: STORAGE_KEYS.CLASSROOM_ENROLLMENTS, sort: true },
          { col: 'institutions', key: STORAGE_KEYS.INSTITUTIONS, sort: true }
        ],
        support: [
          { col: 'support_tickets', key: STORAGE_KEYS.SUPPORT_TICKETS, sort: true }
        ],
        settings: [],
        admins: []
      };
      const colsToSync = tabColsMap[saTab] || tabColsMap.families;
      colsToSync.forEach(({ col, key, sort }) => {
        this._attachScopedQuery(firestoreDb.collection(col), `sa_${col}`, () => {
          this._mergeScopedSlotsToStorage(`sa_${col}`, key, sort);
        });
      });
      return;
    }

    if (signature === 'unauth') {
      return; // Zero bulk collection reads before workspace code entry!
    }

    if (signature.startsWith('auth_ws:')) {
      const wsFam = this.getFamilyByCode(authCode);
      if (wsFam) {
        this._attachScopedQuery(
          firestoreDb.collection('families').where('id', '==', wsFam.id),
          'families',
          () => this._mergeScopedSlotsToStorage('families', STORAGE_KEYS.FAMILIES)
        );
        this._attachScopedQuery(
          firestoreDb.collection('users').where('familyId', '==', wsFam.id),
          'users',
          () => this._mergeScopedSlotsToStorage('users', STORAGE_KEYS.USERS)
        );
      }
      return;
    }

    // Authenticated Scoped Listeners (Parent / Child / Teacher)
    const famId = curUser.familyId;
    if (famId) {
      this._attachScopedQuery(
        firestoreDb.collection('families').where('id', '==', famId),
        'families',
        () => this._mergeScopedSlotsToStorage('families', STORAGE_KEYS.FAMILIES)
      );
      this._attachScopedQuery(
        firestoreDb.collection('users').where('familyId', '==', famId),
        'users',
        () => this._mergeScopedSlotsToStorage('users', STORAGE_KEYS.USERS)
      );
    }

    if (curUser.role === 'teacher') {
      this._attachScopedQuery(
        firestoreDb.collection('classrooms').where('teacherId', '==', curUser.id),
        'classrooms:own',
        () => {
          this._mergeScopedSlotsToStorage('classrooms', STORAGE_KEYS.CLASSROOMS, true);
          this.syncCloudForCurrentContext(); // Pick up newly created classrooms
        }
      );
      this._attachScopedQuery(
        firestoreDb.collection('classroom_notices').where('teacherId', '==', curUser.id),
        'notices',
        () => this._mergeScopedSlotsToStorage('notices', STORAGE_KEYS.CLASSROOM_NOTICES, true)
      );
      this._attachScopedQuery(
        firestoreDb.collection('progress_reports').where('teacherId', '==', curUser.id),
        'reports',
        () => this._mergeScopedSlotsToStorage('reports', STORAGE_KEYS.PROGRESS_REPORTS, true)
      );
      if (famId) {
        this._attachScopedQuery(
          firestoreDb.collection('support_tickets').where('familyId', '==', famId),
          'tickets',
          () => this._mergeScopedSlotsToStorage('tickets', STORAGE_KEYS.SUPPORT_TICKETS, true)
        );
      }
      this._chunkArray(teacherClsIds, 10).forEach((chunk, idx) => {
        this._attachScopedQuery(
          firestoreDb.collection('tasks').where('classroomId', 'in', chunk),
          `tasks:cls_${idx}`,
          () => this._mergeScopedSlotsToStorage('tasks', STORAGE_KEYS.TASKS)
        );
        this._attachScopedQuery(
          firestoreDb.collection('classroom_enrollments').where('classroomId', 'in', chunk),
          `enr:cls_${idx}`,
          () => this._mergeScopedSlotsToStorage('enr', STORAGE_KEYS.CLASSROOM_ENROLLMENTS, true)
        );
      });
      if (isInstAdmin && activeInstId) {
        const instObj = typeof this.getInstitutionById === 'function' ? this.getInstitutionById(activeInstId) : null;
        const instName = (instObj && instObj.name) || curUser.institution || '';
        const instCode = (instObj && instObj.code) || curUser.institutionCode || '';

        const onInstFamilyOrUserUpdate = () => {
          this._syncMissingInstEntities(activeInstId, curUser.id, isInstHubActive);
        };

        this._attachScopedQuery(
          firestoreDb.collection('institutions').where('id', '==', activeInstId),
          'institutions:inst',
          () => {
            this._mergeScopedSlotsToStorage('institutions', STORAGE_KEYS.INSTITUTIONS, true);
            onInstFamilyOrUserUpdate();
          }
        );
        this._attachScopedQuery(
          firestoreDb.collection('families').where('institutionId', '==', activeInstId),
          'families:inst_id',
          () => {
            this._mergeScopedSlotsToStorage('families', STORAGE_KEYS.FAMILIES);
            onInstFamilyOrUserUpdate();
          }
        );
        if (instCode) {
          this._attachScopedQuery(
            firestoreDb.collection('families').where('institutionCode', '==', instCode),
            'families:inst_code',
            () => {
              this._mergeScopedSlotsToStorage('families', STORAGE_KEYS.FAMILIES);
              onInstFamilyOrUserUpdate();
            }
          );
        }
        if (instName) {
          this._attachScopedQuery(
            firestoreDb.collection('families').where('institution', '==', instName),
            'families:inst_name',
            () => {
              this._mergeScopedSlotsToStorage('families', STORAGE_KEYS.FAMILIES);
              onInstFamilyOrUserUpdate();
            }
          );
          this._attachScopedQuery(
            firestoreDb.collection('classrooms').where('institution', '==', instName),
            'classrooms:inst_name',
            () => {
              this._mergeScopedSlotsToStorage('classrooms', STORAGE_KEYS.CLASSROOMS, true);
              onInstFamilyOrUserUpdate();
            }
          );
        }
        this._attachScopedQuery(
          firestoreDb.collection('users').where('institutionId', '==', activeInstId),
          'users:inst_id',
          () => {
            this._mergeScopedSlotsToStorage('users', STORAGE_KEYS.USERS);
            onInstFamilyOrUserUpdate();
          }
        );
        this._attachScopedQuery(
          firestoreDb.collection('classrooms').where('institutionId', '==', activeInstId),
          'classrooms:inst_id',
          () => {
            this._mergeScopedSlotsToStorage('classrooms', STORAGE_KEYS.CLASSROOMS, true);
            onInstFamilyOrUserUpdate();
          }
        );
        onInstFamilyOrUserUpdate();
      }
      return;
    }

    if (curUser.role === 'parent' || curUser.role === 'child') {
      if (curUser.role === 'parent') {
        this._attachScopedQuery(
          firestoreDb.collection('rewards').where('familyId', '==', famId),
          'rewards',
          () => this._mergeScopedSlotsToStorage('rewards', STORAGE_KEYS.REWARDS)
        );
        this._attachScopedQuery(
          firestoreDb.collection('tasks').where('familyId', '==', famId),
          'tasks:home',
          () => this._mergeScopedSlotsToStorage('tasks', STORAGE_KEYS.TASKS)
        );
        this._attachScopedQuery(
          firestoreDb.collection('classroom_enrollments').where('familyId', '==', famId),
          'enr:fam',
          () => {
            this._mergeScopedSlotsToStorage('enr', STORAGE_KEYS.CLASSROOM_ENROLLMENTS, true);
            this.syncCloudForCurrentContext(); // Attach listeners if a child joins/gets approved
          }
        );
        this._attachScopedQuery(
          firestoreDb.collection('progress_reports').where('familyId', '==', famId),
          'reports',
          () => this._mergeScopedSlotsToStorage('reports', STORAGE_KEYS.PROGRESS_REPORTS, true)
        );
        this._attachScopedQuery(
          firestoreDb.collection('support_tickets').where('familyId', '==', famId),
          'tickets',
          () => this._mergeScopedSlotsToStorage('tickets', STORAGE_KEYS.SUPPORT_TICKETS, true)
        );
      } else {
        // Child role: own tasks + own rewards + own enrollments (+ classmates for @Mentions/Leaderboard)
        this._attachScopedQuery(
          firestoreDb.collection('rewards').where('childId', '==', curUser.id),
          'rewards',
          () => this._mergeScopedSlotsToStorage('rewards', STORAGE_KEYS.REWARDS)
        );
        this._attachScopedQuery(
          firestoreDb.collection('tasks').where('childId', '==', curUser.id),
          'tasks:own',
          () => this._mergeScopedSlotsToStorage('tasks', STORAGE_KEYS.TASKS)
        );
        this._attachScopedQuery(
          firestoreDb.collection('classroom_enrollments').where('studentId', '==', curUser.id),
          'enr:own',
          () => {
            this._mergeScopedSlotsToStorage('enr', STORAGE_KEYS.CLASSROOM_ENROLLMENTS, true);
            this.syncCloudForCurrentContext();
          }
        );
        this._attachScopedQuery(
          firestoreDb.collection('progress_reports').where('studentId', '==', curUser.id),
          'reports',
          () => this._mergeScopedSlotsToStorage('reports', STORAGE_KEYS.PROGRESS_REPORTS, true)
        );
      }

      // Shared classroom data for enrolled classrooms (tasks for social/leaderboard + notices + classrooms)
      this._chunkArray(enrolledClsIds, 10).forEach((chunk, idx) => {
        this._attachScopedQuery(
          firestoreDb.collection('classrooms').where('id', 'in', chunk),
          `classrooms:enr_${idx}`,
          () => this._mergeScopedSlotsToStorage('classrooms', STORAGE_KEYS.CLASSROOMS, true)
        );
        this._attachScopedQuery(
          firestoreDb.collection('tasks').where('classroomId', 'in', chunk),
          `tasks:cls_${idx}`,
          () => this._mergeScopedSlotsToStorage('tasks', STORAGE_KEYS.TASKS)
        );
        this._attachScopedQuery(
          firestoreDb.collection('classroom_notices').where('classroomId', 'in', chunk),
          `notices:cls_${idx}`,
          () => this._mergeScopedSlotsToStorage('notices', STORAGE_KEYS.CLASSROOM_NOTICES, true)
        );
        if (curUser.role === 'child') {
          this._attachScopedQuery(
            firestoreDb.collection('classroom_enrollments').where('classroomId', 'in', chunk),
            `enr:cls_${idx}`,
            () => this._mergeScopedSlotsToStorage('enr', STORAGE_KEYS.CLASSROOM_ENROLLMENTS, true)
          );
        }
      });
    }
  }

  debouncedRender() {
    if (this._debounceTimer) clearTimeout(this._debounceTimer);
    this._debounceTimer = setTimeout(() => {
      if (typeof renderApp === 'function') {
        renderApp();
      }
    }, 120);
  }

  get(key) {
    if (this._memCache && Object.prototype.hasOwnProperty.call(this._memCache, key)) {
      return this._memCache[key];
    }
    try {
      const data = localStorage.getItem(key);
      const parsed = data ? JSON.parse(data) : null;
      if (this._memCache) this._memCache[key] = parsed;
      return parsed;
    } catch (e) {
      console.error('Storage read error', e);
      return null;
    }
  }

  save(key, val) {
    try {
      if (this._memCache) this._memCache[key] = val;
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      console.error('Storage write error', e);
    }
  }

  _updateInCollection(storageKey, cloudCollection, id, updatesOrFn) {
    const list = this.get(storageKey) || [];
    let updatedItem = null;
    const nextList = list.map(item => {
      if (item.id !== id) return item;
      const patch = typeof updatesOrFn === 'function' ? updatesOrFn(item) : updatesOrFn;
      updatedItem = { ...item, ...patch };
      return updatedItem;
    });
    if (updatedItem) {
      this.save(storageKey, nextList);
      if (cloudCollection) CloudSync.setDoc(cloudCollection, id, updatedItem);
    }
    return updatedItem;
  }

  _deleteInCollection(storageKey, cloudCollection, id) {
    const list = this.get(storageKey) || [];
    const nextList = list.filter(item => item.id !== id);
    if (nextList.length !== list.length) {
      this.save(storageKey, nextList);
      if (cloudCollection) CloudSync.deleteDoc(cloudCollection, id);
      return true;
    }
    return false;
  }

  // Families (Multi-Family Engine)
  getFamilies() {
    return this.get(STORAGE_KEYS.FAMILIES) || [];
  }

  getFamilyById(id) {
    if (!id) return null;
    return this.getFamilies().find(f => f.id === id) || null;
  }

  getFamilyByCode(code) {
    if (!code) return null;
    const normalize = str => (str || '').toString().replace(/[-\s_]/g, '').trim().toUpperCase();
    const clean = normalize(code);
    return this.getFamilies().find(f => normalize(f.code) === clean) || null;
  }

  async fetchFamilyByCodeFromCloud(code) {
    if (!code) return null;
    const normalize = str => (str || '').toString().replace(/[-\s_]/g, '').trim().toUpperCase();
    const clean = normalize(code);
    const localMatch = this.getFamilyByCode(code);
    if (localMatch && this.getUsersForFamily(localMatch.id).length > 0) return localMatch;

    try {
      let matched = localMatch || null;
      if (!matched && CloudSync.isReady()) {
        // Scoped code lookup only (zero full-collection fallback at scale)
        const rawUpper = (code || '').toString().trim().toUpperCase();
        const hyphenKids = clean.startsWith('KIDS') && clean.length > 4 ? `KIDS-${clean.slice(4)}` : '';
        const hyphenTch = clean.startsWith('TCH') && clean.length > 3 ? `TCH-${clean.slice(3)}` : '';
        const candidates = Array.from(new Set([rawUpper, clean, hyphenKids, hyphenTch].filter(Boolean))).slice(0, 10);

        const snap = await firestoreDb.collection('families').where('code', 'in', candidates).limit(1).get();
        snap.forEach(doc => { matched = { ...doc.data(), id: doc.id }; });
      }

      if (matched) {
        const existingFams = this.getFamilies();
        const nextFams = existingFams.some(f => f.id === matched.id)
          ? existingFams.map(f => (f.id === matched.id ? matched : f))
          : [...existingFams, matched];
        this.save(STORAGE_KEYS.FAMILIES, nextFams);

        let cloudUsers = [];
        if (CloudSync.isReady()) {
          const usersSnap = await firestoreDb.collection('users').where('familyId', '==', matched.id).get();
          usersSnap.forEach(doc => cloudUsers.push({ ...doc.data(), id: doc.id }));
        }
        if (cloudUsers.length === 0) {
          const allUsers = await CloudSync.restListCollection('users');
          cloudUsers = allUsers.filter(u => u.familyId === matched.id);
        }
        const existingUsers = this.getUsers().filter(u => u.familyId !== matched.id);
        this.save(STORAGE_KEYS.USERS, [...existingUsers, ...cloudUsers]);
      }
      return matched;
    } catch (e) {
      console.warn('fetchFamilyByCodeFromCloud warning:', e);
      return null;
    }
  }

  createFamily({ name, parentName, parentEmail, pin, avatar }) {
    const families = this.getFamilies();
    const id = 'fam_' + Date.now();
    const codeNum = Math.floor(100 + Math.random() * 900);
    const code = `KIDS${codeNum}`;

    const newFamily = {
      id,
      name: name || `${parentName}'s Family`,
      code,
      parentEmail: parentEmail || null,
      createdAt: new Date().toISOString()
    };
    families.push(newFamily);
    this.save(STORAGE_KEYS.FAMILIES, families);
    CloudSync.setDoc('families', newFamily.id, newFamily);

    const parentUser = {
      id: 'user_' + Date.now(),
      familyId: id,
      name: parentName,
      email: parentEmail || null,
      role: 'parent',
      pin: pin || '1234',
      avatar: avatar || '👨‍👩‍👧‍👦'
    };
    this.addUser(parentUser);

    return { family: newFamily, parentUser };
  }

  createTeacherWorkspace({ teacherName, institution = '', institutionId = null, institutionCode = '', isFreelancer = false, email, pin, avatar = '🧑‍🏫' }) {
    const families = this.getFamilies();
    const cfg = (typeof MasterDataLoader !== 'undefined') ? MasterDataLoader.getClassroomConfig() : {};
    const prefix = (cfg.rules && cfg.rules.teacherCodePrefix) ? cfg.rules.teacherCodePrefix : 'TCH';
    const id = 'tch_ws_' + Date.now();
    let code = '';
    do {
      code = `${prefix}${Math.floor(100 + Math.random() * 900)}`;
    } while (families.some(f => f.code === code));

    const workspace = {
      id,
      type: 'teacher',
      name: institution || `${teacherName}'s Classes`,
      institution: institution || '',
      institutionId: institutionId || null,
      institutionCode: institutionCode || '',
      isFreelancer: !!isFreelancer,
      code,
      parentEmail: email || null,
      createdAt: new Date().toISOString()
    };
    families.push(workspace);
    this.save(STORAGE_KEYS.FAMILIES, families);
    CloudSync.setDoc('families', workspace.id, workspace);

    const teacherUser = {
      id: 'user_tch_' + Date.now(),
      familyId: id,
      name: teacherName,
      institution: institution || '',
      institutionId: institutionId || null,
      institutionCode: institutionCode || '',
      isFreelancer: !!isFreelancer,
      email: email || null,
      role: 'teacher',
      pin: pin || '1234',
      avatar: avatar || '🧑‍🏫'
    };
    this.addUser(teacherUser);

    return { family: workspace, parentUser: teacherUser };
  }

  updateFamily(id, updates) {
    let updatedFamily = null;
    const families = this.getFamilies().map(f => {
      if (f.id === id) {
        updatedFamily = { ...f, ...updates };
        return updatedFamily;
      }
      return f;
    });
    this.save(STORAGE_KEYS.FAMILIES, families);
    if (updatedFamily) {
      CloudSync.setDoc('families', id, updatedFamily);
    }
  }

  _cascadeDeleteRelatedData({ familyId = null, userIds = new Set() }) {
    const deleteMatching = (storageKey, cloudCol, predicate) => {
      const list = this.get(storageKey) || [];
      const toRemove = list.filter(predicate);
      if (toRemove.length === 0) return;
      this.save(storageKey, list.filter(item => !predicate(item)));
      toRemove.forEach(item => CloudSync.deleteDoc(cloudCol, item.id));
    };

    deleteMatching(STORAGE_KEYS.TASKS, 'tasks', t => (familyId && t.familyId === familyId) || userIds.has(t.childId));
    deleteMatching(STORAGE_KEYS.REWARDS, 'rewards', r => (familyId && r.familyId === familyId) || userIds.has(r.childId));
    if (STORAGE_KEYS.CLASSROOM_ENROLLMENTS) {
      deleteMatching(STORAGE_KEYS.CLASSROOM_ENROLLMENTS, 'classroom_enrollments', e => (familyId && e.familyId === familyId) || userIds.has(e.studentId));
    }
    if (STORAGE_KEYS.PROGRESS_REPORTS) {
      deleteMatching(STORAGE_KEYS.PROGRESS_REPORTS, 'progress_reports', r => (familyId && r.familyId === familyId) || userIds.has(r.studentId));
    }
    if (familyId && STORAGE_KEYS.SUPPORT_TICKETS) {
      deleteMatching(STORAGE_KEYS.SUPPORT_TICKETS, 'support_tickets', t => t.familyId === familyId);
    }
  }

  deleteFamily(id) {
    const family = this.getFamilyById(id);
    if (family) {
      try {
        const devKey = (typeof CURRENT_ENV_KEY !== 'undefined' && CURRENT_ENV_KEY === 'demo') ? 'kst_device_family_code_demo' : 'kst_device_family_code_prod';
        const savedCode = localStorage.getItem(devKey) || localStorage.getItem('kst_device_family_code');
        if (savedCode && savedCode.toUpperCase() === family.code.toUpperCase()) {
          localStorage.removeItem(devKey);
          localStorage.removeItem('kst_device_family_code');
        }
      } catch (e) {}
    }

    const families = this.getFamilies().filter(f => f.id !== id);
    this.save(STORAGE_KEYS.FAMILIES, families);
    CloudSync.deleteDoc('families', id);

    const familyUsers = this.getUsersForFamily(id);
    const userIds = new Set(familyUsers.map(u => u.id));
    const remainingUsers = this.getUsers().filter(u => u.familyId !== id);
    this.save(STORAGE_KEYS.USERS, remainingUsers);
    familyUsers.forEach(u => CloudSync.deleteDoc('users', u.id));

    this._cascadeDeleteRelatedData({ familyId: id, userIds });
  }

  // Super Admin Platform Security & Multi-Admin Access
  getSuperAdminPassword() {
    return localStorage.getItem('kst_super_admin_pass') || 'admin123';
  }

  setSuperAdminPassword(newPass) {
    localStorage.setItem('kst_super_admin_pass', newPass);
  }

  verifySuperAdminPassword(input) {
    return input === this.getSuperAdminPassword();
  }

  isSuperAdminSession() {
    return sessionStorage.getItem('kst_super_admin_active') === 'true';
  }

  getSuperAdminProfile() {
    try {
      const p = sessionStorage.getItem('kst_super_admin_profile');
      return p ? JSON.parse(p) : { email: 'kidsstudytracker@gmail.com', role: 'Super Admin' };
    } catch (e) {
      return { email: 'kidsstudytracker@gmail.com', role: 'Super Admin' };
    }
  }

  setSuperAdminSession(active, profile = null) {
    if (active) {
      sessionStorage.setItem('kst_super_admin_active', 'true');
      if (profile) {
        sessionStorage.setItem('kst_super_admin_profile', JSON.stringify(profile));
      } else if (!sessionStorage.getItem('kst_super_admin_profile')) {
        sessionStorage.setItem('kst_super_admin_profile', JSON.stringify({ email: 'kidsstudytracker@gmail.com', role: 'Super Admin' }));
      }
    } else {
      sessionStorage.removeItem('kst_super_admin_active');
      sessionStorage.removeItem('kst_super_admin_profile');
    }
    if (typeof this.syncCloudForCurrentContext === 'function') {
      this.syncCloudForCurrentContext();
    }
  }

  // Multi-Admin Management via Firestore `platform_admins`
  async getPlatformAdmins() {
    const defaultList = [
      {
        id: 'primary_owner',
        email: 'kidsstudytracker@gmail.com',
        role: 'Super Admin',
        name: 'Platform Owner',
        password: this.getSuperAdminPassword() || 'admin123',
        active: true,
        createdAt: new Date().toISOString()
      }
    ];

    if (CloudSync.isReady()) {
      try {
        const snap = await firestoreDb.collection('platform_admins').get();
        if (!snap.empty) {
          const admins = [];
          snap.forEach(doc => admins.push({ id: doc.id, ...doc.data() }));
          // Ensure primary owner exists in the list
          if (!admins.some(a => a.email === 'kidsstudytracker@gmail.com')) {
            await firestoreDb.collection('platform_admins').doc('primary_owner').set(defaultList[0]);
            admins.unshift(defaultList[0]);
          }
          return admins;
        } else {
          // Pre-seed primary admin with password if collection is empty
          await firestoreDb.collection('platform_admins').doc('primary_owner').set(defaultList[0]);
          return defaultList;
        }
      } catch (e) {
        console.warn('Could not fetch platform_admins from cloud:', e);
      }
    }
    // Fallback to localStorage if offline
    const local = localStorage.getItem('kst_platform_admins');
    return local ? JSON.parse(local) : defaultList;
  }

  async addPlatformAdmin({ email, name, role = 'Super Admin', password = 'admin' }) {
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail) throw new Error('Valid email address is required.');

    const adminDoc = {
      email: cleanEmail,
      name: (name || '').trim() || cleanEmail.split('@')[0],
      role: role || 'Super Admin',
      password: (password || '').trim() || 'admin123',
      active: true,
      addedAt: new Date().toISOString()
    };

    if (CloudSync.isReady()) {
      const docRef = await firestoreDb.collection('platform_admins').add(adminDoc);
      adminDoc.id = docRef.id;
    } else {
      adminDoc.id = 'admin_' + Date.now();
    }

    const currentAdmins = await this.getPlatformAdmins();
    const updated = [...currentAdmins.filter(a => a.email !== cleanEmail), adminDoc];
    localStorage.setItem('kst_platform_admins', JSON.stringify(updated));
    return adminDoc;
  }

  async updateAdminPassword(adminId, newPassword) {
    if (!newPassword || newPassword.trim().length < 4) {
      throw new Error('Password must be at least 4 characters long.');
    }
    const cleanPass = newPassword.trim();
    if (CloudSync.isReady() && adminId) {
      await firestoreDb.collection('platform_admins').doc(adminId).set({ password: cleanPass }, { merge: true });
    }
    const currentAdmins = await this.getPlatformAdmins();
    const updated = currentAdmins.map(a => a.id === adminId ? { ...a, password: cleanPass } : a);
    localStorage.setItem('kst_platform_admins', JSON.stringify(updated));

    // Also update local master password if primary owner
    const matched = currentAdmins.find(a => a.id === adminId);
    if (matched && matched.email === 'kidsstudytracker@gmail.com') {
      this.setSuperAdminPassword(cleanPass);
    }
  }

  async updatePlatformAdmin(adminId, updates) {
    if (CloudSync.isReady() && adminId) {
      await firestoreDb.collection('platform_admins').doc(adminId).set(updates, { merge: true });
    }
    const currentAdmins = await this.getPlatformAdmins();
    const updated = currentAdmins.map(a => a.id === adminId ? { ...a, ...updates } : a);
    localStorage.setItem('kst_platform_admins', JSON.stringify(updated));
  }

  async deletePlatformAdmin(adminId) {
    if (CloudSync.isReady() && adminId) {
      await firestoreDb.collection('platform_admins').doc(adminId).delete();
    }
    const currentAdmins = await this.getPlatformAdmins();
    const updated = currentAdmins.filter(a => a.id !== adminId);
    localStorage.setItem('kst_platform_admins', JSON.stringify(updated));
  }

  getCurrentFamily() {
    const cur = this.getCurrentUser();
    if (!cur || !cur.familyId) return null;
    return this.getFamilyById(cur.familyId);
  }

  // Users
  getUsers() {
    return this.get(STORAGE_KEYS.USERS) || [];
  }

  getChildren(familyId) {
    const users = this.getUsers();
    if (familyId) {
      return users.filter(u => u.role === 'child' && u.familyId === familyId);
    }
    const cur = this.getCurrentUser();
    if (cur && cur.familyId) {
      return users.filter(u => u.role === 'child' && u.familyId === cur.familyId);
    }
    return users.filter(u => u.role === 'child');
  }

  getUsersForFamily(familyId) {
    if (!familyId) return [];
    return this.getUsers().filter(u => u.familyId === familyId);
  }

  getUserById(id) {
    return this.getUsers().find(u => u.id === id);
  }

  addUser(user) {
    const users = this.getUsers();
    if (!user.familyId) {
      const cur = this.getCurrentUser();
      if (cur && cur.familyId) {
        user.familyId = cur.familyId;
      } else {
        const families = this.getFamilies();
        user.familyId = families[0] ? families[0].id : 'fam_101';
      }
    }
    if (user.role === 'child' && typeof this.canAddStudentToFamily === 'function') {
      const quota = this.canAddStudentToFamily(user.familyId);
      if (!quota.allowed) {
        console.warn(`Family student quota reached (${quota.currentCount}/${quota.maxLimit}).`);
        return null;
      }
    }
    users.push(user);
    this.save(STORAGE_KEYS.USERS, users);
    CloudSync.setDoc('users', user.id, user);
    return user;
  }

  updateUser(id, updates) {
    let updatedUser = null;
    const users = this.getUsers().map(u => {
      if (u.id === id) {
        updatedUser = { ...u, ...updates };
        return updatedUser;
      }
      return u;
    });
    this.save(STORAGE_KEYS.USERS, users);
    if (updatedUser) {
      CloudSync.setDoc('users', id, updatedUser);
    }
    const cur = this.getCurrentUser();
    if (cur && cur.id === id) {
      this.setCurrentUser({ ...cur, ...updates });
    }
  }

  deleteUser(id) {
    const users = this.getUsers().filter(u => u.id !== id);
    this.save(STORAGE_KEYS.USERS, users);
    CloudSync.deleteDoc('users', id);

    this._cascadeDeleteRelatedData({ userIds: new Set([id]) });
  }

  // Session (Uses sessionStorage so refreshes preserve active session, while fresh window/tab opens land cleanly on PIN login)
  getCurrentUser() {
    try {
      const userId = sessionStorage.getItem(SESSION_KEYS.ACTIVE_USER_ID);
      if (!userId) return null;
      return this.getUserById(userId) || null;
    } catch (e) {
      return null;
    }
  }

  setCurrentUser(user) {
    try {
      if (user && user.id) {
        sessionStorage.setItem(SESSION_KEYS.ACTIVE_USER_ID, user.id);
      } else {
        sessionStorage.removeItem(SESSION_KEYS.ACTIVE_USER_ID);
      }
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ID);
      if (typeof this.syncCloudForCurrentContext === 'function') {
        this.syncCloudForCurrentContext();
      }
    } catch (e) {
      console.error(e);
    }
  }

  logout() {
    try {
      sessionStorage.removeItem(SESSION_KEYS.ACTIVE_USER_ID);
      sessionStorage.removeItem('kst_super_admin_active');
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ID);
      if (typeof this.syncCloudForCurrentContext === 'function') {
        this.syncCloudForCurrentContext();
      }
    } catch (e) {}
  }

  // Subjects Management (Integrated JSON Master + Family Cloud Overrides)
  getAllSyllabus(syllabusType = 'kerala') {
    const master = (typeof MasterDataLoader !== 'undefined') ? MasterDataLoader.getSyllabus() : null;
    const typeKey = (syllabusType && String(syllabusType).toLowerCase().includes('cbse')) ? 'cbse' : 'kerala';
    const fallback = typeKey === 'cbse' ? DEFAULT_CBSE_SYLLABUS : DEFAULT_KERALA_SYLLABUS;
    return (master && master[typeKey]) ? master[typeKey] : fallback;
  }

  getSubjectsForGrade(grade, syllabusType = 'kerala') {
    const g = parseInt(grade, 10);
    const typeKey = (syllabusType && String(syllabusType).toLowerCase().includes('cbse')) ? 'cbse' : 'kerala';
    const baseSyllabus = this.getAllSyllabus(typeKey);
    const baseSubjects = (baseSyllabus && baseSyllabus[g]) ? JSON.parse(JSON.stringify(baseSyllabus[g])) : [];

    // Check if current active family has custom overrides in cloud
    const curFamily = this.getCurrentFamily();
    if (curFamily && curFamily.customSyllabus && curFamily.customSyllabus[typeKey] && curFamily.customSyllabus[typeKey][g]) {
      const overrides = curFamily.customSyllabus[typeKey][g];
      return overrides;
    }

    // LocalStorage fallback for legacy offline mode
    const raw = this.get(STORAGE_KEYS.SYLLABUS);
    if (raw && raw[typeKey] && raw[typeKey][g]) {
      return raw[typeKey][g];
    }

    return baseSubjects;
  }

  addSubject(grade, subject, syllabusType = 'kerala') {
    const g = parseInt(grade, 10);
    const typeKey = (syllabusType && String(syllabusType).toLowerCase().includes('cbse')) ? 'cbse' : 'kerala';
    const currentList = this.getSubjectsForGrade(g, typeKey);
    const updatedList = [...currentList, subject];

    // Save to LocalStorage
    let raw = this.get(STORAGE_KEYS.SYLLABUS) || {};
    if (!raw[typeKey]) raw[typeKey] = {};
    raw[typeKey][g] = updatedList;
    this.save(STORAGE_KEYS.SYLLABUS, raw);

    // Save to Family Cloud Document in Firestore
    const curFamily = this.getCurrentFamily();
    if (curFamily) {
      if (!curFamily.customSyllabus) curFamily.customSyllabus = {};
      if (!curFamily.customSyllabus[typeKey]) curFamily.customSyllabus[typeKey] = {};
      curFamily.customSyllabus[typeKey][g] = updatedList;
      this.updateFamily(curFamily.id, { customSyllabus: curFamily.customSyllabus });
    }

    return subject;
  }

  updateSubject(grade, subjectId, updates, syllabusType = 'kerala') {
    const g = parseInt(grade, 10);
    const typeKey = (syllabusType && String(syllabusType).toLowerCase().includes('cbse')) ? 'cbse' : 'kerala';
    const currentList = this.getSubjectsForGrade(g, typeKey);
    const updatedList = currentList.map(s => s.id === subjectId ? { ...s, ...updates } : s);

    // Save to LocalStorage
    let raw = this.get(STORAGE_KEYS.SYLLABUS) || {};
    if (!raw[typeKey]) raw[typeKey] = {};
    raw[typeKey][g] = updatedList;
    this.save(STORAGE_KEYS.SYLLABUS, raw);

    // Save to Family Cloud Document in Firestore
    const curFamily = this.getCurrentFamily();
    if (curFamily) {
      if (!curFamily.customSyllabus) curFamily.customSyllabus = {};
      if (!curFamily.customSyllabus[typeKey]) curFamily.customSyllabus[typeKey] = {};
      curFamily.customSyllabus[typeKey][g] = updatedList;
      this.updateFamily(curFamily.id, { customSyllabus: curFamily.customSyllabus });
    }
  }

  deleteSubject(grade, subjectId, syllabusType = 'kerala') {
    const g = parseInt(grade, 10);
    const typeKey = (syllabusType && String(syllabusType).toLowerCase().includes('cbse')) ? 'cbse' : 'kerala';
    const currentList = this.getSubjectsForGrade(g, typeKey);
    const updatedList = currentList.filter(s => s.id !== subjectId);

    // Save to LocalStorage
    let raw = this.get(STORAGE_KEYS.SYLLABUS) || {};
    if (!raw[typeKey]) raw[typeKey] = {};
    raw[typeKey][g] = updatedList;
    this.save(STORAGE_KEYS.SYLLABUS, raw);

    // Save to Family Cloud Document in Firestore
    const curFamily = this.getCurrentFamily();
    if (curFamily) {
      if (!curFamily.customSyllabus) curFamily.customSyllabus = {};
      if (!curFamily.customSyllabus[typeKey]) curFamily.customSyllabus[typeKey] = {};
      curFamily.customSyllabus[typeKey][g] = updatedList;
      this.updateFamily(curFamily.id, { customSyllabus: curFamily.customSyllabus });
    }
  }

  resetSubjectsForGrade(grade, syllabusType = 'kerala') {
    const g = parseInt(grade, 10);
    const typeKey = (syllabusType && String(syllabusType).toLowerCase().includes('cbse')) ? 'cbse' : 'kerala';
    const baseSyllabus = this.getAllSyllabus(typeKey);
    const defaultList = (baseSyllabus && baseSyllabus[g]) ? JSON.parse(JSON.stringify(baseSyllabus[g])) : [];

    // Reset in LocalStorage
    let raw = this.get(STORAGE_KEYS.SYLLABUS) || {};
    if (raw[typeKey]) {
      delete raw[typeKey][g];
      this.save(STORAGE_KEYS.SYLLABUS, raw);
    }

    // Reset in Family Cloud Document
    const curFamily = this.getCurrentFamily();
    if (curFamily && curFamily.customSyllabus && curFamily.customSyllabus[typeKey]) {
      delete curFamily.customSyllabus[typeKey][g];
      this.updateFamily(curFamily.id, { customSyllabus: curFamily.customSyllabus });
    }
  }

  // Task Categories Management (Integrated JSON Master + Family Cloud Overrides)
  getCategories() {
    const masterCats = (typeof MasterDataLoader !== 'undefined') ? MasterDataLoader.getCategories() : DEFAULT_TASK_CATEGORIES;
    const curFamily = this.getCurrentFamily();
    if (curFamily && curFamily.customCategories && curFamily.customCategories.length > 0) {
      return curFamily.customCategories;
    }
    return this.get(STORAGE_KEYS.CATEGORIES) || masterCats;
  }

  addCategory(category) {
    const categories = [...this.getCategories(), category];
    this.save(STORAGE_KEYS.CATEGORIES, categories);

    const curFamily = this.getCurrentFamily();
    if (curFamily) {
      curFamily.customCategories = categories;
      this.updateFamily(curFamily.id, { customCategories: categories });
    }
    return category;
  }

  updateCategory(id, updates) {
    const categories = this.getCategories().map(c => c.id === id ? { ...c, ...updates } : c);
    this.save(STORAGE_KEYS.CATEGORIES, categories);

    const curFamily = this.getCurrentFamily();
    if (curFamily) {
      curFamily.customCategories = categories;
      this.updateFamily(curFamily.id, { customCategories: categories });
    }
  }

  deleteCategory(id) {
    const categories = this.getCategories().filter(c => c.id !== id);
    this.save(STORAGE_KEYS.CATEGORIES, categories);

    const curFamily = this.getCurrentFamily();
    if (curFamily) {
      curFamily.customCategories = categories;
      this.updateFamily(curFamily.id, { customCategories: categories });
    }
  }

  resetCategories() {
    const masterCats = (typeof MasterDataLoader !== 'undefined') ? MasterDataLoader.getCategories() : DEFAULT_TASK_CATEGORIES;
    this.save(STORAGE_KEYS.CATEGORIES, masterCats);

    const curFamily = this.getCurrentFamily();
    if (curFamily && curFamily.customCategories) {
      delete curFamily.customCategories;
      this.updateFamily(curFamily.id, { customCategories: null });
    }
  }

  // Phase 2: Wipe All Cloud Test Data for Fresh Production Launch
  async wipeAllCloudData({ keepSession = false } = {}) {
    if (CloudSync.isReady()) {
      const collections = [
        'tasks',
        'rewards',
        'users',
        'families',
        'classrooms',
        'classroom_enrollments',
        'classroom_notices',
        'progress_reports',
        'institutions',
        'support_tickets'
      ];
      for (const col of collections) {
        try {
          const snap = await firestoreDb.collection(col).get();
          if (snap.empty) continue;
          const batch = firestoreDb.batch();
          snap.forEach(doc => batch.delete(doc.ref));
          await batch.commit();
        } catch (e) {
          console.warn('Wipe collection error:', col, e);
        }
      }
    }
    const theme = localStorage.getItem('study_tracker_theme');
    const selectedEnv = localStorage.getItem('kst_selected_env');
    const devKey = (typeof CURRENT_ENV_KEY !== 'undefined' && CURRENT_ENV_KEY === 'demo') ? 'kst_device_family_code_demo' : 'kst_device_family_code_prod';
    
    // Clear only current environment's localStorage cache
    this._memCache = {};
    Object.values(STORAGE_KEYS).forEach(k => {
      try { localStorage.removeItem(k); } catch (e) {}
    });
    try {
      localStorage.removeItem(devKey);
      localStorage.removeItem('kst_device_family_code');
    } catch (e) {}
    if (theme) localStorage.setItem('study_tracker_theme', theme);
    if (selectedEnv) localStorage.setItem('kst_selected_env', selectedEnv);
    this.save(STORAGE_KEYS.FAMILIES, []);
    this.save(STORAGE_KEYS.USERS, []);
    this.save(STORAGE_KEYS.TASKS, []);
    this.save(STORAGE_KEYS.REWARDS, []);
    if (STORAGE_KEYS.CLASSROOMS) this.save(STORAGE_KEYS.CLASSROOMS, []);
    if (STORAGE_KEYS.CLASSROOM_ENROLLMENTS) this.save(STORAGE_KEYS.CLASSROOM_ENROLLMENTS, []);
    if (STORAGE_KEYS.CLASSROOM_NOTICES) this.save(STORAGE_KEYS.CLASSROOM_NOTICES, []);
    if (STORAGE_KEYS.PROGRESS_REPORTS) this.save(STORAGE_KEYS.PROGRESS_REPORTS, []);
    if (STORAGE_KEYS.INSTITUTIONS) this.save(STORAGE_KEYS.INSTITUTIONS, []);
    if (STORAGE_KEYS.SUPPORT_TICKETS) this.save(STORAGE_KEYS.SUPPORT_TICKETS, []);
    this.save(STORAGE_KEYS.SYLLABUS, {
      kerala: DEFAULT_KERALA_SYLLABUS,
      cbse: DEFAULT_CBSE_SYLLABUS
    });
    this.save(STORAGE_KEYS.CATEGORIES, DEFAULT_TASK_CATEGORIES);
    if (!keepSession) {
      try {
        sessionStorage.clear();
      } catch (e) {}
      this.logout();
    }
  }

  // Backup & Restore (Data Portability between Laptop, Mobile & Future Cloud)
  exportBackup() {
    const backup = {
      app: 'KidsStudyTracker',
      version: 3,
      exportedAt: new Date().toISOString(),
      families: this.getFamilies(),
      users: this.getUsers(),
      tasks: this.getTasks(),
      rewards: this.getRewards(),
      classrooms: typeof this.getClassrooms === 'function' ? this.getClassrooms() : [],
      classroomEnrollments: typeof this.getAllEnrollments === 'function' ? this.getAllEnrollments() : [],
      classroomNotices: STORAGE_KEYS.CLASSROOM_NOTICES ? (this.get(STORAGE_KEYS.CLASSROOM_NOTICES) || []) : [],
      progressReports: typeof this.getAllProgressReports === 'function' ? this.getAllProgressReports() : [],
      institutions: typeof this.getInstitutions === 'function' ? this.getInstitutions() : [],
      supportTickets: this.getSupportTickets(),
      syllabus: this.get(STORAGE_KEYS.SYLLABUS),
      categories: this.getCategories()
    };
    return JSON.stringify(backup, null, 2);
  }

  importBackup(backupData) {
    if (!backupData || !Array.isArray(backupData.users) || !Array.isArray(backupData.tasks)) {
      throw new Error('Invalid backup format: missing users or tasks array');
    }
    this._memCache = {};
    if (Array.isArray(backupData.families)) this.save(STORAGE_KEYS.FAMILIES, backupData.families);
    this.save(STORAGE_KEYS.USERS, backupData.users);
    this.save(STORAGE_KEYS.TASKS, backupData.tasks);
    if (Array.isArray(backupData.rewards)) this.save(STORAGE_KEYS.REWARDS, backupData.rewards);
    if (STORAGE_KEYS.CLASSROOMS && Array.isArray(backupData.classrooms)) this.save(STORAGE_KEYS.CLASSROOMS, backupData.classrooms);
    if (STORAGE_KEYS.CLASSROOM_ENROLLMENTS && Array.isArray(backupData.classroomEnrollments)) this.save(STORAGE_KEYS.CLASSROOM_ENROLLMENTS, backupData.classroomEnrollments);
    if (STORAGE_KEYS.CLASSROOM_NOTICES && Array.isArray(backupData.classroomNotices)) this.save(STORAGE_KEYS.CLASSROOM_NOTICES, backupData.classroomNotices);
    if (STORAGE_KEYS.PROGRESS_REPORTS && Array.isArray(backupData.progressReports)) this.save(STORAGE_KEYS.PROGRESS_REPORTS, backupData.progressReports);
    if (STORAGE_KEYS.INSTITUTIONS && Array.isArray(backupData.institutions)) this.save(STORAGE_KEYS.INSTITUTIONS, backupData.institutions);
    if (STORAGE_KEYS.SUPPORT_TICKETS && Array.isArray(backupData.supportTickets)) this.save(STORAGE_KEYS.SUPPORT_TICKETS, backupData.supportTickets);
    if (backupData.syllabus && typeof backupData.syllabus === 'object') this.save(STORAGE_KEYS.SYLLABUS, backupData.syllabus);
    if (Array.isArray(backupData.categories)) this.save(STORAGE_KEYS.CATEGORIES, backupData.categories);
    return true;
  }

  async exportCloudBackup() {
    if (!CloudSync.isReady()) {
      return this.exportBackup();
    }
    const fetchCol = async (colName) => {
      const snap = await firestoreDb.collection(colName).get();
      const items = [];
      snap.forEach(doc => items.push({ ...doc.data(), id: doc.id }));
      return items;
    };
    const [
      families, users, tasks, rewards,
      classrooms, classroomEnrollments, classroomNotices,
      progressReports, institutions, supportTickets, platformAdmins
    ] = await Promise.all([
      fetchCol('families'),
      fetchCol('users'),
      fetchCol('tasks'),
      fetchCol('rewards'),
      fetchCol('classrooms'),
      fetchCol('classroom_enrollments'),
      fetchCol('classroom_notices'),
      fetchCol('progress_reports'),
      fetchCol('institutions'),
      fetchCol('support_tickets'),
      fetchCol('platform_admins')
    ]);

    return JSON.stringify({
      app: 'KidsStudyTracker',
      version: 3,
      source: 'firebase_cloud',
      exportedAt: new Date().toISOString(),
      families,
      users,
      tasks,
      rewards,
      classrooms,
      classroomEnrollments,
      classroomNotices,
      progressReports,
      institutions,
      supportTickets,
      platformAdmins,
      syllabus: this.get(STORAGE_KEYS.SYLLABUS),
      categories: this.getCategories()
    }, null, 2);
  }

  async restoreCloudBackup(backupData, mode = 'merge') {
    if (!backupData || !Array.isArray(backupData.users) || !Array.isArray(backupData.tasks)) {
      throw new Error('Invalid backup format: missing users or tasks array');
    }
    if (mode === 'replace') {
      await this.wipeAllCloudData({ keepSession: true });
    }

    const colMap = [
      { storageKey: STORAGE_KEYS.FAMILIES, backupKey: 'families', cloudCol: 'families' },
      { storageKey: STORAGE_KEYS.USERS, backupKey: 'users', cloudCol: 'users' },
      { storageKey: STORAGE_KEYS.TASKS, backupKey: 'tasks', cloudCol: 'tasks' },
      { storageKey: STORAGE_KEYS.REWARDS, backupKey: 'rewards', cloudCol: 'rewards' },
      { storageKey: STORAGE_KEYS.CLASSROOMS, backupKey: 'classrooms', cloudCol: 'classrooms' },
      { storageKey: STORAGE_KEYS.CLASSROOM_ENROLLMENTS, backupKey: 'classroomEnrollments', cloudCol: 'classroom_enrollments' },
      { storageKey: STORAGE_KEYS.CLASSROOM_NOTICES, backupKey: 'classroomNotices', cloudCol: 'classroom_notices' },
      { storageKey: STORAGE_KEYS.PROGRESS_REPORTS, backupKey: 'progressReports', cloudCol: 'progress_reports' },
      { storageKey: STORAGE_KEYS.INSTITUTIONS, backupKey: 'institutions', cloudCol: 'institutions' },
      { storageKey: STORAGE_KEYS.SUPPORT_TICKETS, backupKey: 'supportTickets', cloudCol: 'support_tickets' }
    ];

    this._memCache = {};
    let totalDocs = 0;

    for (const { storageKey, backupKey, cloudCol } of colMap) {
      const incoming = Array.isArray(backupData[backupKey]) ? backupData[backupKey] : [];
      if (!storageKey) continue;

      if (mode === 'merge') {
        const existing = this.get(storageKey) || [];
        const mergedMap = new Map();
        existing.forEach(item => { if (item && item.id) mergedMap.set(item.id, item); });
        incoming.forEach(item => { if (item && item.id) mergedMap.set(item.id, item); });
        this.save(storageKey, Array.from(mergedMap.values()));
      } else {
        this.save(storageKey, incoming);
      }

      if (CloudSync.isReady() && incoming.length > 0) {
        for (let i = 0; i < incoming.length; i += 400) {
          const chunk = incoming.slice(i, i + 400);
          const batch = firestoreDb.batch();
          chunk.forEach(doc => {
            if (doc && doc.id) {
              batch.set(firestoreDb.collection(cloudCol).doc(String(doc.id)), doc, { merge: mode === 'merge' });
            }
          });
          await batch.commit();
        }
      }
      totalDocs += incoming.length;
    }

    if (CloudSync.isReady() && Array.isArray(backupData.platformAdmins) && backupData.platformAdmins.length > 0) {
      const batch = firestoreDb.batch();
      backupData.platformAdmins.forEach(adm => {
        if (adm && adm.id) batch.set(firestoreDb.collection('platform_admins').doc(String(adm.id)), adm, { merge: true });
      });
      await batch.commit();
      totalDocs += backupData.platformAdmins.length;
    }

    if (backupData.syllabus && typeof backupData.syllabus === 'object') this.save(STORAGE_KEYS.SYLLABUS, backupData.syllabus);
    if (Array.isArray(backupData.categories)) this.save(STORAGE_KEYS.CATEGORIES, backupData.categories);
    return { mode, totalDocs };
  }

  // Support Tickets & Contact Requests
  getSupportTickets() {
    return this.get(STORAGE_KEYS.SUPPORT_TICKETS) || [];
  }

  getSupportTicketsForFamily(familyId) {
    if (!familyId) return [];
    return this.getSupportTickets().filter(t => t.familyId === familyId);
  }

  getSupportTicketsForTeacher(teacherId, familyId = null) {
    if (!teacherId && !familyId) return [];
    return this.getSupportTickets().filter(t => {
      if (teacherId && (t.teacherId === teacherId || t.submittedByUserId === teacherId)) return true;
      if (familyId && t.familyId === familyId && t.portal === 'teacher') return true;
      return false;
    });
  }

  addSupportTicket(ticket) {
    const tickets = this.getSupportTickets();
    tickets.unshift(ticket);
    this.save(STORAGE_KEYS.SUPPORT_TICKETS, tickets);
    CloudSync.setDoc('support_tickets', ticket.id, ticket);
    return ticket;
  }

  updateSupportTicket(ticketId, updates) {
    const tickets = this.getSupportTickets();
    let updated = null;
    const newTickets = tickets.map(t => {
      if (t.id === ticketId) {
        updated = { ...t, ...updates };
        return updated;
      }
      return t;
    });
    if (updated) {
      this.save(STORAGE_KEYS.SUPPORT_TICKETS, newTickets);
      CloudSync.setDoc('support_tickets', ticketId, updated);
    }
    return updated;
  }

  deleteSupportTicket(ticketId) {
    const tickets = this.getSupportTickets().filter(t => t.id !== ticketId);
    this.save(STORAGE_KEYS.SUPPORT_TICKETS, tickets);
    CloudSync.deleteDoc('support_tickets', ticketId);
  }

  resetToDemo() {
    this.seedDemoData();
  }

  seedDemoData() {
    const seed = getDemoSeedData();
    const families = seed.families || [];
    const users = seed.users || [];
    const tasks = seed.tasks || [];
    const rewards = seed.rewards || [];
    const classrooms = seed.classrooms || [];
    const classroomEnrollments = seed.classroomEnrollments || [];
    const classroomNotices = seed.classroomNotices || [];
    const progressReports = seed.progressReports || [];
    const supportTickets = seed.supportTickets || [];

    this._memCache = {};
    this.save(STORAGE_KEYS.FAMILIES, families);
    this.save(STORAGE_KEYS.USERS, users);
    this.save(STORAGE_KEYS.TASKS, tasks);
    this.save(STORAGE_KEYS.REWARDS, rewards);
    if (STORAGE_KEYS.CLASSROOMS) this.save(STORAGE_KEYS.CLASSROOMS, classrooms);
    if (STORAGE_KEYS.CLASSROOM_ENROLLMENTS) this.save(STORAGE_KEYS.CLASSROOM_ENROLLMENTS, classroomEnrollments);
    if (STORAGE_KEYS.CLASSROOM_NOTICES) this.save(STORAGE_KEYS.CLASSROOM_NOTICES, classroomNotices);
    if (STORAGE_KEYS.PROGRESS_REPORTS) this.save(STORAGE_KEYS.PROGRESS_REPORTS, progressReports);
    if (STORAGE_KEYS.SUPPORT_TICKETS) this.save(STORAGE_KEYS.SUPPORT_TICKETS, supportTickets);

    const masterSyllabus = (typeof MasterDataLoader !== 'undefined') ? MasterDataLoader.getSyllabus() : {
      kerala: DEFAULT_KERALA_SYLLABUS,
      cbse: DEFAULT_CBSE_SYLLABUS
    };
    const masterCats = (typeof MasterDataLoader !== 'undefined') ? MasterDataLoader.getCategories() : DEFAULT_TASK_CATEGORIES;

    this.save(STORAGE_KEYS.SYLLABUS, masterSyllabus);
    this.save(STORAGE_KEYS.CATEGORIES, masterCats);

    if (CloudSync.isReady()) {
      families.forEach(f => CloudSync.setDoc('families', f.id, f));
      users.forEach(u => CloudSync.setDoc('users', u.id, u));
      tasks.forEach(t => CloudSync.setDoc('tasks', t.id, t));
      rewards.forEach(r => CloudSync.setDoc('rewards', r.id, r));
      classrooms.forEach(c => CloudSync.setDoc('classrooms', c.id, c));
      classroomEnrollments.forEach(e => CloudSync.setDoc('classroom_enrollments', e.id, e));
      classroomNotices.forEach(n => CloudSync.setDoc('classroom_notices', n.id, n));
      progressReports.forEach(r => CloudSync.setDoc('progress_reports', r.id, r));
      supportTickets.forEach(s => CloudSync.setDoc('support_tickets', s.id, s));
    }
    this.logout();
    if (typeof renderApp === 'function') renderApp();
  }
}

const store = new DataStore();
