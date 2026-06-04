import admin from 'firebase-admin';
import dotenv from 'dotenv';

dotenv.config();

const serviceAccount = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
};

const hasFirebaseConfig = Boolean(
  serviceAccount.projectId &&
    serviceAccount.privateKey &&
    serviceAccount.clientEmail
);

const createMockFirestore = () => {
  const dataStore = new Map();

  const getCollection = (name) => {
    if (!dataStore.has(name)) {
      dataStore.set(name, new Map());
    }
    return dataStore.get(name);
  };

  class MockDocumentSnapshot {
    constructor(id, data) {
      this.id = id;
      this._data = data;
    }

    data() {
      return this._data;
    }

    get exists() {
      return this._data !== undefined;
    }
  }

  class MockQuerySnapshot {
    constructor(docs) {
      this.docs = docs;
      this.empty = docs.length === 0;
    }
  }

  class MockDocumentReference {
    constructor(collectionName, id) {
      this.collectionName = collectionName;
      this.id = id;
      this.collectionData = getCollection(collectionName);
    }

    async set(data) {
      this.collectionData.set(this.id, { ...data });
    }

    async update(updates) {
      const existing = this.collectionData.get(this.id);
      if (!existing) {
        throw new Error('Document does not exist');
      }
      this.collectionData.set(this.id, { ...existing, ...updates });
    }

    async get() {
      return new MockDocumentSnapshot(this.id, this.collectionData.get(this.id));
    }

    async delete() {
      this.collectionData.delete(this.id);
    }
  }

  class MockQuery {
    constructor(collectionName, filters = [], orderBy = null) {
      this.collectionName = collectionName;
      this.filters = filters;
      this.orderBy = orderBy;
    }

    where(field, op, value) {
      return new MockQuery(this.collectionName, [...this.filters, { field, op, value }], this.orderBy);
    }

    orderBy(field, direction = 'asc') {
      return new MockQuery(this.collectionName, this.filters, { field, direction });
    }

    async get() {
      const collectionData = getCollection(this.collectionName);
      let results = Array.from(collectionData.entries()).map(([id, data]) => ({ id, data }));

      for (const filter of this.filters) {
        results = results.filter(({ data }) => {
          const fieldValue = data[filter.field];
          if (filter.op === '==') return fieldValue === filter.value;
          if (filter.op === '>=') return fieldValue >= filter.value;
          if (filter.op === '<=') return fieldValue <= filter.value;
          return false;
        });
      }

      if (this.orderBy) {
        const { field, direction } = this.orderBy;
        results.sort((a, b) => {
          const left = a.data[field];
          const right = b.data[field];
          if (left < right) return direction === 'asc' ? -1 : 1;
          if (left > right) return direction === 'asc' ? 1 : -1;
          return 0;
        });
      }

      const docs = results.map(({ id, data }) => new MockDocumentSnapshot(id, data));
      return new MockQuerySnapshot(docs);
    }
  }

  return {
    collection: (name) => ({
      doc: (id) => new MockDocumentReference(name, id),
      where: (field, op, value) => new MockQuery(name).where(field, op, value),
      orderBy: (field, direction) => new MockQuery(name).orderBy(field, direction),
      async get() {
        return new MockQuery(name).get();
      },
    }),
  };
};

let db;

if (hasFirebaseConfig) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
    console.log('✓ Firebase Admin SDK initialized successfully');
    db = admin.firestore();
  } catch (error) {
    console.error('✗ Firebase initialization error:', error.message);
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
    console.warn('⚠ Falling back to mock Firestore in non-production environment');
    db = createMockFirestore();
  }
} else {
  if (process.env.NODE_ENV === 'production') {
    console.error('✗ Firebase credentials are missing. Set FIREBASE_PROJECT_ID, FIREBASE_PRIVATE_KEY, and FIREBASE_CLIENT_EMAIL.');
    process.exit(1);
  }
  console.warn('⚠ Firebase credentials not found. Using in-memory mock Firestore for development/test.');
  db = createMockFirestore();
}

export { db };
export default admin;
