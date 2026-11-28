import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';

const keyPath =
  process.env.GOOGLE_APPLICATION_CREDENTIALS ||
  [
    path.resolve('scripts/firebase/serviceAccountKey.json'),
    path.resolve('src/Firebase/serviceAccountKey.json'),
  ].find((p) => fs.existsSync(p));

if (!keyPath || !fs.existsSync(keyPath)) {
  console.error(
    'Missing serviceAccountKey.json. Set GOOGLE_APPLICATION_CREDENTIALS or place the key file in scripts/firebase/serviceAccountKey.json.'
  );
  process.exit(1);
}

const serviceAccount = JSON.parse(fs.readFileSync(keyPath, 'utf8'));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

async function backupFirestore() {
  const backup = {};
  const collections = await db.listCollections();

  for (const collection of collections) {
    console.log(`Backing up collection: ${collection.id}`);
    const snapshot = await collection.get();
    backup[collection.id] = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  }

  fs.writeFileSync('firestore-backup.json', JSON.stringify(backup, null, 2));
  console.log('Backup completed successfully!');
}

backupFirestore().catch(console.error);
