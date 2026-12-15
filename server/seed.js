const bcrypt = require('bcryptjs');
const db = require('./db');

const ALL_PERMISSIONS = {
  dashboard: true,
  tokens: true,
  queue_display: true,
  patients: true,
  consultation: true,
  doctors: true,
  referrals: true,
  staff: true,
  payouts: true,
  reports: true,
  settings: true
};

const DOCTOR_PERMISSIONS = {
  dashboard: true,
  tokens: true,
  queue_display: true,
  patients: true,
  consultation: true,
  doctors: false,
  referrals: true,
  staff: false,
  payouts: false,
  reports: true,
  settings: false
};

const RECEPTION_PERMISSIONS = {
  dashboard: true,
  tokens: true,
  queue_display: true,
  patients: true,
  consultation: false,
  doctors: true,
  referrals: true,
  staff: false,
  payouts: false,
  reports: true,
  settings: false
};

function seed() {
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  if (userCount > 0) {
    console.log('Database already seeded. Skipping.');
    return;
  }

  console.log('Seeding GreenCare Clinic & OPD database...');
  const passwordHash = bcrypt.hashSync('123456', 10);

  // 1. Doctor Categories
  const categories = [
    ['General Physician', 'Primary care, fever, infections, chronic disease management'],
    ['Cardiology', 'Heart, hypertension, ECG & cardiac consultations'],
    ['Pediatrics', 'Child & infant healthcare, vaccinations'],
    ['Gynecology', 'Women health, antenatal & obstetrics'],
    ['Dermatology', 'Skin, hair & nail disorders'],
    ['Orthopedics', 'Bone, joint & musculoskeletal care']
  ];
  const insertCat = db.prepare('INSERT INTO doctor_categories (name, description) VALUES (?, ?)');
  categories.forEach(c => insertCat.run(c[0], c[1]));

  // 2. Doctors
  const doctors = [
    ['Dr. Saleem Ahmed', 'SLM', 1, 'MBBS, FCPS (Medicine)', '0300-2114567', 'Room 101', 1500, 1000, 'Mon,Tue,Wed,Thu,Fri,Sat', '09:00 AM - 02:00 PM', 1],
    ['Dr. Waqas Tariq', 'WQS', 2, 'MBBS, FCPS (Cardiology)', '0321-3345678', 'Room 102', 2500, 1800, 'Mon,Wed,Fri,Sat', '04:00 PM - 08:00 PM', 1],
    ['Dr. Ayesha Khan', 'AYS', 3, 'MBBS, DCH, FCPS (Pediatrics)', '0333-4456789', 'Room 103', 1800, 1200, 'Mon,Tue,Thu,Sat', '10:00 AM - 03:00 PM', 1],
    ['Dr. Kamran Siddiqui', 'KMR', 6, 'MBBS, MS (Orthopedics)', '0345-5567890', 'Room 104', 2000, 1400, 'Tue,Thu,Sat', '05:00 PM - 09:00 PM', 1],
    ['Dr. Hina Malik', 'HNA', 4, 'MBBS, FCPS (Gynecology)', '0301-6678901', 'Room 105', 2200, 1500, 'Mon,Tue,Wed,Thu,Fri', '11:00 AM - 04:00 PM', 1]
  ];
  const insertDoc = db.prepare(`
    INSERT INTO doctors (name, code, category_id, qualification, phone, room_no, consultation_fee, per_patient_payout, working_days, timing_slot, is_available)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  doctors.forEach(d => insertDoc.run(...d));

  // 3. Users
  const insertUser = db.prepare('INSERT INTO users (name, email, password_hash, role, doctor_id, permissions_json) VALUES (?, ?, ?, ?, ?, ?)');
  insertUser.run('Super Admin', 'admin@greencare.pk', passwordHash, 'Super Admin', null, JSON.stringify(ALL_PERMISSIONS));
  insertUser.run('Dr. Saleem Ahmed', 'saleem@greencare.pk', passwordHash, 'Doctor', 1, JSON.stringify(DOCTOR_PERMISSIONS));
  insertUser.run('Sara Reception', 'reception@greencare.pk', passwordHash, 'Receptionist', null, JSON.stringify(RECEPTION_PERMISSIONS));

  // 4. Patients (15 realistic patients)
  const patients = [
    ['MR-2026-0001', 'Muhammad Ali', 42, 'Male', '0300-1112233', '42101-1234567-1', 'Gulshan Block 4, Karachi', 'B+', 'Penicillin', '130/85', '98.6', '78', '74', '98'],
    ['MR-2026-0002', 'Fatima Zahra', 29, 'Female', '0321-2223344', '42101-2345678-2', 'Johar Block 12, Karachi', 'O+', '', '115/75', '98.4', '72', '58', '99'],
    ['MR-2026-0003', 'Ahmed Raza', 55, 'Male', '0333-3334455', '42201-3456789-3', 'PECHS Block 2, Karachi', 'A+', 'Sulfa Drugs', '145/92', '99.1', '84', '82', '97'],
    ['MR-2026-0004', 'Zainab Bibi', 34, 'Female', '0345-4445566', '42301-4567890-4', 'Nazimabad No 3, Karachi', 'AB+', '', '120/80', '98.6', '76', '62', '98'],
    ['MR-2026-0005', 'Bilal Hussain', 8, 'Male', '0301-5556677', '', 'Gulshan Block 7, Karachi', 'O+', '', '100/65', '101.2', '96', '26', '98'],
    ['MR-2026-0006', 'Sana Tariq', 26, 'Female', '0312-6667788', '42101-6789012-6', 'Clifton Block 5, Karachi', 'B-', 'Aspirin', '110/70', '98.2', '70', '54', '99'],
    ['MR-2026-0007', 'Usman Ghani', 61, 'Male', '0302-7778899', '42201-7890123-7', 'Bahadurabad, Karachi', 'A-', '', '150/95', '98.6', '80', '79', '96'],
    ['MR-2026-0008', 'Ayesha Siddiqa', 38, 'Female', '0334-8889900', '42101-8901234-8', 'North Nazimabad, Karachi', 'O+', '', '122/78', '98.8', '74', '65', '99'],
    ['MR-2026-0009', 'Hamza Sheikh', 19, 'Male', '0322-9990011', '42101-9012345-9', 'FB Area Block 10, Karachi', 'B+', '', '118/76', '99.8', '88', '68', '98'],
    ['MR-2026-0010', 'Khadija Noor', 47, 'Female', '0300-1010101', '42201-0123456-0', 'Defence Phase 4, Karachi', 'AB-', 'Ibuprofen', '135/88', '98.4', '75', '70', '98'],
    ['MR-2026-0011', 'Tariq Mahmood', 52, 'Male', '0331-2020202', '42101-1122334-1', 'Malir Cantt, Karachi', 'A+', '', '128/82', '98.6', '72', '76', '98'],
    ['MR-2026-0012', 'Maryam Nawaz', 5, 'Female', '0344-3030303', '', 'Gulistan-e-Johar, Karachi', 'O-', '', '95/60', '100.4', '102', '18', '98'],
    ['MR-2026-0013', 'Faisal Qureshi', 44, 'Male', '0315-4040404', '42101-2233445-3', 'Scheme 33, Karachi', 'B+', '', '125/80', '98.6', '77', '81', '98'],
    ['MR-2026-0014', 'Nadia Javed', 31, 'Female', '0303-5050505', '42201-3344556-4', 'Tariq Road, Karachi', 'A+', '', '118/74', '98.5', '73', '60', '99'],
    ['MR-2026-0015', 'Imran Khan', 39, 'Male', '0323-6060606', '42101-4455667-5', 'Garden East, Karachi', 'O+', '', '124/82', '98.7', '79', '75', '98']
  ];
  const insertPat = db.prepare(`
    INSERT INTO patients (mr_no, name, age, gender, phone, cnic, address, blood_group, allergies, bp, temp, pulse, weight, spo2)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  patients.forEach(p => insertPat.run(...p));

  // 5. Today's Tokens (20 tokens across doctors)
  const today = new Date().toISOString().slice(0, 10);
  const insertTok = db.prepare(`
    INSERT INTO tokens (token_date, doctor_id, patient_id, token_number, token_code, fee_amount, payment_status, status, bp, temp, pulse, weight, spo2, checked_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const tokenSeed = [
    [today, 1, 1, 1, 'SLM-01', 1500, 'Paid', 'Checked', '130/85', '98.6', '78', '74', '98', new Date().toISOString()],
    [today, 1, 2, 2, 'SLM-02', 1500, 'Paid', 'Checked', '115/75', '98.4', '72', '58', '99', new Date().toISOString()],
    [today, 1, 3, 3, 'SLM-03', 1500, 'Paid', 'In Consultation', '145/92', '99.1', '84', '82', '97', null],
    [today, 1, 4, 4, 'SLM-04', 1500, 'Paid', 'Waiting', '120/80', '98.6', '76', '62', '98', null],
    [today, 1, 9, 5, 'SLM-05', 1500, 'Paid', 'Waiting', '118/76', '99.8', '88', '68', '98', null],
    [today, 1, 13, 6, 'SLM-06', 1500, 'Paid', 'Waiting', '125/80', '98.6', '77', '81', '98', null],
    [today, 2, 7, 1, 'WQS-01', 2500, 'Paid', 'Checked', '150/95', '98.6', '80', '79', '96', new Date().toISOString()],
    [today, 2, 10, 2, 'WQS-02', 2500, 'Paid', 'Checked', '135/88', '98.4', '75', '70', '98', new Date().toISOString()],
    [today, 2, 11, 3, 'WQS-03', 2500, 'Paid', 'In Consultation', '128/82', '98.6', '72', '76', '98', null],
    [today, 2, 15, 4, 'WQS-04', 2500, 'Paid', 'Waiting', '124/82', '98.7', '79', '75', '98', null],
    [today, 3, 5, 1, 'AYS-01', 1800, 'Paid', 'Checked', '100/65', '101.2', '96', '26', '98', new Date().toISOString()],
    [today, 3, 12, 2, 'AYS-02', 1800, 'Paid', 'Waiting', '95/60', '100.4', '102', '18', '98', null],
    [today, 4, 3, 1, 'KMR-01', 2000, 'Paid', 'Checked', '145/92', '99.1', '84', '82', '97', new Date().toISOString()],
    [today, 4, 11, 2, 'KMR-02', 2000, 'Paid', 'Waiting', '128/82', '98.6', '72', '76', '98', null],
    [today, 5, 6, 1, 'HNA-01', 2200, 'Paid', 'Checked', '110/70', '98.2', '70', '54', '99', new Date().toISOString()],
    [today, 5, 8, 2, 'HNA-02', 2200, 'Paid', 'Checked', '122/78', '98.8', '74', '65', '99', new Date().toISOString()],
    [today, 5, 14, 3, 'HNA-03', 2200, 'Paid', 'Waiting', '118/74', '98.5', '73', '60', '99', null],
    [today, 1, 15, 7, 'SLM-07', 1500, 'Paid', 'Cancelled', '124/82', '98.7', '79', '75', '98', null],
    [today, 2, 1, 5, 'WQS-05', 2500, 'Paid', 'Waiting', '130/85', '98.6', '78', '74', '98', null],
    [today, 3, 4, 3, 'AYS-03', 1800, 'Paid', 'Waiting', '120/80', '98.6', '76', '62', '98', null]
  ];
  tokenSeed.forEach(t => insertTok.run(...t));

  // 6. Sample Prescriptions
  const insertRx = db.prepare(`
    INSERT INTO prescriptions (token_id, patient_id, doctor_id, complaints, diagnosis, medicines_json, lab_tests, advice, follow_up_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertRx.run(
    1, 1, 1,
    'Mild headache and elevated BP for 3 days',
    'Essential Hypertension (Stage 1)',
    JSON.stringify([
      { name: 'Tab. Amlodipine 5mg', dosage: '1 tab', frequency: 'Once Daily (OD)', duration: '30 days', instructions: 'After breakfast' },
      { name: 'Tab. Panadol 500mg', dosage: '1 tab', frequency: 'SOS', duration: '5 days', instructions: 'If headache' }
    ]),
    'Lipid Profile, Serum Creatinine',
    'Low salt diet, daily 30 min walk.',
    today
  );

  // 7. Staff (6 members)
  const staffList = [
    ['Asma Bibi', 'Nurse', '0300-7112233', '42101-5566778-2', 'Morning (08:00 AM - 04:00 PM)', 35000, '2024-03-01'],
    ['Sara Khan', 'Receptionist', '0321-7223344', '42101-6677889-4', 'Morning (08:00 AM - 04:00 PM)', 32000, '2024-05-15'],
    ['Zeeshan Ali', 'Dispenser', '0333-7334455', '42201-7788990-1', 'Evening (02:00 PM - 10:00 PM)', 30000, '2024-01-10'],
    ['Rashid Mehmood', 'Lab Tech', '0345-7445566', '42101-8899001-3', 'Morning (08:00 AM - 04:00 PM)', 40000, '2023-11-20'],
    ['Akram Masih', 'Ward Boy', '0301-7556677', '42301-9900112-5', 'Morning (08:00 AM - 04:00 PM)', 22000, '2023-08-01'],
    ['Farhan Siddiqui', 'Accountant', '0312-7667788', '42101-0011223-7', 'Morning (09:00 AM - 05:00 PM)', 50000, '2024-02-01']
  ];
  const insertStaff = db.prepare(`
    INSERT INTO staff (name, role, phone, cnic, shift, salary, joining_date)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  staffList.forEach(s => insertStaff.run(...s));

  // 8. Referrals (6 records)
  const referrals = [
    [1, 1, 1, 'Lab', 'Chughtai Lab - Gulshan Branch', 'Fasting Lipid Profile & Renal Function Test', 'Routine', 'Pending'],
    [7, 2, 7, 'Imaging', 'Aga Khan Diagnostic Centre', 'Echocardiography & Exercise Tolerance Test (ETT)', 'Urgent', 'Pending'],
    [3, 4, 13, 'Imaging', 'Dow Radiology', 'X-Ray Right Knee AP/Lateral View', 'Routine', 'Completed'],
    [5, 3, 11, 'Lab', 'GreenCare In-House Lab', 'CBC & MPict for high grade fever', 'Urgent', 'Completed'],
    [10, 2, 8, 'Specialist', 'Dr. Arif (Endocrinologist)', 'Uncontrolled Diabetes & Thyroid evaluation', 'Routine', 'Pending'],
    [6, 5, 15, 'Imaging', 'Sindh Ultrasound Clinic', 'Pelvic Ultrasound', 'Routine', 'Completed']
  ];
  const insertRef = db.prepare(`
    INSERT INTO referrals (patient_id, doctor_id, token_id, referral_type, referred_to, reason, urgency, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  referrals.forEach(r => insertRef.run(...r));

  console.log('Seed completed successfully!');
}

if (require.main === module) {
  seed();
}

module.exports = seed;
