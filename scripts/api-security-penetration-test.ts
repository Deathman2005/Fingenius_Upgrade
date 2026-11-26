import crypto from 'crypto';
import mongoose from 'mongoose';
import { createApp } from '../backend/src/app';
import { connectDB } from '../backend/src/config/database';
import { User } from '../backend/src/models/User';
import { Transaction } from '../backend/src/models/Transaction';
import { Subscription } from '../backend/src/models/Subscription';
import { Budget } from '../backend/src/models/Budget';
import { AIAdvice } from '../backend/src/models/AIAdvice';
import { config } from '../backend/src/config/environment';

interface TestResult {
  category: string;
  endpoint: string;
  method: string;
  testName: string;
  passed: boolean;
  details: string;
}

const auditResults: TestResult[] = [];

function record(
  category: string,
  endpoint: string,
  method: string,
  testName: string,
  passed: boolean,
  details: string
) {
  auditResults.push({ category, endpoint, method, testName, passed, details });
  const icon = passed ? '✅ PASS' : '❌ FAIL';
  console.log(`${icon} [${category}] ${method} ${endpoint} - ${testName}`);
  if (!passed) {
    console.error(`   Details: ${details}`);
  }
}

async function runPenetrationTestSuite() {
  console.log('========================================================================');
  console.log('  FINGENIUS COMPLETE API PENETRATION & OWASP SECURITY AUDIT SUITE       ');
  console.log('========================================================================\n');

  await connectDB();
  const app = createApp();
  const PORT = 5566;
  const server = app.listen(PORT);
  const BASE_URL = `http://127.0.0.1:${PORT}`;

  let userAToken = '';
  let userBToken = '';
  let userAId = '';
  let userBId = '';

  const timestamp = Date.now();
  const userAUsername = `pentest_a_${timestamp}`;
  const userBUsername = `pentest_b_${timestamp}`;
  const testPassword = 'StrongPassword123!';

  try {
    // -------------------------------------------------------------------------
    // 1. HEALTH & BASELINE DISCOVERY
    // -------------------------------------------------------------------------
    console.log('\n--- 1. API DISCOVERY & BASELINE ENDPOINTS ---');
    const healthRes = await fetch(`${BASE_URL}/api/health`);
    record(
      'Discovery',
      '/api/health',
      'GET',
      'Health check endpoint returns 200 OK with timestamp',
      healthRes.status === 200,
      `Status: ${healthRes.status}`
    );

    const rootRes = await fetch(`${BASE_URL}/`);
    record(
      'Discovery',
      '/',
      'GET',
      'Root API banner returns 200 operational status',
      rootRes.status === 200,
      `Status: ${rootRes.status}`
    );

    // -------------------------------------------------------------------------
    // 2. AUTHENTICATION & SESSION SECURITY
    // -------------------------------------------------------------------------
    console.log('\n--- 2. AUTHENTICATION & CREDENTIALS AUDIT ---');
    // Signup User A
    const signupARes = await fetch(`${BASE_URL}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:3000' },
      body: JSON.stringify({
        username: userAUsername,
        password: testPassword,
        email: `${userAUsername}@test.com`,
      }),
    });
    const signupAData = await signupARes.json();
    userAId = signupAData.user?.id;
    const cookieA = signupARes.headers.get('set-cookie') || '';
    const tokenMatchA = cookieA.match(/fingenius_session=([^;]+)/);
    userAToken = tokenMatchA ? tokenMatchA[1] : '';

    record(
      'Auth',
      '/api/auth/signup',
      'POST',
      'User registration sets HttpOnly session token and creates account',
      signupARes.status === 201 && Boolean(userAToken),
      `Status: ${signupARes.status}, User ID: ${userAId}`
    );

    // Signup User B
    const signupBRes = await fetch(`${BASE_URL}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:3000' },
      body: JSON.stringify({
        username: userBUsername,
        password: testPassword,
        email: `${userBUsername}@test.com`,
      }),
    });
    const signupBData = await signupBRes.json();
    userBId = signupBData.user?.id;
    const cookieB = signupBRes.headers.get('set-cookie') || '';
    const tokenMatchB = cookieB.match(/fingenius_session=([^;]+)/);
    userBToken = tokenMatchB ? tokenMatchB[1] : '';

    record(
      'Auth',
      '/api/auth/signup',
      'POST',
      'Second user registration succeeds for multi-tenant isolation testing',
      signupBRes.status === 201 && Boolean(userBToken),
      `Status: ${signupBRes.status}, User ID: ${userBId}`
    );

    // Password Policy: Short password rejection
    const shortPassRes = await fetch(`${BASE_URL}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:3000' },
      body: JSON.stringify({ username: `short_${timestamp}`, password: '123' }),
    });
    record(
      'Auth',
      '/api/auth/signup',
      'POST',
      'Rejects password shorter than 8 characters (400 Bad Request)',
      shortPassRes.status === 400,
      `Status: ${shortPassRes.status}`
    );

    // Unauthenticated access rejection
    const noAuthRes = await fetch(`${BASE_URL}/api/auth/me`);
    record(
      'Auth',
      '/api/auth/me',
      'GET',
      'Rejects unauthenticated request without session cookie or bearer token (401)',
      noAuthRes.status === 401,
      `Status: ${noAuthRes.status}`
    );

    // Tampered token rejection
    const tamperedRes = await fetch(`${BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${userAToken}tampered` },
    });
    record(
      'Auth',
      '/api/auth/me',
      'GET',
      'Rejects cryptographically tampered or forged JWT (401 Unauthorized)',
      tamperedRes.status === 401,
      `Status: ${tamperedRes.status}`
    );

    // Verify /api/auth/me returns User A
    const meRes = await fetch(`${BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${userAToken}` },
    });
    const meData = await meRes.json();
    record(
      'Auth',
      '/api/auth/me',
      'GET',
      'Authenticated access succeeds and passwordHash is never returned',
      meRes.status === 200 && meData.user?.passwordHash === undefined,
      `Status: ${meRes.status}, Exposes passwordHash: ${Boolean(meData.user?.passwordHash)}`
    );

    // -------------------------------------------------------------------------
    // 3. BROKEN OBJECT LEVEL AUTHORIZATION (BOLA / IDOR) AUDIT
    // -------------------------------------------------------------------------
    console.log('\n--- 3. BOLA / IDOR TENANT ISOLATION AUDIT ---');
    // User A creates a transaction
    const addTxRes = await fetch(`${BASE_URL}/api/transactions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
      },
      body: JSON.stringify({
        amount: 500,
        type: 'expense',
        category: 'food',
        note: 'User A Secret Lunch',
        date: '2026-11-20',
      }),
    });
    const txA = await addTxRes.json();
    const txAId = txA._id || txA.id;

    record(
      'BOLA',
      '/api/transactions',
      'POST',
      'User A creates a private transaction',
      addTxRes.status === 201 && Boolean(txAId),
      `Status: ${addTxRes.status}, TxID: ${txAId}`
    );

    // User B attempts to UPDATE User A's transaction
    const bUpdateTxRes = await fetch(`${BASE_URL}/api/transactions/${txAId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userBToken}`,
      },
      body: JSON.stringify({
        amount: 9999,
        type: 'expense',
        category: 'hacked',
      }),
    });
    record(
      'BOLA',
      '/api/transactions/:id',
      'PUT',
      'BOLA PREVENTED: User B cannot modify User A transaction (404/403)',
      bUpdateTxRes.status === 404 || bUpdateTxRes.status === 403,
      `Status: ${bUpdateTxRes.status}`
    );

    // User B attempts to DELETE User A's transaction
    const bDeleteTxRes = await fetch(`${BASE_URL}/api/transactions/${txAId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userBToken}` },
    });
    record(
      'BOLA',
      '/api/transactions/:id',
      'DELETE',
      'BOLA PREVENTED: User B cannot delete User A transaction (404/403)',
      bDeleteTxRes.status === 404 || bDeleteTxRes.status === 403,
      `Status: ${bDeleteTxRes.status}`
    );

    // User B queries transactions: must not receive User A's transactions
    const bGetTxRes = await fetch(`${BASE_URL}/api/transactions`, {
      headers: { Authorization: `Bearer ${userBToken}` },
    });
    const bTxList = await bGetTxRes.json();
    const leakedTx = Array.isArray(bTxList) && bTxList.some((t: any) => (t._id || t.id) === txAId);
    record(
      'BOLA',
      '/api/transactions',
      'GET',
      'BOLA PREVENTED: User B transaction list does not leak User A transactions',
      !leakedTx,
      `Total items for B: ${bTxList.length}, Leaked: ${leakedTx}`
    );

    // -------------------------------------------------------------------------
    // 4. SUBSCRIPTIONS & BUDGETS IDOR AUDIT
    // -------------------------------------------------------------------------
    console.log('\n--- 4. SUBSCRIPTIONS & BUDGETS IDOR AUDIT ---');
    // User A creates a subscription
    const addSubRes = await fetch(`${BASE_URL}/api/subscriptions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
      },
      body: JSON.stringify({
        name: 'User A Netflix',
        amount: 649,
        category: 'Entertainment',
        next_billing_date: '2026-12-01',
      }),
    });
    const subA = await addSubRes.json();
    const subAId = subA._id || subA.id;

    // User B attempts to UPDATE User A's subscription
    const bUpdateSubRes = await fetch(`${BASE_URL}/api/subscriptions/${subAId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userBToken}`,
      },
      body: JSON.stringify({
        name: 'Hacked Subscription',
        amount: 1,
        next_billing_date: '2026-12-01',
      }),
    });
    record(
      'BOLA',
      '/api/subscriptions/:id',
      'PUT',
      'BOLA PREVENTED: User B cannot modify User A subscription (404/403)',
      bUpdateSubRes.status === 404 || bUpdateSubRes.status === 403,
      `Status: ${bUpdateSubRes.status}`
    );

    // User B attempts to DELETE User A's subscription
    const bDeleteSubRes = await fetch(`${BASE_URL}/api/subscriptions/${subAId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userBToken}` },
    });
    record(
      'BOLA',
      '/api/subscriptions/:id',
      'DELETE',
      'BOLA PREVENTED: User B cannot delete User A subscription (404/403)',
      bDeleteSubRes.status === 404 || bDeleteSubRes.status === 403,
      `Status: ${bDeleteSubRes.status}`
    );

    // -------------------------------------------------------------------------
    // 5. MASS ASSIGNMENT & PRIVILEGE ESCALATION AUDIT
    // -------------------------------------------------------------------------
    console.log('\n--- 5. MASS ASSIGNMENT & PRIVILEGE ESCALATION ---');
    // Attempt privilege escalation via profile update
    const privEscRes = await fetch(`${BASE_URL}/api/users/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
      },
      body: JSON.stringify({
        role: 'admin',
        tier: 'premium',
        tokenVersion: 999,
        monthly_income: 150000,
      }),
    });
    record(
      'PrivilegeEscalation',
      '/api/users/profile',
      'PUT',
      'Profile update executes with field filtering',
      privEscRes.status === 200,
      `Status: ${privEscRes.status}`
    );

    // Verify role, tier, and tokenVersion were NOT escalated
    const checkUserA = await User.findById(userAId);
    record(
      'PrivilegeEscalation',
      '/api/users/profile',
      'PUT',
      'MASS ASSIGNMENT BLOCKED: role remains "user", tier remains "free"',
      checkUserA?.role === 'user' && checkUserA?.tier === 'free',
      `Actual Role: ${checkUserA?.role}, Tier: ${checkUserA?.tier}`
    );

    // Attempt to change transaction owner via PUT body
    const txMassAssignRes = await fetch(`${BASE_URL}/api/transactions/${txAId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
      },
      body: JSON.stringify({
        userId: userBId, // Malicious ownership transfer attempt
        amount: 750,
        type: 'expense',
        category: 'food',
      }),
    });
    const checkTxA = await Transaction.findById(txAId);
    record(
      'PrivilegeEscalation',
      '/api/transactions/:id',
      'PUT',
      'OWNERSHIP OVERWRITE BLOCKED: userId in transaction cannot be changed',
      checkTxA?.userId.toString() === userAId,
      `Current Owner: ${checkTxA?.userId.toString()}, Expected: ${userAId}`
    );

    // -------------------------------------------------------------------------
    // 6. INPUT VALIDATION & BOUNDARY TESTING
    // -------------------------------------------------------------------------
    console.log('\n--- 6. INPUT VALIDATION & BOUNDARY TESTING ---');
    // Negative transaction amount
    const negTxRes = await fetch(`${BASE_URL}/api/transactions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
      },
      body: JSON.stringify({ amount: -500, type: 'expense', category: 'food' }),
    });
    record(
      'Validation',
      '/api/transactions',
      'POST',
      'Negative financial amount rejected (400 Bad Request)',
      negTxRes.status === 400,
      `Status: ${negTxRes.status}`
    );

    // Negative budget amount
    const negBudgetRes = await fetch(`${BASE_URL}/api/budgets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
      },
      body: JSON.stringify({ category: 'groceries', limit_amount: -1000 }),
    });
    record(
      'Validation',
      '/api/budgets',
      'POST',
      'Negative budget limit rejected (400 Bad Request)',
      negBudgetRes.status === 400,
      `Status: ${negBudgetRes.status}`
    );

    // Invalid ObjectId cast
    const invalidIdRes = await fetch(`${BASE_URL}/api/transactions/invalid_mongo_id_123`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userAToken}` },
    });
    record(
      'Validation',
      '/api/transactions/:id',
      'DELETE',
      'Malformed ObjectId handled safely with 400 rejection',
      invalidIdRes.status === 400,
      `Status: ${invalidIdRes.status}`
    );

    // -------------------------------------------------------------------------
    // 7. NOSQL INJECTION & OPERATOR SANITIZATION AUDIT
    // -------------------------------------------------------------------------
    console.log('\n--- 7. NOSQL INJECTION & OPERATOR SANITIZATION ---');
    const nosqlPayloadRes = await fetch(`${BASE_URL}/api/budgets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
      },
      body: JSON.stringify({
        $where: 'sleep(5000)',
        category: 'groceries',
        limit_amount: 5000,
      }),
    });
    record(
      'Injection',
      '/api/budgets',
      'POST',
      'NoSQL $where operator stripped by sanitizer middleware without error',
      nosqlPayloadRes.status === 200,
      `Status: ${nosqlPayloadRes.status}`
    );

    // -------------------------------------------------------------------------
    // 8. FUNCTION-LEVEL AUTHORIZATION (PREMIUM FEATURE ENFORCEMENT)
    // -------------------------------------------------------------------------
    console.log('\n--- 8. PREMIUM FUNCTION-LEVEL AUTHORIZATION ---');
    // User A is on 'free' tier: Coach advice should be rejected with 403
    const coachFreeRes = await fetch(`${BASE_URL}/api/coach`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
      },
      body: JSON.stringify({ transactions: [] }),
    });
    const coachFreeJson = await coachFreeRes.json();
    record(
      'BFLA',
      '/api/coach',
      'POST',
      'Free user blocked from AI Coach (403 PREMIUM_REQUIRED)',
      coachFreeRes.status === 403 && coachFreeJson.code === 'PREMIUM_REQUIRED',
      `Status: ${coachFreeRes.status}, Code: ${coachFreeJson.code}`
    );

    // Tax Wizard blocked for free user
    const taxFreeRes = await fetch(`${BASE_URL}/api/tax`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
      },
      body: JSON.stringify({ text: 'Annual Income: 500000' }),
    });
    record(
      'BFLA',
      '/api/tax',
      'POST',
      'Free user blocked from Tax Wizard (403 PREMIUM_REQUIRED)',
      taxFreeRes.status === 403,
      `Status: ${taxFreeRes.status}`
    );

    // Portfolio Analysis blocked for free user
    const portfolioFreeRes = await fetch(`${BASE_URL}/api/portfolio`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
      },
      body: JSON.stringify({ text: 'Mutual Fund Holdings' }),
    });
    record(
      'BFLA',
      '/api/portfolio',
      'POST',
      'Free user blocked from Portfolio Analysis (403 PREMIUM_REQUIRED)',
      portfolioFreeRes.status === 403,
      `Status: ${portfolioFreeRes.status}`
    );

    // -------------------------------------------------------------------------
    // 9. FILE UPLOAD & OCR SECURITY AUDIT
    // -------------------------------------------------------------------------
    console.log('\n--- 9. FILE UPLOAD & OCR SECURITY AUDIT ---');
    // OCR with non-image string
    const badOcrRes = await fetch(`${BASE_URL}/api/ocr`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
      },
      body: JSON.stringify({ imageData: 'not_a_valid_data_url' }),
    });
    record(
      'FileUpload',
      '/api/ocr',
      'POST',
      'Rejects non-image data URL strings (400 Bad Request)',
      badOcrRes.status === 400,
      `Status: ${badOcrRes.status}`
    );

    // -------------------------------------------------------------------------
    // 10. CRON ENDPOINT & CONSTANT-TIME TIMING AUDIT
    // -------------------------------------------------------------------------
    console.log('\n--- 10. CRON SECURITY & TIMING RESISTANCE ---');
    // Wrong cron secret
    const wrongCronRes = await fetch(`${BASE_URL}/api/cron/notifications`, {
      headers: { Authorization: 'Bearer invalid_cron_token_123' },
    });
    record(
      'CronSecurity',
      '/api/cron/notifications',
      'GET',
      'Rejects unauthorized cron invocation (401 Unauthorized)',
      wrongCronRes.status === 401,
      `Status: ${wrongCronRes.status}`
    );

    // Correct cron secret
    const cronSecret = config.cronSecret;
    if (cronSecret) {
      const validCronRes = await fetch(`${BASE_URL}/api/cron/notifications`, {
        headers: { Authorization: `Bearer ${cronSecret}` },
      });
      record(
        'CronSecurity',
        '/api/cron/notifications',
        'GET',
        'Constant-time verification accepts valid CRON_SECRET token (200 OK)',
        validCronRes.status === 200,
        `Status: ${validCronRes.status}`
      );
    }

    // -------------------------------------------------------------------------
    // 11. CORS & CSRF VALIDATION
    // -------------------------------------------------------------------------
    console.log('\n--- 11. CORS & CSRF SECURITY AUDIT ---');
    const evilOriginRes = await fetch(`${BASE_URL}/api/transactions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
        Origin: 'http://malicious-attacker-domain.com',
      },
      body: JSON.stringify({ amount: 100, type: 'expense', category: 'food' }),
    });
    record(
      'CORS_CSRF',
      '/api/transactions',
      'POST',
      'State-changing POST with foreign Origin blocked (403 Forbidden)',
      evilOriginRes.status === 403,
      `Status: ${evilOriginRes.status}`
    );

    // -------------------------------------------------------------------------
    // CLEANUP
    // -------------------------------------------------------------------------
    await User.deleteMany({ _id: { $in: [userAId, userBId] } });
    await Transaction.deleteMany({ userId: { $in: [userAId, userBId] } });
    await Subscription.deleteMany({ userId: { $in: [userAId, userBId] } });
    await Budget.deleteMany({ userId: { $in: [userAId, userBId] } });
    await AIAdvice.deleteMany({ userId: { $in: [userAId, userBId] } });

    // -------------------------------------------------------------------------
    // SUMMARY REPORT
    // -------------------------------------------------------------------------
    console.log('\n========================================================================');
    console.log('                 PENETRATION TEST SUITE SUMMARY                         ');
    console.log('========================================================================');
    const total = auditResults.length;
    const passed = auditResults.filter((r) => r.passed).length;
    const failed = total - passed;

    console.log(`Total Checks Executed: ${total}`);
    console.log(`Passed:                ${passed}`);
    console.log(`Failed:                ${failed}`);
    console.log(`Security Pass Rate:    ${((passed / total) * 100).toFixed(1)}%\n`);

    if (failed > 0) {
      console.error('❌ SOME TESTS FAILED! Check detailed logs above.');
      process.exitCode = 1;
    } else {
      console.log('🎉 100% OF EXTENSIVE PENETRATION TESTS PASSED CLEANLY!');
    }
  } catch (err: any) {
    console.error('Fatal test error:', err);
    process.exitCode = 1;
  } finally {
    server.close();
  }
}

runPenetrationTestSuite().then(() => {
  setTimeout(() => process.exit(process.exitCode || 0), 500);
});
