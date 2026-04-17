require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const bcrypt = require('bcrypt');
const sequelize = require('../config/sequelize');
const User = require('../models/User');
const Role = require('../models/Role');
const DocumentList = require('../models/documentList');
const SafeCity = require('../models/fraudPrevention/safeCity');
const SafePincode = require('../models/fraudPrevention/safePincode');
const ClaimSequence = require('../models/ClaimSequence');

// ─── Roles ────────────────────────────────────────────────────────────────────
const ROLES = [
  { ROLE_NAME: 'admin',             DESCRIPTION: 'System administrator with full access' },
  { ROLE_NAME: 'Pre Assessor',      DESCRIPTION: 'Initial claim intake and registration' },
  { ROLE_NAME: 'Assessor',          DESCRIPTION: 'Claim assessment and decision' },
  { ROLE_NAME: 'Senior Assessor',   DESCRIPTION: 'Senior assessment and team oversight' },
  { ROLE_NAME: 'Medical Assessor',  DESCRIPTION: 'Medical claim assessment specialist' },
  { ROLE_NAME: 'Approver',          DESCRIPTION: 'Final approval and verification' },
  { ROLE_NAME: 'Operations',        DESCRIPTION: 'Operations and case management' },
  { ROLE_NAME: 'Branch User',       DESCRIPTION: 'Branch-level claim intimation' },
];

// ─── Document checklist ───────────────────────────────────────────────────────
const DOCUMENTS = [
  // Death
  { DOCUMENT_NAME: 'Original Death Certificate',              DOCUMENT_TYPE: 'Mandatory',   CLAIM_TYPE: 'Death',            MANDATORY: true },
  { DOCUMENT_NAME: 'Claim Form (Part A)',                     DOCUMENT_TYPE: 'Mandatory',   CLAIM_TYPE: 'Death',            MANDATORY: true },
  { DOCUMENT_NAME: 'Claim Form (Part B) — Medical Certificate', DOCUMENT_TYPE: 'Mandatory', CLAIM_TYPE: 'Death',            MANDATORY: true },
  { DOCUMENT_NAME: 'Claimant Identity Proof',                 DOCUMENT_TYPE: 'Mandatory',   CLAIM_TYPE: 'Death',            MANDATORY: true },
  { DOCUMENT_NAME: 'Claimant Address Proof',                  DOCUMENT_TYPE: 'Mandatory',   CLAIM_TYPE: 'Death',            MANDATORY: true },
  { DOCUMENT_NAME: 'Cancelled Cheque / Bank Passbook',        DOCUMENT_TYPE: 'Mandatory',   CLAIM_TYPE: 'Death',            MANDATORY: true },
  { DOCUMENT_NAME: 'Original Policy Bond',                    DOCUMENT_TYPE: 'Mandatory',   CLAIM_TYPE: 'Death',            MANDATORY: true },
  { DOCUMENT_NAME: 'Post Mortem Report',                      DOCUMENT_TYPE: 'Conditional', CLAIM_TYPE: 'Death',            MANDATORY: false },
  { DOCUMENT_NAME: 'FIR / Police Report',                     DOCUMENT_TYPE: 'Conditional', CLAIM_TYPE: 'Death',            MANDATORY: false },
  { DOCUMENT_NAME: 'Hospital Discharge Summary',              DOCUMENT_TYPE: 'Conditional', CLAIM_TYPE: 'Death',            MANDATORY: false },
  { DOCUMENT_NAME: 'Treating Doctor Certificate',             DOCUMENT_TYPE: 'Conditional', CLAIM_TYPE: 'Death',            MANDATORY: false },
  // Disability
  { DOCUMENT_NAME: 'Disability Certificate from CMO',         DOCUMENT_TYPE: 'Mandatory',   CLAIM_TYPE: 'Disability',       MANDATORY: true },
  { DOCUMENT_NAME: 'Claim Form (Part A)',                     DOCUMENT_TYPE: 'Mandatory',   CLAIM_TYPE: 'Disability',       MANDATORY: true },
  { DOCUMENT_NAME: 'Medical Records / Reports',               DOCUMENT_TYPE: 'Mandatory',   CLAIM_TYPE: 'Disability',       MANDATORY: true },
  { DOCUMENT_NAME: 'Claimant Identity Proof',                 DOCUMENT_TYPE: 'Mandatory',   CLAIM_TYPE: 'Disability',       MANDATORY: true },
  { DOCUMENT_NAME: 'Cancelled Cheque',                        DOCUMENT_TYPE: 'Mandatory',   CLAIM_TYPE: 'Disability',       MANDATORY: true },
  { DOCUMENT_NAME: 'FIR / Accident Report',                   DOCUMENT_TYPE: 'Conditional', CLAIM_TYPE: 'Disability',       MANDATORY: false },
  // Critical Illness
  { DOCUMENT_NAME: 'Diagnosis Report',                        DOCUMENT_TYPE: 'Mandatory',   CLAIM_TYPE: 'Critical Illness', MANDATORY: true },
  { DOCUMENT_NAME: 'Specialist Doctor Certificate',           DOCUMENT_TYPE: 'Mandatory',   CLAIM_TYPE: 'Critical Illness', MANDATORY: true },
  { DOCUMENT_NAME: 'Hospital Records',                        DOCUMENT_TYPE: 'Mandatory',   CLAIM_TYPE: 'Critical Illness', MANDATORY: true },
  { DOCUMENT_NAME: 'Claim Form',                              DOCUMENT_TYPE: 'Mandatory',   CLAIM_TYPE: 'Critical Illness', MANDATORY: true },
  { DOCUMENT_NAME: 'Claimant Identity Proof',                 DOCUMENT_TYPE: 'Mandatory',   CLAIM_TYPE: 'Critical Illness', MANDATORY: true },
  { DOCUMENT_NAME: 'Cancelled Cheque',                        DOCUMENT_TYPE: 'Mandatory',   CLAIM_TYPE: 'Critical Illness', MANDATORY: true },
  // Accidental
  { DOCUMENT_NAME: 'FIR / Accident Report',                   DOCUMENT_TYPE: 'Mandatory',   CLAIM_TYPE: 'Accidental',       MANDATORY: true },
  { DOCUMENT_NAME: 'Post Mortem Report',                      DOCUMENT_TYPE: 'Mandatory',   CLAIM_TYPE: 'Accidental',       MANDATORY: true },
  { DOCUMENT_NAME: 'Original Death Certificate',              DOCUMENT_TYPE: 'Mandatory',   CLAIM_TYPE: 'Accidental',       MANDATORY: true },
  { DOCUMENT_NAME: 'Claim Form',                              DOCUMENT_TYPE: 'Mandatory',   CLAIM_TYPE: 'Accidental',       MANDATORY: true },
  { DOCUMENT_NAME: 'Claimant Identity Proof',                 DOCUMENT_TYPE: 'Mandatory',   CLAIM_TYPE: 'Accidental',       MANDATORY: true },
  { DOCUMENT_NAME: 'Cancelled Cheque',                        DOCUMENT_TYPE: 'Mandatory',   CLAIM_TYPE: 'Accidental',       MANDATORY: true },
  { DOCUMENT_NAME: 'Inquest Report',                          DOCUMENT_TYPE: 'Conditional', CLAIM_TYPE: 'Accidental',       MANDATORY: false },
];

// ─── Fraud-flagged cities (sample) ────────────────────────────────────────────
const FRAUD_CITIES = [
  { CITY_NAME: 'Sample Fraud City 1', STATE: 'Maharashtra', FRAUD_FLAG: true },
  { CITY_NAME: 'Sample Fraud City 2', STATE: 'Uttar Pradesh', FRAUD_FLAG: true },
];

// ─── Fraud-flagged pincodes (sample) ─────────────────────────────────────────
const FRAUD_PINCODES = [
  { PINCODE: '000001', CITY: 'Sample City', STATE: 'Sample State', FRAUD_FLAG: true },
];

// ─── Default admin user ───────────────────────────────────────────────────────
const ADMIN_USER = {
  username:   'admin',
  first_Name: 'System',
  last_Name:  'Administrator',
  email:      'admin@lifeclaim.local',
  phoneNumber: '9999999999',
  created_By: 'seed',
  password:   'Admin@123',   // will be hashed by User.beforeSave hook
  roles:      ['admin'],
  active:     true,
};

// ─── Runner ───────────────────────────────────────────────────────────────────
async function seed() {
  await sequelize.authenticate();
  console.log('DB connected');

  // Roles
  let rolesSeeded = 0;
  for (const r of ROLES) {
    const [, created] = await Role.findOrCreate({ where: { ROLE_NAME: r.ROLE_NAME }, defaults: r });
    if (created) rolesSeeded++;
  }
  console.log(`Roles: ${rolesSeeded} inserted, ${ROLES.length - rolesSeeded} already existed`);

  // Documents
  let docsSeeded = 0;
  for (const d of DOCUMENTS) {
    const [, created] = await DocumentList.findOrCreate({
      where: { DOCUMENT_NAME: d.DOCUMENT_NAME, CLAIM_TYPE: d.CLAIM_TYPE },
      defaults: d,
    });
    if (created) docsSeeded++;
  }
  console.log(`Document list: ${docsSeeded} inserted, ${DOCUMENTS.length - docsSeeded} already existed`);

  // Fraud cities
  let citiesSeeded = 0;
  for (const c of FRAUD_CITIES) {
    const [, created] = await SafeCity.findOrCreate({ where: { CITY_NAME: c.CITY_NAME }, defaults: c });
    if (created) citiesSeeded++;
  }
  console.log(`Safe cities: ${citiesSeeded} inserted`);

  // Fraud pincodes
  let pinsSeeded = 0;
  for (const p of FRAUD_PINCODES) {
    const [, created] = await SafePincode.findOrCreate({ where: { PINCODE: p.PINCODE }, defaults: p });
    if (created) pinsSeeded++;
  }
  console.log(`Safe pincodes: ${pinsSeeded} inserted`);

  // Claim sequence initialiser
  const [, seqCreated] = await ClaimSequence.findOrCreate({
    where: { ID: 1 },
    defaults: { ID: 1, SEQ_NO: '0' },
  });
  console.log(`Claim sequence: ${seqCreated ? 'initialised' : 'already exists'}`);

  // Admin user — skip if exists
  const existing = await User.findOne({ where: { username: ADMIN_USER.username } });
  if (!existing) {
    await User.create(ADMIN_USER); // beforeSave hook hashes password
    console.log(`Admin user created (username: admin, password: Admin@123)`);
    console.log('  *** Change the default password immediately after first login ***');
  } else {
    console.log('Admin user already exists — skipped');
  }

  await sequelize.close();
  console.log('\nSeeding complete.');
}

seed().catch((err) => {
  console.error('Seeding failed:', err.message);
  process.exit(1);
});
