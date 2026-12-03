/**
 * Kids Study Tracker - Firebase Cloud Firestore Sync Helper
 */

const CloudSync = {
  isReady() {
    return typeof firestoreDb !== 'undefined' && firestoreDb !== null && isFirebaseActive;
  },

  getProjectId() {
    return (typeof CURRENT_ENV_CONFIG !== 'undefined' && CURRENT_ENV_CONFIG.projectId)
      ? CURRENT_ENV_CONFIG.projectId
      : 'kids-study-tracker';
  },

  toRestFields(obj) {
    const fields = {};
    Object.keys(obj || {}).forEach(k => {
      const v = obj[k];
      if (v === undefined || v === null) return;
      if (typeof v === 'boolean') fields[k] = { booleanValue: v };
      else if (typeof v === 'number') fields[k] = Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
      else if (typeof v === 'object') fields[k] = { stringValue: JSON.stringify(v) };
      else fields[k] = { stringValue: String(v) };
    });
    return fields;
  },

  fromRestDoc(doc) {
    const id = (doc.name || '').split('/').pop();
    const out = { id };
    const fields = doc.fields || {};
    Object.keys(fields).forEach(k => {
      const val = fields[k];
      if ('stringValue' in val) {
        const s = val.stringValue;
        if ((s.startsWith('{') && s.endsWith('}')) || (s.startsWith('[') && s.endsWith(']'))) {
          try { out[k] = JSON.parse(s); return; } catch (e) {}
        }
        out[k] = s;
      } else if ('booleanValue' in val) out[k] = val.booleanValue;
      else if ('integerValue' in val) out[k] = Number(val.integerValue);
      else if ('doubleValue' in val) out[k] = Number(val.doubleValue);
    });
    return out;
  },

  async restSetDoc(collectionName, id, data) {
    try {
      const url = `https://firestore.googleapis.com/v1/projects/${this.getProjectId()}/databases/(default)/documents/${collectionName}/${encodeURIComponent(String(id))}`;
      const res = await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: this.toRestFields(data) })
      });
      return res.ok;
    } catch (e) {
      console.warn(`[CloudSync] restSetDoc error [${collectionName}/${id}]:`, e);
      return false;
    }
  },

  async restListCollection(collectionName) {
    try {
      const url = `https://firestore.googleapis.com/v1/projects/${this.getProjectId()}/databases/(default)/documents/${collectionName}?pageSize=200`;
      const res = await fetch(url);
      if (!res.ok) return [];
      const json = await res.json();
      return (json.documents || []).map(d => this.fromRestDoc(d));
    } catch (e) {
      console.warn(`[CloudSync] restListCollection error [${collectionName}]:`, e);
      return [];
    }
  },

  setDoc(collectionName, id, data) {
    if (!id) return Promise.resolve(false);
    if (!this.isReady()) {
      return this.restSetDoc(collectionName, id, data);
    }
    try {
      const sdkPromise = firestoreDb.collection(collectionName).doc(String(id)).set(data, { merge: true })
        .then(() => true)
        .catch(err => {
          console.warn(`[CloudSync] setDoc error [${collectionName}/${id}], trying REST fallback:`, err);
          return this.restSetDoc(collectionName, id, data);
        });
      // For shared cross-device collections, also push via REST so IndexedDB persistence never delays server visibility
      if (['classrooms', 'families', 'users', 'classroom_enrollments'].includes(collectionName)) {
        return Promise.all([sdkPromise, this.restSetDoc(collectionName, id, data)])
          .then(([sdkOk, restOk]) => sdkOk || restOk);
      }
      return sdkPromise;
    } catch (e) {
      console.warn(`[CloudSync] setDoc exception [${collectionName}/${id}], trying REST fallback:`, e);
      return this.restSetDoc(collectionName, id, data);
    }
  },

  deleteDoc(collectionName, id) {
    if (!this.isReady() || !id) return;
    try {
      firestoreDb.collection(collectionName).doc(String(id)).delete()
        .catch(err => console.warn(`[CloudSync] deleteDoc error [${collectionName}/${id}]:`, err));
    } catch (e) {
      console.warn(`[CloudSync] deleteDoc exception [${collectionName}/${id}]:`, e);
    }
  }
};
