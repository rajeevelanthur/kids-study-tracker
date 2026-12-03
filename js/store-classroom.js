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
      let cloudClassrooms = [];
      if (CloudSync.isReady()) {
        const snap = await firestoreDb.collection('classrooms').get();
        snap.forEach(doc => cloudClassrooms.push({ ...doc.data(), id: doc.id }));
      }
      if (cloudClassrooms.length === 0) {
        cloudClassrooms = await CloudSync.restListCollection('classrooms');
      }
      const matched = cloudClassrooms.find(c => normalize(c.code) === clean && c.status !== 'deleted' && c.status !== 'archived') || null;
      if (cloudClassrooms.length > 0) {
        this.save(STORAGE_KEYS.CLASSROOMS, cloudClassrooms);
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

  createClassroom({ teacherId, teacherName, name, description = '', institution = '', syllabus = '', grade = 'general', subject = 'General', attachmentUrl = '' }) {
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
    return this.updateClassroom(classroomId, {
      status: 'archived',
      archivedAt: new Date().toISOString()
    });
  }

  restoreClassroom(classroomId) {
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

  // Classroom Notices & Study Materials
  getClassroomNotices(classroomId) {
    const notices = this.get(STORAGE_KEYS.CLASSROOM_NOTICES) || [];
    if (!classroomId) return notices;
    return notices.filter(n => n.classroomId === classroomId);
  }

  addClassroomNotice({ classroomId, teacherId, teacherName, message, attachmentUrl = '' }) {
    const notices = this.get(STORAGE_KEYS.CLASSROOM_NOTICES) || [];
    const notice = {
      id: 'not_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      classroomId,
      teacherId,
      teacherName: teacherName || 'Teacher',
      message,
      attachmentUrl,
      createdAt: new Date().toISOString()
    };
    notices.unshift(notice);
    this.save(STORAGE_KEYS.CLASSROOM_NOTICES, notices);
    CloudSync.setDoc('classroom_notices', notice.id, notice);
    return notice;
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
}

Object.getOwnPropertyNames(DataStoreClassroomMixin.prototype).forEach(k => {
  if (k !== 'constructor') DataStore.prototype[k] = DataStoreClassroomMixin.prototype[k];
});
