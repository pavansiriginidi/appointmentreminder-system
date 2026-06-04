import { db } from '../config/firebase.js';

// Simple normalization copied from controller
const normalizeIndianPhoneNumber = (phone) => {
  if (!phone || typeof phone !== 'string') {
    throw new Error('Phone number is required');
  }

  const cleaned = phone.replace(/[^\d+]/g, '');
  let digits = cleaned;

  if (digits.startsWith('+')) {
    if (!digits.startsWith('+91')) {
      throw new Error('Invalid Indian mobile number. Use 10 digits or +91XXXXXXXXXX.');
    }
    digits = digits.slice(3);
  } else if (digits.startsWith('91') && digits.length === 12) {
    digits = digits.slice(2);
  }

  if (!/^[6-9]\d{9}$/.test(digits)) {
    throw new Error('Invalid Indian mobile number. Use 10 digits or +91XXXXXXXXXX.');
  }

  return `+91${digits}`;
};

(async () => {
  try {
    console.log('🔎 Scanning appointments for missing `phoneNumber`...');
    const snapshot = await db.collection('appointments').get();
    let fixed = 0;
    let skipped = 0;

    for (const doc of snapshot.docs) {
      const data = doc.data();
      const hasPhoneNumber = !!data.phoneNumber;
      const hasPhone = !!data.phone;

      if (!hasPhoneNumber && hasPhone) {
        try {
          const normalized = normalizeIndianPhoneNumber(data.phone);
          await db.collection('appointments').doc(doc.id).update({ phoneNumber: normalized });
          console.log(`✓ Updated ${doc.id} → phoneNumber: ${normalized}`);
          fixed++;
        } catch (err) {
          console.warn(`⚠ Skipped ${doc.id} — invalid phone '${data.phone}': ${err.message}`);
          skipped++;
        }
      }
    }

    console.log(`\nDone. Fixed: ${fixed}, Skipped: ${skipped}`);
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err.message);
    process.exit(2);
  }
})();
