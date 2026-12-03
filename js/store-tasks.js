/**
 * Kids Study Tracker - Tasks & Rewards Store Methods
 * - Tasks CRUD, Comments, Likes, Submit/Approve/Reject, Rewards & History
 */

class DataStoreTasksMixin {
  // Tasks
  getTasks() {
    return this.get(STORAGE_KEYS.TASKS) || [];
  }

  getTaskById(taskId) {
    return this.getTasks().find(t => t.id === taskId);
  }

  getTasksForChild(childId) {
    return this.getTasks().filter(t => t.childId === childId);
  }

  getTasksForChildBySource(childId, source = 'all') {
    const tasks = this.getTasksForChild(childId);
    if (source === 'home') return tasks.filter(t => !t.source || t.source === 'home');
    if (source === 'classroom') return tasks.filter(t => t.source === 'classroom');
    return tasks;
  }

  getTasksForClassroom(classroomId) {
    if (!classroomId) return [];
    return this.getTasks().filter(t => t.classroomId === classroomId);
  }

  addTask(task) {
    const tasks = this.getTasks();
    if (!task.familyId && task.childId) {
      const child = this.getUserById(task.childId);
      if (child && child.familyId) {
        task.familyId = child.familyId;
      }
    }
    const validPriorities = ['high', 'medium', 'low'];
    task.priority = validPriorities.includes(String(task.priority || '').toLowerCase())
      ? String(task.priority).toLowerCase()
      : 'medium';
    if (!Array.isArray(task.comments)) task.comments = [];
    if (typeof task.likedByChild !== 'boolean') task.likedByChild = false;
    tasks.unshift(task);
    this.save(STORAGE_KEYS.TASKS, tasks);
    CloudSync.setDoc('tasks', task.id, task);
    return task;
  }

  addTaskComment(taskId, text, author = null) {
    const cleanText = String(text || '').trim();
    if (!cleanText) return null;
    const task = this.getTaskById(taskId);
    if (!task || task.status === 'completed') return null;
    const user = author || this.getCurrentUser();
    const role = (user && user.role) ? user.role : 'parent';
    const name = (user && user.name) ? user.name : (role === 'teacher' ? 'Teacher' : role === 'child' ? 'Student' : 'Parent');
    const comment = {
      id: 'cmt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      authorId: user ? user.id : '',
      authorName: name,
      authorRole: role,
      text: cleanText,
      createdAt: new Date().toISOString()
    };
    const nextComments = Array.isArray(task.comments) ? [...task.comments, comment] : [comment];
    return this.updateTask(taskId, { comments: nextComments });
  }

  deleteTaskComment(taskId, commentId, actor = null) {
    const task = this.getTaskById(taskId);
    if (!task || !Array.isArray(task.comments)) return null;
    const target = task.comments.find(c => c.id === commentId);
    if (!target) return null;
    const user = actor || this.getCurrentUser();
    if (!user) return null;
    const isTeacherMod = user.role === 'teacher';
    const isAuthor = (target.authorId && user.id && target.authorId === user.id)
      || (!target.authorId && user.role === target.authorRole);
    if (!isTeacherMod && !isAuthor) return null;
    const nextComments = task.comments.filter(c => c.id !== commentId);
    return this.updateTask(taskId, { comments: nextComments });
  }

  toggleTaskLike(taskId) {
    const task = this.getTaskById(taskId);
    if (!task) return null;
    return this.updateTask(taskId, { likedByChild: !task.likedByChild });
  }

  updateTask(taskId, updates) {
    const tasks = this.getTasks();
    let updatedTask = null;
    const newTasks = tasks.map(t => {
      if (t.id === taskId) {
        updatedTask = { ...t, ...updates };
        return updatedTask;
      }
      return t;
    });
    if (updatedTask) {
      this.save(STORAGE_KEYS.TASKS, newTasks);
      CloudSync.setDoc('tasks', taskId, updatedTask);
    }
    return updatedTask;
  }

  deleteTask(taskId) {
    const tasks = this.getTasks().filter(t => t.id !== taskId);
    this.save(STORAGE_KEYS.TASKS, tasks);
    CloudSync.deleteDoc('tasks', taskId);
  }

  submitTaskForApproval(taskId) {
    const tasks = this.getTasks();
    let updatedTask = null;
    const newTasks = tasks.map(t => {
      if (t.id === taskId && t.status !== 'completed') {
        updatedTask = {
          ...t,
          status: 'submitted',
          submittedAt: new Date().toISOString()
        };
        return updatedTask;
      }
      return t;
    });

    if (updatedTask) {
      this.save(STORAGE_KEYS.TASKS, newTasks);
      CloudSync.setDoc('tasks', taskId, updatedTask);
    }
    return updatedTask;
  }

  approveTask(taskId, feedback = {}) {
    const tasks = this.getTasks();
    let updatedTask = null;
    const newTasks = tasks.map(t => {
      if (t.id === taskId && t.status !== 'completed') {
        updatedTask = {
          ...t,
          status: 'completed',
          completedAt: new Date().toISOString(),
          sticker: feedback.sticker || '⭐',
          stickerText: feedback.stickerText || 'Great Job!',
          parentRemark: (feedback.remark || '').trim()
        };
        return updatedTask;
      }
      return t;
    });

    if (updatedTask) {
      this.save(STORAGE_KEYS.TASKS, newTasks);
      CloudSync.setDoc('tasks', taskId, updatedTask);
      const child = this.getUserById(updatedTask.childId);
      if (child) {
        const addedPts = parseInt(updatedTask.points, 10) || 0;
        this.updateUser(child.id, {
          weeklyPoints: (child.weeklyPoints || 0) + addedPts,
          totalPoints: (child.totalPoints || 0) + addedPts
        });
      }
    }
    return updatedTask;
  }

  rejectTask(taskId, reason = '') {
    const tasks = this.getTasks();
    let updatedTask = null;
    const newTasks = tasks.map(t => {
      if (t.id === taskId) {
        updatedTask = {
          ...t,
          status: 'pending',
          submittedAt: null,
          revisionReason: (reason || '').trim(),
          revisionRequestedAt: new Date().toISOString()
        };
        return updatedTask;
      }
      return t;
    });

    if (updatedTask) {
      this.save(STORAGE_KEYS.TASKS, newTasks);
      CloudSync.setDoc('tasks', taskId, updatedTask);
    }
    return updatedTask;
  }

  // Rewards
  getRewards() {
    return this.get(STORAGE_KEYS.REWARDS) || [];
  }

  getRewardForChild(childId) {
    const active = this.getRewards().filter(r => r.childId === childId && r.status === 'active');
    if (active.length === 0) return null;
    return active.sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0))[0];
  }

  saveRewardGoal(childId, prizeName, targetPoints) {
    const child = this.getUserById(childId);
    const parsedTarget = parseInt(targetPoints, 10) || 100;
    const existingActive = this.getRewardForChild(childId);
    let targetReward = null;

    if (existingActive) {
      targetReward = {
        ...existingActive,
        prizeName: prizeName || existingActive.prizeName || 'Weekend Treat & Prize 🎬🍿',
        targetPoints: parsedTarget,
        updatedAt: new Date().toISOString()
      };
      const rewards = this.getRewards().map(r => r.id === existingActive.id ? targetReward : r);
      this.save(STORAGE_KEYS.REWARDS, rewards);
      CloudSync.setDoc('rewards', targetReward.id, targetReward);
    } else {
      targetReward = {
        id: 'r_' + Date.now(),
        familyId: child ? child.familyId : 'fam_101',
        childId,
        prizeName: prizeName || 'Weekend Treat & Prize 🎬🍿',
        targetPoints: parsedTarget,
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      const rewards = this.getRewards();
      rewards.push(targetReward);
      this.save(STORAGE_KEYS.REWARDS, rewards);
      CloudSync.setDoc('rewards', targetReward.id, targetReward);
    }

    // Clean up any stale duplicate active records for this child
    const staleDuplicates = this.getRewards().filter(r => r.childId === childId && r.status === 'active' && r.id !== targetReward.id);
    if (staleDuplicates.length > 0) {
      const cleaned = this.getRewards().filter(r => !staleDuplicates.some(s => s.id === r.id));
      this.save(STORAGE_KEYS.REWARDS, cleaned);
      staleDuplicates.forEach(s => CloudSync.deleteDoc('rewards', s.id));
    }

    return targetReward;
  }

  getRewardHistoryForChild(childId) {
    return this.getRewards()
      .filter(r => r.childId === childId && r.status === 'rewarded')
      .sort((a, b) => new Date(b.rewardedAt || 0) - new Date(a.rewardedAt || 0));
  }

  resetChildWeeklyPoints(childId) {
    return this.updateUser(childId, { weeklyPoints: 0 });
  }

  deleteRewardHistory(rewardId) {
    const rewards = this.getRewards().filter(r => r.id !== rewardId);
    this.save(STORAGE_KEYS.REWARDS, rewards);
    CloudSync.deleteDoc('rewards', rewardId);
  }

  markRewardGiven(childId) {
    const currentReward = this.getRewardForChild(childId);
    const child = this.getUserById(childId);
    const now = new Date();
    const dateFormatted = now.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    const weekLabel = `Week ending ${dateFormatted}`;

    let rewardedRecord = null;
    let freshRewardRecord = null;

    const rewards = this.getRewards().map(r => {
      if (r.childId === childId && r.status === 'active') {
        rewardedRecord = {
          ...r,
          status: 'rewarded',
          rewardedAt: now.toISOString(),
          weekLabel: weekLabel,
          pointsAchieved: child ? (child.weeklyPoints || 0) : (r.targetPoints || 100)
        };
        return rewardedRecord;
      }
      return r;
    });

    // Automatically re-seed fresh active goal for next week with same prize & target
    freshRewardRecord = {
      id: 'rew_' + Date.now(),
      familyId: child ? child.familyId : (currentReward ? currentReward.familyId : 'fam_101'),
      childId,
      prizeName: currentReward ? currentReward.prizeName : 'Weekend Treat & Prize 🎬🍿',
      targetPoints: currentReward ? currentReward.targetPoints : 100,
      status: 'active',
      createdAt: now.toISOString()
    };
    rewards.push(freshRewardRecord);

    this.save(STORAGE_KEYS.REWARDS, rewards);
    if (rewardedRecord) CloudSync.setDoc('rewards', rewardedRecord.id, rewardedRecord);
    if (freshRewardRecord) CloudSync.setDoc('rewards', freshRewardRecord.id, freshRewardRecord);

    this.updateUser(childId, { weeklyPoints: 0 });
  }
}

Object.getOwnPropertyNames(DataStoreTasksMixin.prototype).forEach(k => {
  if (k !== 'constructor') DataStore.prototype[k] = DataStoreTasksMixin.prototype[k];
});
