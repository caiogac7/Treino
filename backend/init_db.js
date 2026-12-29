require('dotenv').config();
const { getSql } = require('../lib/db.cjs');

const sql = getSql(); // Supabase Postgres via pg Pool (DATABASE_URL do pooler)

async function run() {
    try {
        console.log("Iniciando DDL no Supabase Postgres via pg Pool...");
        await sql`CREATE TABLE IF NOT EXISTS users (id text PRIMARY KEY, auth_token text, name text, created_at bigint)`;
        await sql`CREATE TABLE IF NOT EXISTS routines (id text PRIMARY KEY, user_id text REFERENCES users(id) ON DELETE CASCADE, name text, focus text, exercises_json jsonb, created_at bigint)`;
        await sql`CREATE TABLE IF NOT EXISTS workout_logs (id text PRIMARY KEY, user_id text REFERENCES users(id) ON DELETE CASCADE, exercise_id text, weight real, sets integer, reps integer, date text, created_at bigint)`;
        await sql`CREATE TABLE IF NOT EXISTS food_logs (id text PRIMARY KEY, user_id text REFERENCES users(id) ON DELETE CASCADE, date text, summary text, original_text text, calories integer, protein integer, carbs integer, fat integer, created_at bigint)`;
        await sql`CREATE TABLE IF NOT EXISTS diet_plan (id text PRIMARY KEY, user_id text REFERENCES users(id) ON DELETE CASCADE, target_calories integer, target_protein integer, target_carbs integer, target_fat integer, meals_json jsonb, updated_at bigint)`;
        await sql`CREATE TABLE IF NOT EXISTS journeys (id text PRIMARY KEY, user_id text REFERENCES users(id) ON DELETE CASCADE, name text, start_date bigint, created_at bigint)`;
        await sql`CREATE TABLE IF NOT EXISTS journey_notes (id text PRIMARY KEY, user_id text REFERENCES users(id) ON DELETE CASCADE, journey_id text REFERENCES journeys(id) ON DELETE CASCADE, text text, is_system_note boolean DEFAULT false, created_at bigint)`;
        await sql`CREATE TABLE IF NOT EXISTS user_profiles (user_id text REFERENCES users(id) ON DELETE CASCADE, role text, nutritionist_id text REFERENCES users(id), PRIMARY KEY(user_id))`;
        await sql`CREATE TABLE IF NOT EXISTS progress_snapshots (id text PRIMARY KEY, user_id text REFERENCES users(id) ON DELETE CASCADE, photo_url text, weight real, date text, notes text, created_at bigint)`;
        console.log("Sucesso! Tabelas criadas no Supabase Postgres.");
    } catch (e) {
        console.error("Erro fatal na criação DB:", e);
    }
}
run();
