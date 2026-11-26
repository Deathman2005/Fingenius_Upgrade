/**
 * Firestore to MongoDB Migration Script
 * 
 * Safely migrates existing Firestore collections (users, transactions, budgets, ai_advice)
 * into MongoDB Mongoose collections without altering or deleting Firestore data.
 * 
 * Usage:
 *   npx ts-node scripts/migrate-firestore-to-mongodb.ts [--execute]
 */

import mongoose from 'mongoose';
import { connectDB } from '../backend/src/config/database';
import { User } from '../backend/src/models/User';
import { Transaction } from '../backend/src/models/Transaction';
import { Budget } from '../backend/src/models/Budget';
import { AIAdvice } from '../backend/src/models/AIAdvice';

async function runMigration() {
  const isExecute = process.argv.includes('--execute');
  console.log(`\n======================================================`);
  console.log(`  FinGenius: Firestore to MongoDB Migration Script`);
  console.log(`  Mode: ${isExecute ? 'LIVE EXECUTION' : 'DRY RUN (preview only)'}`);
  console.log(`======================================================\n`);

  // Ensure MONGODB_URI is provided
  if (!process.env.MONGODB_URI) {
    console.error('ERROR: MONGODB_URI environment variable is required.');
    process.exit(1);
  }

  // Check if Firebase Admin credentials exist for reading legacy Firestore
  const hasFirebaseCreds = process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL;
  if (!hasFirebaseCreds) {
    console.log('NOTICE: Firebase Admin credentials not found in environment.');
    console.log('Skipping remote Firestore extraction. If you need to migrate legacy Firestore records,');
    console.log('set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY.\n');
    return;
  }

  // Dynamically import firebase-admin only if credentials present
  let admin: any;
  try {
    // Dynamic import to prevent build-time missing module error when firebase-admin is uninstalled
    // eslint-disable-next-line @typescript-eslint/no-implied-eval
    const dynamicRequire = eval('require');
    admin = dynamicRequire('firebase-admin');
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        }),
      });
    }
  } catch (err: any) {
    console.error('Failed to initialize Firebase Admin SDK:', err.message);
    return;
  }

  const firestore = admin.firestore();
  await connectDB();

  const report = {
    usersMigrated: 0,
    usersSkipped: 0,
    transactionsMigrated: 0,
    budgetsMigrated: 0,
    adviceMigrated: 0,
    errors: [] as string[],
  };

  try {
    const usersSnapshot = await firestore.collection('users').get();
    console.log(`Found ${usersSnapshot.size} user documents in Firestore.\n`);

    for (const userDoc of usersSnapshot.docs) {
      const uData = userDoc.data();
      const firestoreUid = userDoc.id;
      const username = (uData.username || uData.full_name || `user_${firestoreUid.substring(0, 6)}`)
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9_-]/g, '');

      // Check if user already exists in MongoDB
      let mongoUser = await User.findOne({
        $or: [
          { username },
          { email: uData.email },
        ],
      });

      if (!mongoUser) {
        if (isExecute) {
          mongoUser = await User.create({
            username,
            email: uData.email || `${username}@fingenius.ai`,
            full_name: uData.full_name || username,
            // Temporary migration placeholder hash - user can reset on first login
            passwordHash: '$2a$12$e8XpW1G8K0mJ6eY6iQjJ.e8pL3p0K1q2v3w4x5y6z7a8b9c0d1e2f',
            tier: uData.tier === 'premium' ? 'premium' : 'free',
            role: 'user',
            assets: Number(uData.assets || 0),
            debt: Number(uData.debt || 0),
            emergency_fund: Number(uData.emergency_fund || 0),
            risk_profile: uData.risk_profile || 'moderate',
            household_id: uData.household_id || crypto.randomUUID(),
          });
          report.usersMigrated++;
        } else {
          console.log(`[DRY-RUN] Would migrate user: ${username} (Firestore ID: ${firestoreUid})`);
          report.usersMigrated++;
        }
      } else {
        report.usersSkipped++;
      }

      const targetUserId = mongoUser?._id;

      // Migrate transactions sub-collection
      const txSnapshot = await firestore.collection('users').doc(firestoreUid).collection('transactions').get();
      for (const txDoc of txSnapshot.docs) {
        const t = txDoc.data();
        if (isExecute && targetUserId) {
          await Transaction.create({
            userId: targetUserId,
            amount: Number(t.amount || 0),
            type: t.type === 'income' ? 'income' : 'expense',
            category: (t.category || 'general').toLowerCase().trim(),
            payment_method: t.payment_method || 'credit_card',
            date: t.date || new Date().toISOString().split('T')[0],
            is_recurring: Boolean(t.is_recurring),
            description: t.description,
            vendor: t.vendor,
          });
        }
        report.transactionsMigrated++;
      }

      // Migrate budgets sub-collection
      const budgetSnapshot = await firestore.collection('users').doc(firestoreUid).collection('budgets').get();
      for (const bDoc of budgetSnapshot.docs) {
        const b = bDoc.data();
        if (isExecute && targetUserId) {
          await Budget.findOneAndUpdate(
            { userId: targetUserId, category: (b.category || bDoc.id).toLowerCase().trim() },
            { $set: { limit_amount: Number(b.limit_amount || 0) } },
            { upsert: true }
          );
        }
        report.budgetsMigrated++;
      }

      // Migrate ai_advice sub-collection
      const adviceSnapshot = await firestore.collection('users').doc(firestoreUid).collection('ai_advice').get();
      for (const aDoc of adviceSnapshot.docs) {
        const a = aDoc.data();
        if (isExecute && targetUserId) {
          await AIAdvice.create({
            userId: targetUserId,
            content: a.content || '',
            response: a.content || '',
            type: a.type || 'insight',
            event: a.event,
          });
        }
        report.adviceMigrated++;
      }
    }

    console.log(`\n======================================================`);
    console.log(`  Migration Report Summary`);
    console.log(`======================================================`);
    console.log(`  Users Migrated:        ${report.usersMigrated}`);
    console.log(`  Users Skipped:         ${report.usersSkipped}`);
    console.log(`  Transactions Migrated: ${report.transactionsMigrated}`);
    console.log(`  Budgets Migrated:      ${report.budgetsMigrated}`);
    console.log(`  AI Advice Migrated:    ${report.adviceMigrated}`);
    console.log(`======================================================\n`);
  } catch (err: any) {
    console.error('Migration failed with error:', err);
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  runMigration().then(() => process.exit(0)).catch(() => process.exit(1));
}

export default runMigration;
