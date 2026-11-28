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

async function restoreFirestore() {
  try {
    const rawData = fs.readFileSync('firestore-backup.json', 'utf8');
    const backup = JSON.parse(rawData);

    for (const [collectionName, documents] of Object.entries(backup)) {
      console.log(`Restoring collection: ${collectionName}`);

      for (const doc of documents) {
        const { id, ...data } = doc;
        if (id) {
          await db.collection(collectionName).doc(id).set(data);
        } else {
          await db.collection(collectionName).add(data);
        }
      }
    }

    console.log('Restore completed successfully!');
  } catch (error) {
    console.error('Error restoring data:', error);
  }
}

restoreFirestore();
