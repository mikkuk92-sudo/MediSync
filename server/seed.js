import {db,hashPassword,tx} from './db.js';
if(process.env.DEMO_SEED!=='true'||process.env.NODE_ENV==='production')throw Error('Demo seeding is disabled. Set DEMO_SEED=true locally only.');
await tx(async c=>{for(const [email,name,role] of [['admin@example.test','Demo Administrator','admin'],['doctor@example.test','Demo Doctor','doctor'],['patient@example.test','Demo Patient','patient']]){const r=await c.query('INSERT INTO users(email,name,role,password_hash) VALUES($1,$2,$3,$4) ON CONFLICT(email) DO UPDATE SET name=EXCLUDED.name RETURNING id,role',[email,name,role,hashPassword('DemoOnly!2026')]);if(r.rows[0].role!==role)throw Error('Role mismatch');if(role==='doctor'){await c.query('INSERT INTO doctors VALUES($1,$2,$3,$4,true) ON CONFLICT DO NOTHING',[r.rows[0].id,'General Medicine','Demo profile',50000]);}}// Additional demo doctors
const extraDoctors = [
  {
    email: 'cardiology@medisync.test',
    name: 'Dr. Aarav Sharma',
    specialty: 'Cardiology',
    bio: 'Demo specialist in heart health and cardiovascular care.',
    fee: 80000
  },
  {
    email: 'dermatology@medisync.test',
    name: 'Dr. Priya Sen',
    specialty: 'Dermatology',
    bio: 'Demo specialist in skin, hair and nail care.',
    fee: 60000
  },
  {
    email: 'orthopedics@medisync.test',
    name: 'Dr. Rahul Verma',
    specialty: 'Orthopedics',
    bio: 'Demo specialist in bone, joint and muscle care.',
    fee: 70000
  },
  {
    email: 'pediatrics@medisync.test',
    name: 'Dr. Ananya Das',
    specialty: 'Pediatrics',
    bio: 'Demo specialist in child health and wellness.',
    fee: 55000
  }
];

for (const doctor of extraDoctors) {
  const result = await c.query(
    `INSERT INTO users
      (email, name, role, password_hash)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (email) DO NOTHING
     RETURNING id`,
    [
      doctor.email,
      doctor.name,
      'doctor',
      hashPassword('DemoOnly!2026')
    ]
  );

  if (result.rows.length === 0) {
    continue;
  }

  await c.query(
    `INSERT INTO doctors
     VALUES ($1, $2, $3, $4, true)
     ON CONFLICT DO NOTHING`,
    [
      result.rows[0].id,
      doctor.specialty,
      doctor.bio,
      doctor.fee
    ]
  );

  console.log(`Demo doctor added: ${doctor.name}`);
}await c.query("INSERT INTO services(name,description,fee) VALUES ('General health check','Request a routine health assessment.',80000),('Laboratory consultation','Request a laboratory service appointment.',30000) ON CONFLICT DO NOTHING");});await db.end();console.log('Local demo accounts created. Add availability in the doctor portal.');
