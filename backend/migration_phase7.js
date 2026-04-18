require('dotenv').config();
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'; // Bypass corporate SSL
const { neon } = require('@neondatabase/serverless');
const sql = neon(process.env.DATABASE_URL);

async function run() {
  console.log("Criando tabela user_profiles...");
  await sql`
    CREATE TABLE IF NOT EXISTS user_profiles (
      user_id VARCHAR(255) PRIMARY KEY,
      role VARCHAR(50) DEFAULT 'patient',
      nutritionist_id VARCHAR(255)
    )
  `;

  console.log("Criando tabela progress_snapshots...");
  await sql`
    CREATE TABLE IF NOT EXISTS progress_snapshots (
      id VARCHAR(255) PRIMARY KEY,
      user_id VARCHAR(255) NOT NULL,
      photo_url TEXT NOT NULL,
      weight DECIMAL(5,2),
      date VARCHAR(50),
      notes TEXT,
      created_at BIGINT
    )
  `;
  console.log("Migração Fase 7 concluída!");
}
run();
