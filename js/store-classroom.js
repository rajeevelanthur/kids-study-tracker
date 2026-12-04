/**
 * Kids Study Tracker - Classroom Ecosystem Store Methods
 * - Classrooms, Enrollments, Notices, Progress Reports
 */

class DataStoreClassroomMixin {
  getClassrooms() {
    return this.get(STORAGE_KEYS.CLASSROOMS) || [];
  }

  getClassroomById(classroomId) {
    if (!classroomId) return null;
    return this.getClassrooms().find(c => c.id === classroomId) || null;
  }

  getClassroomByCode(code) {
    if (!code) return null;
    const normalize = str => (str || '').toString().replace(/[-\s_]/g, '').trim().toUpperCase();
    const clean = normalize(code);
    return this.getClassrooms().find(c => normalize(c.code) === clean && c.status !== 'deleted' && c.status !== 'archived') || null;
  }

  async fetchClassroomByCodeFromCloud(code) {
    const localMatch = this.getClassroomByCode(code);
    if (localMatch) return localMatch;
    if (!code) return null;
    try {
      const normalize = str => (str || '').toString().replace(/[-\s_]/g, '').trim().toUpperCase();
      const clean = normalize(code);
      const rawUpper = (code || '').toString().trim().toUpperCase();
      const hyphenCls = clean.startsWith('CLS') && clean.length > 3 ? `CLS-${clean.slice(3)}` : '';
      const candidates = Array.from(new Set([rawUpper, clean, hyphenCls].filter(Boolean))).slice(0, 10);

      let matched = null;
      if (CloudSync.isReady()) {
        const snap = await firestoreDb.collection('classrooms').where('code', 'in', candidates).limit(5).get();
        snap.forEach(doc => {
          const data = { ...doc.data(), id: doc.id };
          if (!matched && data.status !== 'deleted' && data.status !== 'archived') matched = data;
        });
      }
      if (matched) {
        const existing = this.getClassrooms();
        const next = existing.some(c => c.id === matched.id)
          ? existing.map(c => (c.id === matched.id ? matched : c))
          : [...existing, matched];
        this.save(STORAGE_KEYS.CLASSROOMS, next);
      }
      return matched;
    } catch (e) {
      console.warn('fetchClassroomByCodeFromCloud warning:', e);
      return null;
    }
  }

  getTeacherClassrooms(teacherId) {
    if (!teacherId) return [];
    return this.getClassrooms().filter(c => c.teacherId === teacherId && c.status !== 'deleted' && c.status !== 'archived');
  }

  getTeacherArchivedClassrooms(teacherId) {
    if (!teacherId) return [];
    return this.getClassrooms().filter(c => c.teacherId === teacherId && c.status === 'archived');
  }

  getClassroomQuotaConfig() {
    const base = (typeof MasterDataLoader !== 'undefined') ? MasterDataLoader.getClassroomConfig() : {};
    const baseRules = base.rules || {};
    const baseFree = base.freelancerRules || {};
    const baseFamily = base.familyRules || {};
    const override = (STORAGE_KEYS.CLASSROOM_QUOTA_SETTINGS ? this.get(STORAGE_KEYS.CLASSROOM_QUOTA_SETTINGS) : null) || {};
    const ovRules = override.rules || {};
    const ovFree = override.freelancerRules || {};
    const ovFamily = override.familyRules || {};

    return {
      rules: {
        maxActiveClassrooms: Number(ovRules.maxActiveClassrooms ?? ovRules.maxClassroomsPerTeacher ?? baseRules.maxClassroomsPerTeacher ?? 10),
        maxArchivedClassrooms: Number(ovRules.maxArchivedClassrooms ?? ovRules.maxArchivedClassroomsPerTeacher ?? baseRules.maxArchivedClassroomsPerTeacher ?? 25),
        maxStudentsPerClassroom: Number(ovRules.maxStudentsPerClassroom ?? baseRules.maxStudentsPerClassroom ?? 50)
      },
      freelancerRules: {
        maxActiveClassrooms: Number(ovFree.maxActiveClassrooms ?? baseFree.maxActiveClassrooms ?? 1),
        maxArchivedClassrooms: Number(ovFree.maxArchivedClassrooms ?? baseFree.maxArchivedClassrooms ?? 5),
        maxStudentsPerClassroom: Number(ovFree.maxStudentsPerClassroom ?? baseFree.maxStudentsPerClassroom ?? 10)
      },
      familyRules: {
        maxStudentsPerFamily: Math.max(1, Number(ovFamily.maxStudentsPerFamily ?? baseFamily.maxStudentsPerFamily ?? 5))
      }
    };
  }

  saveClassroomQuotaConfig(newConfig) {
    const current = this.getClassroomQuotaConfig();
    const payload = {
      rules: {
        maxActiveClassrooms: Math.max(1, Number(newConfig?.rules?.maxActiveClassrooms ?? current.rules.maxActiveClassrooms)),
        maxArchivedClassrooms: Math.max(0, Number(newConfig?.rules?.maxArchivedClassrooms ?? current.rules.maxArchivedClassrooms)),
        maxStudentsPerClassroom: Math.max(1, Number(newConfig?.rules?.maxStudentsPerClassroom ?? current.rules.maxStudentsPerClassroom))
      },
      freelancerRules: {
        maxActiveClassrooms: Math.max(1, Number(newConfig?.freelancerRules?.maxActiveClassrooms ?? current.freelancerRules.maxActiveClassrooms)),
        maxArchivedClassrooms: Math.max(0, Number(newConfig?.freelancerRules?.maxArchivedClassrooms ?? current.freelancerRules.maxArchivedClassrooms)),
        maxStudentsPerClassroom: Math.max(1, Number(newConfig?.freelancerRules?.maxStudentsPerClassroom ?? current.freelancerRules.maxStudentsPerClassroom))
      },
      familyRules: {
        maxStudentsPerFamily: Math.max(1, Number(newConfig?.familyRules?.maxStudentsPerFamily ?? current.familyRules.maxStudentsPerFamily))
      },
      updatedAt: new Date().toISOString()
    };
    if (STORAGE_KEYS.CLASSROOM_QUOTA_SETTINGS) {
      this.save(STORAGE_KEYS.CLASSROOM_QUOTA_SETTINGS, payload);
    }
    CloudSync.setDoc('app_settings', 'classroom_quota', payload);
    return payload;
  }

  getFamilyStudentLimit() {
    return this.getClassroomQuotaConfig().familyRules.maxStudentsPerFamily;
  }

  getFamilyStudentCount(familyId) {
    if (!familyId || typeof this.getUsersForFamily !== 'function') return 0;
    return this.getUsersForFamily(familyId).filter(u => u.role === 'child').length;
  }

  canAddStudentToFamily(familyId) {
    const maxLimit = this.getFamilyStudentLimit();
    const currentCount = this.getFamilyStudentCount(familyId);
    return {
      allowed: currentCount < maxLimit,
      currentCount,
      maxLimit,
      remaining: Math.max(0, maxLimit - currentCount)
    };
  }

  getTeacherQuotaStatus(teacherId) {
    const teacher = teacherId && typeof this.getUserById === 'function' ? this.getUserById(teacherId) : null;
    const ws = teacher && teacher.familyId && typeof this.getFamilyById === 'function' ? this.getFamilyById(teacher.familyId) : null;
    const isFreelancer = Boolean((teacher && teacher.isFreelancer) || (ws && ws.isFreelancer));
    const quotaCfg = this.getClassroomQuotaConfig();
    const tier = isFreelancer ? quotaCfg.freelancerRules : quotaCfg.rules;

    const activeCount = teacherId ? this.getTeacherClassrooms(teacherId).length : 0;
    const archivedCount = teacherId ? this.getTeacherArchivedClassrooms(teacherId).length : 0;

    return {
      isFreelancer,
      maxActive: tier.maxActiveClassrooms,
      maxArchived: tier.maxArchivedClassrooms,
      maxStudents: tier.maxStudentsPerClassroom,
      activeCount,
      archivedCount,
      canCreateActive: activeCount < tier.maxActiveClassrooms,
      canArchiveMore: archivedCount < tier.maxArchivedClassrooms
    };
  }

  getClassroomStudentQuotaStatus(classroomId) {
    const cls = this.getClassroomById(classroomId);
    const teacherQuota = this.getTeacherQuotaStatus(cls ? cls.teacherId : null);
    const activeStudents = cls ? this.getClassroomEnrollments(classroomId, 'active').length : 0;
    return {
      isFreelancer: teacherQuota.isFreelancer,
      activeStudents,
      maxStudents: teacherQuota.maxStudents,
      isFull: activeStudents >= teacherQuota.maxStudents
    };
  }

  createClassroom({ teacherId, teacherName, name, description = '', institution = '', syllabus = '', grade = 'general', subject = 'General', attachmentUrl = '' }) {
    const quota = this.getTeacherQuotaStatus(teacherId);
    if (!quota.canCreateActive) {
      return {
        quotaError: quota.isFreelancer
          ? `Freelancer plan allows up to ${quota.maxActive} active classroom(s) (${quota.activeCount}/${quota.maxActive}). Archive your current classroom or link an Institution ID to unlock more.`
          : `Active classroom limit reached (${quota.activeCount}/${quota.maxActive}).`
      };
    }

    const cfg = (typeof MasterDataLoader !== 'undefined') ? MasterDataLoader.getClassroomConfig() : {};
    const prefix = (cfg.rules && cfg.rules.classCodePrefix) ? cfg.rules.classCodePrefix : 'CLS-';
    const classrooms = this.getClassrooms();
    const id = 'cls_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    let code = '';
    do {
      code = prefix + Math.floor(100 + Math.random() * 900);
    } while (classrooms.some(c => c.code === code));

    const newClassroom = {
      id,
      code,
      teacherId,
      teacherName: teacherName || 'Teacher',
      name,
      description,
      institution,
      syllabus,
      grade,
      subject,
      attachmentUrl,
      status: 'active',
      verified: false,
      createdAt: new Date().toISOString()
    };
    classrooms.unshift(newClassroom);
    this.save(STORAGE_KEYS.CLASSROOMS, classrooms);
    CloudSync.setDoc('classrooms', id, newClassroom);
    return newClassroom;
  }

  updateClassroom(classroomId, updates) {
    const classrooms = this.getClassrooms();
    let updated = null;
    const next = classrooms.map(c => {
      if (c.id === classroomId) {
        updated = { ...c, ...updates, updatedAt: new Date().toISOString() };
        return updated;
      }
      return c;
    });
    if (updated) {
      this.save(STORAGE_KEYS.CLASSROOMS, next);
      CloudSync.setDoc('classrooms', classroomId, updated);
    }
    return updated;
  }

  archiveClassroom(classroomId) {
    const cls = this.getClassroomById(classroomId);
    if (!cls) return null;
    if (cls.status !== 'archived') {
      const quota = this.getTeacherQuotaStatus(cls.teacherId);
      if (!quota.canArchiveMore) {
        return {
          quotaError: quota.isFreelancer
            ? `Freelancer archive limit reached (${quota.archivedCount}/${quota.maxArchived}). Delete an old archived classroom first.`
            : `Archive limit reached (${quota.archivedCount}/${quota.maxArchived}).`
        };
      }
    }
    return this.updateClassroom(classroomId, {
      status: 'archived',
      archivedAt: new Date().toISOString()
    });
  }

  restoreClassroom(classroomId) {
    const cls = this.getClassroomById(classroomId);
    if (!cls) return null;
    if (cls.status === 'archived') {
      const quota = this.getTeacherQuotaStatus(cls.teacherId);
      if (!quota.canCreateActive) {
        return {
          quotaError: quota.isFreelancer
            ? `Cannot restore: Freelancer plan allows ${quota.maxActive} active classroom (${quota.activeCount}/${quota.maxActive}). Archive your active classroom first.`
            : `Active classroom limit reached (${quota.activeCount}/${quota.maxActive}).`
        };
      }
    }
    return this.updateClassroom(classroomId, {
      status: 'active',
      archivedAt: null
    });
  }

  deleteClassroom(classroomId) {
    // 1. Hard delete classroom
    const classrooms = this.getClassrooms().filter(c => c.id !== classroomId);
    this.save(STORAGE_KEYS.CLASSROOMS, classrooms);
    CloudSync.deleteDoc('classrooms', classroomId);

    // 2. Unlink all student enrollments (active + pending)
    const allEnrollments = this.getAllEnrollments();
    const removedEnrollments = allEnrollments.filter(e => e.classroomId === classroomId);
    const remainingEnrollments = allEnrollments.filter(e => e.classroomId !== classroomId);
    this.save(STORAGE_KEYS.CLASSROOM_ENROLLMENTS, remainingEnrollments);
    removedEnrollments.forEach(e => CloudSync.deleteDoc('classroom_enrollments', e.id));

    // 3. Remove unfinished (pending/submitted) tasks for this classroom; keep completed tasks & points
    const allTasks = this.getTasks();
    const tasksToDelete = allTasks.filter(t => t.classroomId === classroomId && t.status !== 'completed');
    const remainingTasks = allTasks.filter(t => !(t.classroomId === classroomId && t.status !== 'completed'));
    this.save(STORAGE_KEYS.TASKS, remainingTasks);
    tasksToDelete.forEach(t => CloudSync.deleteDoc('tasks', t.id));

    // 4. Remove classroom notices
    const allNotices = this.get(STORAGE_KEYS.CLASSROOM_NOTICES) || [];
    const noticesToDelete = allNotices.filter(n => n.classroomId === classroomId);
    const remainingNotices = allNotices.filter(n => n.classroomId !== classroomId);
    this.save(STORAGE_KEYS.CLASSROOM_NOTICES, remainingNotices);
    noticesToDelete.forEach(n => CloudSync.deleteDoc('classroom_notices', n.id));
  }

  // Enrollments (Gatekeeper Flow)
  getAllEnrollments() {
    return this.get(STORAGE_KEYS.CLASSROOM_ENROLLMENTS) || [];
  }

  getClassroomEnrollments(classroomId, status = null) {
    if (!classroomId) return [];
    return this.getAllEnrollments().filter(e =>
      e.classroomId === classroomId && (!status || e.status === status)
    );
  }

  getStudentClassrooms(studentId, status = 'active') {
    if (!studentId) return [];
    const enrollments = this.getAllEnrollments().filter(e =>
      e.studentId === studentId && (!status || e.status === status)
    );
    return enrollments.map(e => {
      const cls = this.getClassroomById(e.classroomId);
      if (!cls || cls.status === 'deleted' || cls.status === 'archived') return null;
      return { ...cls, enrollmentId: e.id, enrollmentStatus: e.status };
    }).filter(Boolean);
  }

  isStudentEnrolledInAnyClassroom(studentId) {
    return this.getStudentClassrooms(studentId, 'active').length > 0;
  }

  requestToJoinClassroom({
    classroomId,
    studentId,
    studentName,
    studentGrade = '',
    studentSyllabus = '',
    studentAvatar = '🧒',
    familyId = '',
    familyName = '',
    familyCode = '',
    parentName = '',
    parentEmail = ''
  }) {
    const enrollments = this.getAllEnrollments();
    const existing = enrollments.find(e => e.classroomId === classroomId && e.studentId === studentId);
    if (existing) return existing;

    const stuQuota = this.getClassroomStudentQuotaStatus(classroomId);
    if (stuQuota.isFull) {
      return {
        quotaError: `This classroom has reached its maximum student limit (${stuQuota.activeStudents}/${stuQuota.maxStudents}).`
      };
    }

    const cfg = (typeof MasterDataLoader !== 'undefined') ? MasterDataLoader.getClassroomConfig() : {};
    const requireApproval = (cfg.rules && cfg.rules.requireTeacherApprovalToJoin !== undefined)
      ? cfg.rules.requireTeacherApprovalToJoin
      : true;

    const enrollment = {
      id: 'enr_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      classroomId,
      studentId,
      studentName: studentName || 'Student',
      studentGrade: studentGrade || '',
      studentSyllabus: studentSyllabus || '',
      studentAvatar: studentAvatar || '🧒',
      familyId: familyId || '',
      familyName: familyName || '',
      familyCode: familyCode || '',
      parentName: parentName || 'Parent',
      parentEmail: parentEmail || '',
      status: requireApproval ? 'pending' : 'active',
      createdAt: new Date().toISOString()
    };
    enrollments.unshift(enrollment);
    this.save(STORAGE_KEYS.CLASSROOM_ENROLLMENTS, enrollments);
    CloudSync.setDoc('classroom_enrollments', enrollment.id, enrollment);
    return enrollment;
  }

  approveEnrollment(enrollmentId) {
    const enrollments = this.getAllEnrollments();
    const target = enrollments.find(e => e.id === enrollmentId);
    if (target) {
      const stuQuota = this.getClassroomStudentQuotaStatus(target.classroomId);
      if (stuQuota.isFull) {
        return {
          quotaError: stuQuota.isFreelancer
            ? `Freelancer limit reached: Maximum ${stuQuota.maxStudents} students per classroom (${stuQuota.activeStudents}/${stuQuota.maxStudents}).`
            : `Classroom student limit reached (${stuQuota.activeStudents}/${stuQuota.maxStudents}).`
        };
      }
    }
    let updated = null;
    const next = enrollments.map(e => {
      if (e.id === enrollmentId) {
        updated = { ...e, status: 'active', approvedAt: new Date().toISOString() };
        return updated;
      }
      return e;
    });
    if (updated) {
      this.save(STORAGE_KEYS.CLASSROOM_ENROLLMENTS, next);
      CloudSync.setDoc('classroom_enrollments', enrollmentId, updated);
    }
    return updated;
  }

  rejectOrRemoveEnrollment(enrollmentId) {
    const enrollments = this.getAllEnrollments().filter(e => e.id !== enrollmentId);
    this.save(STORAGE_KEYS.CLASSROOM_ENROLLMENTS, enrollments);
    CloudSync.deleteDoc('classroom_enrollments', enrollmentId);
  }

  transferStudentClassroom(enrollmentId, targetClassroomId) {
    if (!enrollmentId || !targetClassroomId) {
      return { error: 'Enrollment and target classroom are required.' };
    }
    const enrollments = this.getAllEnrollments();
    const sourceEnr = enrollments.find(e => e.id === enrollmentId);
    if (!sourceEnr) return { error: 'Student enrollment record not found.' };
    if (sourceEnr.classroomId === targetClassroomId) {
      return { error: 'Student is already in that classroom.' };
    }
    const targetCls = this.getClassroomById(targetClassroomId);
    if (!targetCls || targetCls.status === 'deleted') {
      return { error: 'Target classroom not found.' };
    }
    const duplicate = enrollments.find(e =>
      e.classroomId === targetClassroomId && e.studentId === sourceEnr.studentId
    );
    if (duplicate) {
      return { error: `${sourceEnr.studentName || 'Student'} is already enrolled in ${targetCls.name}.` };
    }
    const stuQuota = this.getClassroomStudentQuotaStatus(targetClassroomId);
    if (stuQuota.isFull) {
      return { error: `${targetCls.name} has reached its student limit (${stuQuota.activeStudents}/${stuQuota.maxStudents}).` };
    }

    const updated = {
      ...sourceEnr,
      classroomId: targetClassroomId,
      status: 'active',
      transferredFromClassroomId: sourceEnr.classroomId,
      transferredAt: new Date().toISOString()
    };
    const next = enrollments.map(e => (e.id === enrollmentId ? updated : e));
    this.save(STORAGE_KEYS.CLASSROOM_ENROLLMENTS, next);
    CloudSync.setDoc('classroom_enrollments', enrollmentId, updated);
    return { success: true, enrollment: updated, targetClassroom: targetCls };
  }

  // Classroom Notices & Study Materials
  isNoticeExpired(notice) {
    if (!notice || !notice.expiresAt) return false;
    const expMs = new Date(notice.expiresAt).getTime();
    return Number.isFinite(expMs) && expMs <= Date.now();
  }

  getClassroomNotices(classroomId, { includeExpired = false } = {}) {
    const notices = this.get(STORAGE_KEYS.CLASSROOM_NOTICES) || [];
    const byClass = classroomId ? notices.filter(n => n.classroomId === classroomId) : notices;
    if (includeExpired) return byClass;
    return byClass.filter(n => !this.isNoticeExpired(n));
  }

  addClassroomNotice({ classroomId, teacherId, teacherName, message, attachmentUrl = '', expiresAt = null }) {
    const notices = this.get(STORAGE_KEYS.CLASSROOM_NOTICES) || [];
    const notice = {
      id: 'not_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      classroomId,
      teacherId,
      teacherName: teacherName || 'Teacher',
      message,
      attachmentUrl,
      expiresAt: expiresAt || null,
      createdAt: new Date().toISOString()
    };
    notices.unshift(notice);
    this.save(STORAGE_KEYS.CLASSROOM_NOTICES, notices);
    CloudSync.setDoc('classroom_notices', notice.id, notice);
    return notice;
  }

  deleteClassroomNotice(noticeId) {
    if (!noticeId) return;
    const notices = this.get(STORAGE_KEYS.CLASSROOM_NOTICES) || [];
    const next = notices.filter(n => n.id !== noticeId);
    this.save(STORAGE_KEYS.CLASSROOM_NOTICES, next);
    CloudSync.deleteDoc('classroom_notices', noticeId);
  }

  // Progress Reports & Parent Acknowledgment
  getAllProgressReports() {
    return this.get(STORAGE_KEYS.PROGRESS_REPORTS) || [];
  }

  getClassroomReports(classroomId) {
    if (!classroomId) return [];
    return this.getAllProgressReports().filter(r => r.classroomId === classroomId);
  }

  getStudentReportsForParent(familyId, studentId = null) {
    return this.getAllProgressReports().filter(r => {
      if (studentId && r.studentId !== studentId) return false;
      if (familyId && r.familyId !== familyId) return false;
      return true;
    });
  }

  saveProgressReport({ classroomId, classroomName, teacherId, teacherName, studentId, studentName, familyId, periodLabel, stats, remarks }) {
    const reports = this.getAllProgressReports();
    const report = {
      id: 'rep_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      classroomId,
      classroomName: classroomName || '',
      teacherId,
      teacherName: teacherName || 'Teacher',
      studentId,
      studentName: studentName || 'Student',
      familyId,
      periodLabel: periodLabel || 'Monthly Report',
      stats: stats || {},
      remarks: remarks || '',
      acknowledgedByParent: false,
      acknowledgedAt: null,
      createdAt: new Date().toISOString()
    };
    reports.unshift(report);
    this.save(STORAGE_KEYS.PROGRESS_REPORTS, reports);
    CloudSync.setDoc('progress_reports', report.id, report);
    return report;
  }

  acknowledgeProgressReport(reportId, parentName = 'Parent') {
    const reports = this.getAllProgressReports();
    let updated = null;
    const next = reports.map(r => {
      if (r.id === reportId) {
        updated = {
          ...r,
          acknowledgedByParent: true,
          acknowledgedByName: parentName,
          acknowledgedAt: new Date().toISOString()
        };
        return updated;
      }
      return r;
    });
    if (updated) {
      this.save(STORAGE_KEYS.PROGRESS_REPORTS, next);
      CloudSync.setDoc('progress_reports', reportId, updated);
    }
    return updated;
  }

  updateProgressReport(reportId, updates = {}) {
    const reports = this.getAllProgressReports();
    let updated = null;
    const next = reports.map(r => {
      if (r.id === reportId) {
        if (r.acknowledgedByParent) return r;
        updated = {
          ...r,
          ...updates,
          updatedAt: new Date().toISOString()
        };
        return updated;
      }
      return r;
    });
    if (updated) {
      this.save(STORAGE_KEYS.PROGRESS_REPORTS, next);
      CloudSync.setDoc('progress_reports', reportId, updated);
    }
    return updated;
  }

  deleteProgressReport(reportId) {
    const reports = this.getAllProgressReports();
    const target = reports.find(r => r.id === reportId);
    if (!target || target.acknowledgedByParent) return false;
    const next = reports.filter(r => r.id !== reportId);
    this.save(STORAGE_KEYS.PROGRESS_REPORTS, next);
    CloudSync.deleteDoc('progress_reports', reportId);
    return true;
  }

  // ==========================================
  // INSTITUTIONS MASTER REGISTRY
  // ==========================================
  getInstitutions() {
    return (this.get(STORAGE_KEYS.INSTITUTIONS) || []).filter(i => i && i.status !== 'deleted');
  }

  getInstitutionById(institutionId) {
    if (!institutionId) return null;
    return this.getInstitutions().find(i => i.id === institutionId) || null;
  }

  getInstitutionByCode(code) {
    if (!code) return null;
    const norm = str => (str || '').toString().replace(/[-\s_]/g, '').trim().toUpperCase();
    const clean = norm(code);
    return this.getInstitutions().find(i => norm(i.code) === clean) || null;
  }

  async fetchInstitutionByCodeFromCloud(code) {
    const localMatch = this.getInstitutionByCode(code);
    if (localMatch) return localMatch;
    if (!code) return null;
    try {
      const normalize = str => (str || '').toString().replace(/[-\s_]/g, '').trim().toUpperCase();
      const clean = normalize(code);
      const rawUpper = (code || '').toString().trim().toUpperCase();
      const hyphenInst = clean.startsWith('INST') && clean.length > 4 ? `INST-${clean.slice(4)}` : '';
      const candidates = Array.from(new Set([rawUpper, clean, hyphenInst].filter(Boolean))).slice(0, 10);

      let matched = null;
      if (CloudSync.isReady()) {
        const snap = await firestoreDb.collection('institutions').where('code', 'in', candidates).limit(5).get();
        snap.forEach(doc => {
          const data = { ...doc.data(), id: doc.id };
          if (!matched && data.status !== 'deleted') matched = data;
        });
      }
      if (matched) {
        const existing = this.get(STORAGE_KEYS.INSTITUTIONS) || [];
        const next = existing.some(i => i.id === matched.id)
          ? existing.map(i => (i.id === matched.id ? matched : i))
          : [...existing, matched];
        this.save(STORAGE_KEYS.INSTITUTIONS, next);
      }
      return matched;
    } catch (e) {
      console.warn('fetchInstitutionByCodeFromCloud warning:', e);
      return null;
    }
  }

  generateFreelanceCode() {
    const existingCodes = new Set(
      this.getFamilies()
        .map(f => (f.institutionCode || '').toUpperCase())
        .filter(Boolean)
    );
    let code = '';
    do {
      const eightDigits = Math.floor(10000000 + Math.random() * 90000000);
      code = `FREE-${eightDigits}`;
    } while (existingCodes.has(code));
    return code;
  }

  registerInstitution({ name, place, pincode }) {
    const cleanName = (name || '').trim();
    const cleanPlace = (place || '').trim();
    const cleanPin = (pincode || '').toString().replace(/\D/g, '').trim();

    if (!cleanName || !cleanPlace) {
      return { error: 'Institution name and place are required.' };
    }
    if (!/^\d{6}$/.test(cleanPin)) {
      return { error: 'Please enter a valid 6-digit pincode.' };
    }

    const institutions = this.get(STORAGE_KEYS.INSTITUTIONS) || [];
    const normName = str => (str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const duplicate = institutions.find(i =>
      i.status !== 'deleted' &&
      normName(i.name) === normName(cleanName) &&
      String(i.pincode || '').trim() === cleanPin
    );
    if (duplicate) {
      return { error: `Already registered (${duplicate.code}). Please use the existing institution code.` };
    }

    // Generate unique code: English prefix + 6-digit number (e.g. INST-482913)
    let code = '';
    do {
      const sixDigits = Math.floor(100000 + Math.random() * 900000);
      code = `INST-${sixDigits}`;
    } while (institutions.some(i => i.code === code));

    const newInst = {
      id: 'inst_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      code,
      name: cleanName,
      place: cleanPlace,
      pincode: cleanPin,
      adminTeacherIds: [],
      status: 'active',
      createdAt: new Date().toISOString()
    };

    const next = [newInst, ...institutions];
    this.save(STORAGE_KEYS.INSTITUTIONS, next);
    CloudSync.setDoc('institutions', newInst.id, newInst);
    return { success: true, institution: newInst };
  }

  deleteInstitution(institutionId) {
    const institutions = this.get(STORAGE_KEYS.INSTITUTIONS) || [];
    const next = institutions.filter(i => i.id !== institutionId);
    this.save(STORAGE_KEYS.INSTITUTIONS, next);
    CloudSync.deleteDoc('institutions', institutionId);
    return true;
  }

  getInstitutionTeachers(institutionId) {
    if (!institutionId) return [];
    const inst = this.getInstitutionById(institutionId);
    const instCode = inst && inst.code ? String(inst.code).trim().toUpperCase() : '';
    const normName = str => (str || '').toString().toLowerCase().replace(/[^a-z0-9]/g, '');
    const instNameNorm = inst && inst.name ? normName(inst.name) : '';

    const teacherWsIds = new Set(
      this.getFamilies()
        .filter(f => f.type === 'teacher' && !f.isFreelancer && (
          f.institutionId === institutionId ||
          (instCode && String(f.institutionCode || '').trim().toUpperCase() === instCode) ||
          (instNameNorm && normName(f.institution || f.name) === instNameNorm)
        ))
        .map(f => f.id)
    );
    return this.getUsers().filter(u =>
      u.role === 'teacher' &&
      !u.isFreelancer &&
      (
        u.institutionId === institutionId ||
        (instNameNorm && normName(u.institution) === instNameNorm) ||
        teacherWsIds.has(u.familyId)
      )
    );
  }

  setInstitutionAdmin(institutionId, teacherUserId, isAdmin) {
    if (!institutionId || !teacherUserId) return { error: 'Institution and teacher are required.' };
    const institutions = this.get(STORAGE_KEYS.INSTITUTIONS) || [];
    const instIdx = institutions.findIndex(i => i.id === institutionId);
    if (instIdx === -1) return { error: 'Institution not found.' };

    const inst = institutions[instIdx];
    const currentAdmins = Array.isArray(inst.adminTeacherIds) ? inst.adminTeacherIds : [];
    const nextAdmins = isAdmin
      ? Array.from(new Set([...currentAdmins, teacherUserId]))
      : currentAdmins.filter(id => id !== teacherUserId);

    const updatedInst = { ...inst, adminTeacherIds: nextAdmins, updatedAt: new Date().toISOString() };
    institutions[instIdx] = updatedInst;
    this.save(STORAGE_KEYS.INSTITUTIONS, institutions);
    CloudSync.setDoc('institutions', updatedInst.id, updatedInst);

    this.updateUser(teacherUserId, {
      isInstitutionAdmin: Boolean(isAdmin),
      adminInstitutionId: isAdmin ? institutionId : null
    });

    return { success: true, institution: updatedInst };
  }
}

Object.getOwnPropertyNames(DataStoreClassroomMixin.prototype).forEach(k => {
  if (k !== 'constructor') DataStore.prototype[k] = DataStoreClassroomMixin.prototype[k];
});
