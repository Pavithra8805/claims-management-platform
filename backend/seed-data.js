/**
 * Seed script — creates realistic demo claims in MongoDB Atlas
 * Run: node seed-data.js
 */
const axios = require('axios');

const BASE = 'http://localhost:3001';

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const CLAIMS = [
  {
    patient: { email: 'patient@demo.com', password: 'patient123' },
    claim: {
      name: 'Alice Johnson',
      email: 'patient@demo.com',
      claimAmount: 28500,
      description: 'Emergency appendix surgery at City General Hospital on 15-Jul-2026. Includes surgeon fees, anaesthesia, and 3-night ICU stay.',
    },
    decision: { status: 'Approved', approvedAmount: 25000, insurerComments: 'Valid claim. Pre-authorised under policy HS-4421. Deducted ₹3,500 co-pay.' },
  },
  {
    patient: { email: 'patient@demo.com', password: 'patient123' },
    claim: {
      name: 'Alice Johnson',
      email: 'patient@demo.com',
      claimAmount: 8200,
      description: 'MRI scan of lower spine (lumbar region) for chronic back pain. Conducted at Apollo Diagnostics, Chennai.',
    },
    decision: { status: 'Approved', approvedAmount: 7500, insurerComments: 'Approved. MRI covered under diagnostic imaging clause. ₹700 admin fee excluded.' },
  },
  {
    patient: { email: 'patient@demo.com', password: 'patient123' },
    claim: {
      name: 'Alice Johnson',
      email: 'patient@demo.com',
      claimAmount: 4500,
      description: 'Dental procedure: Root canal treatment on upper molar (tooth #14). Includes X-ray and crown fitting at Smile Care Clinic.',
    },
    decision: null, // Pending
  },
  {
    patient: { email: 'patient@demo.com', password: 'patient123' },
    claim: {
      name: 'Alice Johnson',
      email: 'patient@demo.com',
      claimAmount: 12000,
      description: 'Cataract surgery on right eye at Sankara Nethralaya. Intraocular lens replacement with phacoemulsification technique.',
    },
    decision: { status: 'Rejected', approvedAmount: null, insurerComments: 'Claim rejected — cataract surgery has 24-month waiting period under current policy. Policy effective date: 01-Jun-2025.' },
  },
  {
    patient: { email: 'patient@demo.com', password: 'patient123' },
    claim: {
      name: 'Alice Johnson',
      email: 'patient@demo.com',
      claimAmount: 3200,
      description: 'Physiotherapy sessions (10 sessions) for post-surgical knee rehabilitation following ACL repair surgery in June 2026.',
    },
    decision: null, // Pending
  },
  {
    patient: { email: 'john@demo.com', password: 'john123' },
    claim: {
      name: 'John Smith',
      email: 'john@demo.com',
      claimAmount: 55000,
      description: 'Cardiac stent placement procedure (angioplasty) at Fortis Heart Hospital. Includes 5-day post-op hospital stay and cardiac monitoring.',
    },
    decision: { status: 'Approved', approvedAmount: 50000, insurerComments: 'Approved under critical illness cover. ₹5,000 deductible applied as per policy terms.' },
  },
  {
    patient: { email: 'john@demo.com', password: 'john123' },
    claim: {
      name: 'John Smith',
      email: 'john@demo.com',
      claimAmount: 9800,
      description: 'Diabetes management: HbA1c tests, insulin pump supplies (3-month), and endocrinologist consultation fees.',
    },
    decision: null, // Pending
  },
];

async function loginAs(email, password) {
  const res = await axios.post(`${BASE}/auth/login`, { email, password });
  return res.data.access_token;
}

async function createClaim(token, claimData) {
  const FormData = require('form-data');
  const form = new FormData();
  Object.entries(claimData).forEach(([k, v]) => form.append(k, String(v)));
  const res = await axios.post(`${BASE}/claims`, form, {
    headers: { ...form.getHeaders(), Authorization: `Bearer ${token}` },
  });
  return res.data;
}

async function updateClaim(token, id, update) {
  const res = await axios.patch(`${BASE}/claims/${id}`, update, {
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  });
  return res.data;
}

async function seed() {
  console.log('🌱 Starting data seeding...\n');

  // Login as insurer once
  const insurerToken = await loginAs('insurer@demo.com', 'insurer123');
  console.log('✅ Insurer logged in\n');

  const patientTokenCache = {};

  for (const [i, entry] of CLAIMS.entries()) {
    const { patient, claim, decision } = entry;

    // Get or cache patient token
    if (!patientTokenCache[patient.email]) {
      patientTokenCache[patient.email] = await loginAs(patient.email, patient.password);
      console.log(`✅ Patient ${patient.email} logged in`);
    }
    const patientToken = patientTokenCache[patient.email];

    // Create the claim
    const created = await createClaim(patientToken, claim);
    console.log(`📋 Claim ${i + 1}/${CLAIMS.length} created: "${claim.description.slice(0, 50)}..." — ID: ${created._id}`);

    // Apply insurer decision if any
    if (decision) {
      await sleep(300);
      await updateClaim(insurerToken, created._id, decision);
      const icon = decision.status === 'Approved' ? '✅' : '❌';
      console.log(`   ${icon} Decision: ${decision.status} (₹${decision.approvedAmount ?? 'N/A'})`);
    } else {
      console.log('   ⏳ Status: Pending');
    }

    await sleep(200);
  }

  console.log('\n🎉 Seeding complete! Open http://localhost:5175 to see the data.');
}

seed().catch(err => {
  console.error('❌ Seeding failed:', err.response?.data || err.message);
  process.exit(1);
});
