import { db } from '../config/firebase.js';

(async () => {
  try {
    console.log('🔎 Scanning appointments for missing `customerName`...');
    const snapshot = await db.collection('appointments').get();
    let fixed = 0;

    for (const doc of snapshot.docs) {
      const data = doc.data();
      const hasCustomerName = !!data.customerName;
      const hasName = !!data.name;

      if (!hasCustomerName && hasName) {
        await db.collection('appointments').doc(doc.id).update({ customerName: data.name });
        console.log(`✓ Updated ${doc.id} → customerName: ${data.name}`);
        fixed++;
      }
    }

    console.log(`\nDone. Fixed: ${fixed}`);
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err.message);
    process.exit(2);
  }
})();
