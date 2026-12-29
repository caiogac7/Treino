require('dotenv').config();

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const JWT_SECRET = process.env.JWT_SECRET;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const RAPID_API_KEY = process.env.RAPID_API_KEY;
if (!GEMINI_API_KEY) console.warn("WARNING: GEMINI_API_KEY não configurada!");

const express = require('express');
const cors = require('cors');
const { getSql } = require('../lib/db.cjs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { put } = require('@vercel/blob');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

const sql = getSql(); // Supabase Postgres via pg Pool (DATABASE_URL do pooler)
const PORT = process.env.PORT || 3001;

// --- SMTP EMAILS ---
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER || 'caiogarcia2020@gmail.com',
      pass: process.env.EMAIL_PASS // Obrigatório (Senha de App do Google)
    }
});

const sendVerificationEmail = async (toEmail, token) => {
    const verifyLink = `https://treino-eta-ten.vercel.app/?token=${token}`;
    
    const mailOptions = {
        from: '"Treino & Dieta" <caiogarcia2020@gmail.com>',
        to: toEmail,
        subject: 'Verifique seu E-mail - LGPD Treino & Dieta',
        html: `
        <div style="font-family: sans-serif; max-width: 500px; margin: auto; padding: 20px; border-radius: 10px; border: 1px solid #e2e8f0; text-align: center; background: #0f172a;">
            <h2 style="color: #10b981;">Bem-vindo ao Treino & Dieta!</h2>
            <p style="color: #cbd5e1; font-size: 16px;">Para ativar sua conta e concordar com os nossos termos da LGPD, confirme seu e-mail clicando no botão abaixo:</p>
            <a href="${verifyLink}" style="display: inline-block; margin-top: 20px; padding: 12px 24px; background-color: #10b981; color: #022c22; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">Verificar Conta</a>
            <p style="color: #64748b; font-size: 12px; margin-top: 30px;">Se você não se cadastrou, apenas ignore este e-mail.</p>
        </div>`
    };

    try {
        if (!process.env.EMAIL_PASS) {
            console.log(`[SMTP SIMULADO] Senha do Gmail ausente no Vercel (EMAIL_PASS). Link gerado: ${verifyLink}`);
            return; 
        }
        await transporter.sendMail(mailOptions);
        console.log(`[SMTP] E-mail de verificação enviado para ${toEmail}`);
    } catch (error) {
        console.error(`[SMTP ERROR] Falha ao enviar email para ${toEmail}:`, error);
    }
};

const sendPasswordResetEmail = async (toEmail, token) => {
    const resetLink = `https://treino-eta-ten.vercel.app/?reset_token=${token}`;
    
    const mailOptions = {
        from: '"Treino & Dieta" <caiogarcia2020@gmail.com>',
        to: toEmail,
        subject: 'Recuperação de Senha - Treino & Dieta',
        html: `
        <div style="font-family: sans-serif; max-width: 500px; margin: auto; padding: 20px; border-radius: 10px; border: 1px solid #e2e8f0; text-align: center; background: #0f172a;">
            <h2 style="color: #6366f1;">Recuperação de Senha</h2>
            <p style="color: #cbd5e1; font-size: 16px;">Você solicitou a redefinição de senha para a sua conta.</p>
            <a href="${resetLink}" style="display: inline-block; margin-top: 20px; padding: 12px 24px; background-color: #6366f1; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">Redefinir Senha</a>
            <p style="color: #64748b; font-size: 12px; margin-top: 30px;">Se você não solicitou isso, ignore este e-mail. O link expira em 1 hora.</p>
        </div>`
    };

    try {
        if (!process.env.EMAIL_PASS) {
            console.log(`[SMTP SIMULADO] Senha do Gmail ausente. Link gerado: ${resetLink}`);
            return; 
        }
        await transporter.sendMail(mailOptions);
        console.log(`[SMTP] E-mail de recuperação enviado para ${toEmail}`);
    } catch (error) {
        console.error(`[SMTP ERROR] Falha ao enviar email de recuperação para ${toEmail}:`, error);
    }
};

let dbInitialized = false;
let dbInitPromise = null;
async function ensureDb() {
    if (dbInitialized) return;
    if (dbInitPromise) return dbInitPromise;
    dbInitPromise = doEnsureDb();
    try { await dbInitPromise; } finally { dbInitPromise = null; }
}

async function doEnsureDb() {
    const runDDL = async (query) => { try { await query; } catch(e) { console.error("DDL Step skipped/failed:", e.message); } };

    // Schema completo e idempotente: funciona num projeto Supabase novo,
    // comecando do zero, e tambem em banco ja existente (IF NOT EXISTS).
    // Nada e apagado aqui. RLS fica em db/supabase-rls.sql, rodado uma vez
    // no Supabase; o backend conecta direto, sem anon key.
    await runDDL(sql`CREATE TABLE IF NOT EXISTS users (id text PRIMARY KEY, auth_token text, name text, created_at bigint, phone text, profile_picture_url text, is_verified boolean DEFAULT false, verification_token text, has_accepted_terms boolean DEFAULT false, reset_token text, reset_token_expires bigint)`);
    await runDDL(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS phone text`);
    await runDDL(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_picture_url text`);
    await runDDL(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_verified boolean DEFAULT false`);
    await runDDL(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS verification_token text`);
    await runDDL(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS has_accepted_terms boolean DEFAULT false`);
    await runDDL(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token text`);
    await runDDL(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token_expires bigint`);

    await runDDL(sql`CREATE TABLE IF NOT EXISTS routines (id text PRIMARY KEY, user_id text REFERENCES users(id) ON DELETE CASCADE, name text, focus text, exercises_json jsonb, created_at bigint)`);
    await runDDL(sql`CREATE TABLE IF NOT EXISTS workout_logs (id text PRIMARY KEY, user_id text REFERENCES users(id) ON DELETE CASCADE, exercise_id text, weight real, sets integer, reps integer, date text, created_at bigint)`);
    await runDDL(sql`CREATE TABLE IF NOT EXISTS food_logs (id text PRIMARY KEY, user_id text REFERENCES users(id) ON DELETE CASCADE, date text, summary text, original_text text, calories integer, protein integer, carbs integer, fat integer, created_at bigint)`);
    await runDDL(sql`CREATE TABLE IF NOT EXISTS journeys (id text PRIMARY KEY, user_id text REFERENCES users(id) ON DELETE CASCADE, name text, start_date bigint, created_at bigint)`);
    await runDDL(sql`CREATE TABLE IF NOT EXISTS journey_notes (id text PRIMARY KEY, user_id text REFERENCES users(id) ON DELETE CASCADE, journey_id text REFERENCES journeys(id) ON DELETE CASCADE, text text, is_system_note boolean DEFAULT false, created_at bigint)`);

    await runDDL(sql`CREATE TABLE IF NOT EXISTS user_profiles (user_id text REFERENCES users(id) ON DELETE CASCADE, role text, nutritionist_id text REFERENCES users(id), PRIMARY KEY(user_id), diet_pdf_url text, diet_json jsonb)`);
    await runDDL(sql`ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS diet_pdf_url text`);
    await runDDL(sql`ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS diet_json jsonb`);

    await runDDL(sql`CREATE TABLE IF NOT EXISTS diet_plan (id text, user_id text REFERENCES users(id) ON DELETE CASCADE UNIQUE, target_calories integer, target_protein integer, target_carbs integer, target_fat integer, meals_json text, updated_at bigint, PRIMARY KEY(id, user_id))`);
    await runDDL(sql`ALTER TABLE diet_plan ADD COLUMN IF NOT EXISTS target_carbs integer`);
    await runDDL(sql`ALTER TABLE diet_plan ADD COLUMN IF NOT EXISTS target_fat integer`);
    await runDDL(sql`ALTER TABLE diet_plan ADD COLUMN IF NOT EXISTS meals_json text`);
    await runDDL(sql`ALTER TABLE diet_plan ADD COLUMN IF NOT EXISTS updated_at bigint`);

    await runDDL(sql`CREATE TABLE IF NOT EXISTS daily_stats (id text, user_id text REFERENCES users(id) ON DELETE CASCADE UNIQUE, streak integer, last_workout_date text, PRIMARY KEY(id, user_id))`);
    await runDDL(sql`CREATE TABLE IF NOT EXISTS progress_snapshots (id text PRIMARY KEY, user_id text REFERENCES users(id) ON DELETE CASCADE, photo_url text, weight real, date text, notes text, created_at bigint, photos_json text)`);
    await runDDL(sql`ALTER TABLE progress_snapshots ADD COLUMN IF NOT EXISTS photos_json text`);
    await runDDL(sql`ALTER TABLE progress_snapshots ALTER COLUMN photo_url DROP NOT NULL`);

    // Tabela de Feedbacks
    await runDDL(sql`CREATE TABLE IF NOT EXISTS feedbacks (id text PRIMARY KEY, user_id text REFERENCES users(id) ON DELETE CASCADE, type text, message text, status text DEFAULT 'pending', created_at bigint)`);

    dbInitialized = true;
    console.log("DATABASE: Check de tabelas concluído.");
}

// Garante o schema na primeira requisicao da instancia (banco novo do zero
// incluso), antes de qualquer rota usar as tabelas.
app.use(async (req, res, next) => {
    try { await ensureDb(); next(); }
    catch (e) { console.error("DATABASE init failed:", e.message); res.status(500).json({ error: "Banco de dados indisponivel" }); }
});

// ==========================================
// 0. AUTHENTICATION & MIDDLEWARE
// ==========================================
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    let token = authHeader && authHeader.split(' ')[1];

    // Permite token via query param para carregamento de imagens no <img>
    if (!token && req.query.token) token = req.query.token;

    if (!token) return res.status(401).json({ error: "Acesso negado: Token não fornecido" });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: "Sua sessão expirou. Faça login novamente." });
        req.user = user;
        next();
    });
};

app.post('/api/register', async (req, res) => {
    try {
        const { password, name, role } = req.body;
        const username = (req.body.username || '').toLowerCase().trim();
        const exists = await sql`SELECT id FROM users WHERE id = ${username}`;
        if (exists.length > 0) return res.status(400).json({ error: "Este email/usuário já existe" });

        const hashedPassword = await bcrypt.hash(password, 10);
        const verificationToken = crypto.randomBytes(32).toString('hex');
        await sql`INSERT INTO users (id, auth_token, name, created_at, is_verified, verification_token, has_accepted_terms) VALUES (${username}, ${hashedPassword}, ${name || username}, ${Date.now()}, false, ${verificationToken}, true)`;
        
        // Disparo Real de E-mail via Nodemailer
        await sendVerificationEmail(username, verificationToken);
        
        const userRole = role === 'nutritionist' ? 'nutritionist' : 'patient';
        await sql`INSERT INTO user_profiles (user_id, role) VALUES (${username}, ${userRole})`;
        
        const token = jwt.sign({ id: username, name: name || username, role: userRole }, JWT_SECRET, { expiresIn: '30d' });
        res.json({ token, user: { id: username, name: name || username, role: userRole, has_accepted_terms: true } });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/login', async (req, res) => {
    try {
        const { password } = req.body;
        const username = (req.body.username || '').toLowerCase().trim();
        
        if (!username || !password) return res.status(400).json({ error: "Email e senha são obrigatórios" });

        const users = await sql`SELECT * FROM users WHERE LOWER(id) = ${username}`;
        if (users.length === 0) return res.status(400).json({ error: "Usuário não encontrado" });
        
        const user = users[0];
        const validPassword = await bcrypt.compare(password, user.auth_token);
        if (!validPassword) return res.status(400).json({ error: "Senha incorreta" });

        const profiles = await sql`SELECT role FROM user_profiles WHERE LOWER(user_id) = ${username}`;
        const role = profiles.length > 0 ? profiles[0].role : 'patient';

        const token = jwt.sign({ id: user.id, name: user.name, role }, JWT_SECRET, { expiresIn: '30d' });
        res.json({ token, user: { id: user.id, name: user.name, role, has_accepted_terms: user.has_accepted_terms } });
    } catch (e) { 
        console.error('SERVER LOGIN ERROR:', e);
        res.status(500).json({ error: "Erro interno no servidor de login: " + e.message }); 
    }
});

app.post('/api/forgot-password', async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ error: "E-mail não fornecido." });
        
        const targetEmail = email.toLowerCase().trim();
        const users = await sql`SELECT id FROM users WHERE LOWER(id) = ${targetEmail}`;
        
        if (users.length > 0) {
            const resetToken = crypto.randomBytes(32).toString('hex');
            const expires = Date.now() + 3600000; // 1 hora
            await sql`UPDATE users SET reset_token = ${resetToken}, reset_token_expires = ${expires} WHERE LOWER(id) = ${targetEmail}`;
            await sendPasswordResetEmail(users[0].id, resetToken);
        }
        
        res.json({ success: true, message: "Se o e-mail existir, instruções foram enviadas." });
    } catch (e) { 
        console.error('[ForgotPassword] Erro 500:', e);
        res.status(500).json({ error: e.message }); 
    }
});

app.post('/api/reset-password', async (req, res) => {
    try {
        const { token, newPassword } = req.body;
        if (!token || !newPassword) return res.status(400).json({ error: "Token e nova senha são obrigatórios." });
        
        const now = Date.now();
        const users = await sql`SELECT id, reset_token_expires FROM users WHERE reset_token = ${token}`;
        
        if (users.length === 0) return res.status(400).json({ error: "Token inválido ou não encontrado." });
        if (users[0].reset_token_expires < now) return res.status(400).json({ error: "O link de redefinição expirou." });
        
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await sql`UPDATE users SET auth_token = ${hashedPassword}, reset_token = NULL, reset_token_expires = NULL WHERE id = ${users[0].id}`;
        
        console.log(`[ResetPassword] Senha do usuário ${users[0].id} alterada com sucesso.`);
        res.json({ success: true, message: "Senha atualizada com sucesso." });
    } catch (e) {
        console.error('[ResetPassword] Erro 500:', e);
        res.status(500).json({ error: e.message }); 
    }
});

app.post('/api/verify-email', async (req, res) => {
    try {
        const { token } = req.body;
        if (!token) {
            console.error('[VerifyEmail] Backend rejeitou: Nenhum token recebido no body.');
            return res.status(400).json({ error: "Token não fornecido." });
        }
        
        const users = await sql`SELECT id, is_verified FROM users WHERE verification_token = ${token}`;
        if (users.length === 0) {
            console.error('[VerifyEmail] Falha 400: Token inválido ou já consumido no banco:', token);
            return res.status(400).json({ error: "Token inválido, expirado ou já foi utilizado." });
        }
        
        if (users[0].is_verified) {
            console.warn(`[VerifyEmail] Atenção: O usuário ${users[0].id} já estava verificado. Consumindo token.`);
        }
        
        await sql`UPDATE users SET is_verified = true, verification_token = NULL WHERE id = ${users[0].id}`;
        console.log(`[VerifyEmail] E-mail do usuário ${users[0].id} verificado com sucesso.`);
        res.json({ success: true, message: "E-mail verificado com sucesso." });
    } catch (e) {
        console.error('[VerifyEmail] Erro interno 500:', e);
        res.status(500).json({ error: e.message }); 
    }
});

app.post('/api/resend-verification', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        const verificationToken = crypto.randomBytes(32).toString('hex');
        
        await sql`UPDATE users SET verification_token = ${verificationToken} WHERE id = ${userId}`;
        
        // Disparo Real de E-mail
        await sendVerificationEmail(userId, verificationToken);
        
        res.json({ success: true, message: "E-mail de verificação reenviado com sucesso." });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/accept-terms', authenticateToken, async (req, res) => {
    try {
        await sql`UPDATE users SET has_accepted_terms = true WHERE id = ${req.user.id}`;
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

const USER_ID = (req) => {
    // Se nutricionista logado escolheu alguem de paciente ativo, mascara o banco via header.
    if (req.user.role === 'nutritionist' && req.headers['x-patient-id']) {
        return req.headers['x-patient-id'];
    }
    return req.user.id;
};

// ==========================================
// Nutri Routes
// ==========================================
app.post('/api/patients', authenticateToken, async (req, res) => {
    if (req.user.role !== 'nutritionist') return res.status(403).json({error: 'Area VIP'});
    try {
        const { patient_email } = req.body;
        await sql`UPDATE user_profiles SET nutritionist_id = ${req.user.id} WHERE user_id = ${patient_email}`;
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/patients', authenticateToken, async (req, res) => {
    if (req.user.role !== 'nutritionist') return res.status(403).json({error: 'Area VIP'});
    try {
        const rows = await sql`
            SELECT u.id, u.name 
            FROM users u
            JOIN user_profiles p ON p.user_id = u.id
            WHERE p.nutritionist_id = ${req.user.id}
        `;
        res.json(rows);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// ==========================================
// 1. ROUTINES (Treinos Salvos)
// ==========================================
app.get('/api/routines', authenticateToken, async (req, res) => {
    try {
        const rows = await sql`SELECT * FROM routines WHERE user_id = ${USER_ID(req)} ORDER BY created_at ASC`;
        res.json(rows);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/routines', authenticateToken, async (req, res) => {
    try {
        const { id, name, focus, exercises_json, created_at } = req.body;
        const result = await sql`
            INSERT INTO routines (id, user_id, name, focus, exercises_json, created_at) 
            VALUES (${id}, ${USER_ID(req)}, ${name}, ${focus}, ${JSON.stringify(exercises_json)}, ${created_at}) 
            RETURNING *`;
        res.json(result[0]);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/routines/:id', authenticateToken, async (req, res) => {
    try {
        await sql`DELETE FROM routines WHERE id = ${req.params.id} AND user_id = ${USER_ID(req)}`;
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});


// ==========================================
// 2. WORKOUT LOGS (Séries Guardadas)
// ==========================================
app.get('/api/workout_logs', authenticateToken, async (req, res) => {
    try {
        const rows = await sql`SELECT * FROM workout_logs WHERE user_id = ${USER_ID(req)} ORDER BY created_at DESC`;
        res.json(rows);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/workout_logs', authenticateToken, async (req, res) => {
    try {
        const { id, exercise_id, weight, sets, reps, date, created_at } = req.body;
        const result = await sql`
            INSERT INTO workout_logs (id, user_id, exercise_id, weight, sets, reps, date, created_at) 
            VALUES (${id}, ${USER_ID(req)}, ${exercise_id}, ${weight}, ${sets}, ${reps}, ${date}, ${created_at}) 
            RETURNING *`;
        res.json(result[0]);
    } catch (e) { res.status(500).json({ error: e.message }); }
});


// ==========================================
// 3. FOOD LOGS (Registro Reais das Refeições)
// ==========================================
app.get('/api/food_logs', authenticateToken, async (req, res) => {
    try {
        const rows = await sql`SELECT * FROM food_logs WHERE user_id = ${USER_ID(req)} ORDER BY created_at DESC`;
        res.json(rows);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/food_logs', authenticateToken, async (req, res) => {
    try {
        const { id, date, summary, original_text, calories, protein, carbs, fat, created_at } = req.body;
        const result = await sql`
            INSERT INTO food_logs (id, user_id, date, summary, original_text, calories, protein, carbs, fat, created_at) 
            VALUES (${id}, ${USER_ID(req)}, ${date}, ${summary}, ${original_text || null}, ${calories}, ${protein}, ${carbs}, ${fat}, ${created_at}) 
            RETURNING *`;
        res.json(result[0]);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/food_logs/:id', authenticateToken, async (req, res) => {
    try {
        const { summary, calories, protein, carbs, fat } = req.body;
        await sql`
            UPDATE food_logs 
            SET summary = ${summary}, 
                calories = ${calories}, 
                protein = ${protein}, 
                carbs = ${carbs}, 
                fat = ${fat} 
            WHERE id = ${req.params.id} AND user_id = ${USER_ID(req)}`;
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/food_logs/:id', authenticateToken, async (req, res) => {
    try {
        await sql`DELETE FROM food_logs WHERE id = ${req.params.id} AND user_id = ${USER_ID(req)}`;
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});


// ==========================================
// 4. DIET PLAN (Plano Mestre Singleton)
// ==========================================
app.get('/api/diet_plan', authenticateToken, async (req, res) => {
    try {
        await ensureDb();
        const userId = USER_ID(req);
        console.log(`[DIET] Buscando plano para: ${userId}`);
        const rows = await sql`SELECT * FROM diet_plan WHERE user_id = ${userId} LIMIT 1`;
        console.log(`[DIET] Encontrado: ${rows.length > 0 ? 'SIM' : 'NÃO'}`);
        res.json(rows[0] || null);
    } catch (e) { 
        console.error(`[DIET GET ERROR]:`, e);
        res.status(500).json({ error: e.message }); 
    }
});

app.post('/api/diet_plan', authenticateToken, async (req, res) => {
    try {
        const userId = USER_ID(req);
        const { target_calories, target_protein, target_carbs, target_fat, meals_json, updated_at } = req.body;
        console.log(`[DIET] Salvando plano para: ${userId}, calorias: ${target_calories}`);
        
        await sql`
            INSERT INTO diet_plan (id, user_id, target_calories, target_protein, target_carbs, target_fat, meals_json, updated_at) 
            VALUES ('current', ${userId}, ${target_calories}, ${target_protein}, ${target_carbs}, ${target_fat}, ${JSON.stringify(meals_json)}, ${updated_at})
            ON CONFLICT (user_id) DO UPDATE SET 
                target_calories = EXCLUDED.target_calories,
                target_protein = EXCLUDED.target_protein,
                target_carbs = EXCLUDED.target_carbs,
                target_fat = EXCLUDED.target_fat,
                meals_json = EXCLUDED.meals_json,
                updated_at = EXCLUDED.updated_at`;
        res.json({ success: true });
    } catch (e) { 
        console.error(`[DIET POST ERROR]:`, e);
        res.status(500).json({ error: e.message }); 
    }
});


// ==========================================
// 5. JOURNEYS & GOALS (Múltiplas Metas)
// ==========================================
app.get('/api/journeys', authenticateToken, async (req, res) => {
    try {
        const rows = await sql`SELECT * FROM journeys WHERE user_id = ${USER_ID(req)} ORDER BY created_at DESC`;
        res.json(rows);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/journeys', authenticateToken, async (req, res) => {
    try {
        const { id, name, start_date, created_at } = req.body;
        const result = await sql`
            INSERT INTO journeys (id, user_id, name, start_date, created_at) 
            VALUES (${id}, ${USER_ID(req)}, ${name}, ${start_date}, ${created_at}) 
            RETURNING *`;
        res.json(result[0]);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/journeys/:id', authenticateToken, async (req, res) => {
    try {
        const { start_date } = req.body;
        await sql`UPDATE journeys SET start_date = ${start_date} WHERE id = ${req.params.id} AND user_id = ${USER_ID(req)}`;
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/journeys/:id', authenticateToken, async (req, res) => {
    try {
        await sql`DELETE FROM journeys WHERE id = ${req.params.id} AND user_id = ${USER_ID(req)}`;
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});


// ==========================================
// 6. JOURNEY NOTES (Diário das Metas)
// ==========================================
app.get('/api/journey_notes', authenticateToken, async (req, res) => {
    try {
        const rows = await sql`SELECT * FROM journey_notes WHERE user_id = ${USER_ID(req)} ORDER BY created_at DESC`;
        res.json(rows);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/journey_notes', authenticateToken, async (req, res) => {
    try {
        const { id, journey_id, text, is_system_note, created_at } = req.body;
        const result = await sql`
            INSERT INTO journey_notes (id, user_id, journey_id, text, is_system_note, created_at) 
            VALUES (${id}, ${USER_ID(req)}, ${journey_id}, ${text}, ${Boolean(is_system_note)}, ${created_at}) 
            RETURNING *`;
        res.json(result[0]);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/journey_notes/:id', authenticateToken, async (req, res) => {
    try {
        await sql`DELETE FROM journey_notes WHERE id = ${req.params.id} AND user_id = ${USER_ID(req)}`;
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});


// ==========================================
// 7. DAILY STATS (Streak Record / Água - se tiver)
// ==========================================
app.get('/api/daily_stats', authenticateToken, async (req, res) => {
    try {
        const rows = await sql`SELECT * FROM daily_stats WHERE user_id = ${USER_ID(req)} LIMIT 1`;
        if (rows.length === 0) res.json({ streak: 0, last_workout_date: '' });
        else res.json(rows[0]);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/daily_stats', authenticateToken, async (req, res) => {
    try {
        const { streak, last_workout_date } = req.body;
        await sql`
            INSERT INTO daily_stats (id, user_id, streak, last_workout_date) 
            VALUES ('daily', ${USER_ID(req)}, ${streak}, ${last_workout_date})
            ON CONFLICT (user_id) DO UPDATE SET 
                streak = EXCLUDED.streak,
                last_workout_date = EXCLUDED.last_workout_date`;
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// ==========================================
// 8. OPENAI VISION INTEGRATION
// ==========================================

async function callOpenAIVision(systemPrompt, imagesBase64, textPrompt = "") {
    const messages = [
        { role: "system", content: systemPrompt },
        { role: "user", content: [] }
    ];
    if (textPrompt) messages[1].content.push({ type: "text", text: textPrompt });
    for (const b64 of imagesBase64) {
        messages[1].content.push({ type: "image_url", image_url: { url: `data:image/jpeg;base64,${b64}` } });
    }
    const fetchMod = (await import('node-fetch')).default; // in case of native fetch missing
    const doFetch = typeof fetch !== 'undefined' ? fetch : fetchMod;

    const res = await doFetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${OPENAI_API_KEY}` },
        body: JSON.stringify({ model: "gpt-4o", messages, response_format: { type: "json_object" } })
    });
    const data = await res.json();
    if (data.error) throw new Error(data.error.message);
    return JSON.parse(data.choices[0].message.content);
}

app.post('/api/analyze_meal', authenticateToken, async (req, res) => {
    try {
        const { mealText, imageBase64 } = req.body;
        const promptText = mealText ? `Refeição descrita: "${mealText}".` : "Analise a imagem anexa e estime os macros e calorias desta refeição.";
        const systemPrompt = `Você é um nutricionista calculando macros. Nunca retorne 0 para calorias se houver nutriente. Retorne APENAS JSON VÁLIDO: { "calories": 450, "protein": 30, "carbs": 40, "fat": 15, "summary": "Resumo curto" }`;
        const result = await callOpenAIVision(systemPrompt, imageBase64 ? [imageBase64] : [], promptText);
        res.json(result);
    } catch (e) { console.error('Analyze Meal Error:', e); res.status(500).json({ error: e.message }); }
});

app.post('/api/analyze_routine', authenticateToken, async (req, res) => {
    try {
        const { imagesBase64, textPrompt } = req.body;
        const systemPrompt = `Você é um personal trainer especialista em extração de treinos. 
        Analise o texto e/ou imagens enviados e extraia o plano de treino completo. 
        Retorne ESTRITAMENTE um objeto JSON válido sem markdown:
        { 
          "name": "Nome do Treino", 
          "focus": "Foco do Treino (ex: Inferiores)", 
          "exercises": [
            { "name": "Supino Reto", "sets": "3", "reps": "10-12" }
          ] 
        }`;
        const userPrompt = textPrompt ? `TEXTO DO TREINO: "${textPrompt}". Analise também as imagens se enviadas para complementar.` : "Identifique a ficha e exercícios nestas imagens.";
        const result = await callOpenAIVision(systemPrompt, imagesBase64 || [], userPrompt);
        res.json(result);
    } catch (e) { console.error('Analyze Routine Error:', e); res.status(500).json({ error: e.message }); }
});

// Redundante: Unificado no /api/upload_diet para evitar multi-uploads

// ==========================================
// 9. PROGRESS SNAPSHOTS (Vercel Blob)
// ==========================================
app.get('/api/progress_snapshots', authenticateToken, async (req, res) => {
    try {
        const rows = await sql`SELECT * FROM progress_snapshots WHERE user_id = ${USER_ID(req)} ORDER BY created_at DESC`;
        res.json(rows);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/progress_snapshots', authenticateToken, async (req, res) => {
    try {
        await ensureDb();
        const userId = USER_ID(req);
        const { id, weight, date, notes, imagesBase64, created_at } = req.body;
        
        console.log(`[PROGRESS] Recebido upload para ${userId}, imagens: ${imagesBase64?.length}`);
        const urls = [];
        if (imagesBase64 && Array.isArray(imagesBase64)) {
            for (let i = 0; i < imagesBase64.length; i++) {
                const b64 = imagesBase64[i];
                const buffer = Buffer.from(b64, 'base64');
            const blob = await put(`progress-${userId}-${Date.now()}-${i}.jpg`, buffer, { 
                access: 'private', 
                addRandomSuffix: true,
                token: process.env.BLOB_READ_WRITE_TOKEN 
            });
                urls.push(blob.url);
            }
        }
        
        const firstPhoto = urls[0] || '';
        await sql`
            INSERT INTO progress_snapshots (id, user_id, weight, date, notes, created_at, photos_json, photo_url) 
            VALUES (${id}, ${userId}, ${weight}, ${date}, ${notes}, ${created_at}, ${JSON.stringify(urls)}, ${firstPhoto})`;
            
        console.log(`[PROGRESS] Salvo com sucesso. URLs: ${urls.length}`);
        res.json({ success: true, photos: urls });
    } catch (e) { 
        console.error("[PROGRESS ERROR]:", e);
        res.status(500).json({ error: e.message }); 
    }
});

app.delete('/api/progress_snapshots/:id', authenticateToken, async (req, res) => {
    try {
        await sql`DELETE FROM progress_snapshots WHERE id = ${req.params.id} AND user_id = ${USER_ID(req)}`;
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/view_blob', authenticateToken, async (req, res) => {
    try {
        const { url } = req.query;
        if (!url) return res.status(400).send("URL missing");
        
        const fetchMod = (await import('node-fetch')).default;
        const doFetch = typeof fetch !== 'undefined' ? fetch : fetchMod;

        const blobRes = await doFetch(url, { 
            headers: { Authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}` } 
        });
        
        if (!blobRes.ok) throw new Error(`Falha ao buscar blob: ${blobRes.status}`);
        
        res.setHeader('Content-Type', blobRes.headers.get('content-type') || 'application/octet-stream');
        const buffer = await blobRes.arrayBuffer();
        res.send(Buffer.from(buffer));
    } catch (e) { 
        console.error('[PROXY ERROR]:', e);
        res.status(500).send(e.message); 
    }
});

app.post('/api/upload_diet', authenticateToken, async (req, res) => {
    console.log(`[DIET] Início do upload para o usuário: ${USER_ID(req)}`);
    try {
        const { fileBase64, imageBase64, pdfBase64, isPDF, fileName } = req.body;
        const base64 = fileBase64 || imageBase64 || pdfBase64;
        
        if (!base64) return res.status(400).json({ error: "Arquivo não fornecido (Base64 vazio)" });
        
        // Diagnóstico de Credenciais
        if (!process.env.BLOB_READ_WRITE_TOKEN) {
            console.error("[DIET ERROR]: BLOB_READ_WRITE_TOKEN não configurado!");
            return res.status(500).json({ error: "Configuração do servidor incompleta: Token do Blob ausente." });
        }
        if (!GEMINI_API_KEY) {
            console.error("[DIET ERROR]: GEMINI_API_KEY não configurado!");
            return res.status(500).json({ error: "Configuração do servidor incompleta: Chave Gemini ausente." });
        }

        const buffer = Buffer.from(base64, 'base64');
        const extension = isPDF ? 'pdf' : 'jpg';
        const filename = fileName || `diet-${USER_ID(req)}-${Date.now()}.${extension}`;
        
        console.log(`[DIET] Enviando para Vercel Blob: ${filename}...`);
        const blobInfo = await put(filename, buffer, { 
            access: 'private', 
            addRandomSuffix: true,
            token: process.env.BLOB_READ_WRITE_TOKEN 
        });
        console.log(`[DIET] Blob URL: ${blobInfo.url}`);
        
        // --- EXTRAÇÃO VIA IA (OPENAI GPT-4O-MINI) ---
        let dietJson = null;
        try {
            console.log("[DIET] Iniciando extração com OpenAI GPT-4o-mini...");
            const fetchMod = (await import('node-fetch')).default;
            const doFetch = typeof fetch !== 'undefined' ? fetch : fetchMod;
            const pdfParse = (await import('pdf-parse/lib/pdf-parse.js')).default;
            
            let aiContent = [];
            let systemPrompt = `Você é um nutricionista especialista. Analise o PLANO ALIMENTAR enviado. 
            Extraia o planeamento e as metas nutricionais.
            MUITO IMPORTANTE: Se o documento não listar os totais, VOCÊ DEVE ESTIMAR somando os alimentos.
            Retorne ESTRITAMENTE um objeto JSON válido sem markdown:
            { 
              "target_calories": 2500, 
              "target_protein": 180, 
              "target_carbs": 300, 
              "target_fat": 70, 
              "meals": [
                {"name": "Café da Manhã", "details": "4 ovos, 200g arroz"}
              ] 
            }`;

            if (isPDF) {
                console.log("[DIET] Extraindo texto do PDF...");
                const pdfData = await pdfParse(buffer);
                const pdfText = pdfData.text;
                if (!pdfText || pdfText.trim().length < 10) {
                    throw new Error("O PDF parece ser uma imagem digitalizada ou está vazio. Por favor, envie uma Foto da dieta em vez do PDF.");
                }
                aiContent = [
                    { type: "text", text: systemPrompt },
                    { type: "text", text: `CONTEÚDO DO PDF:\n${pdfText}` }
                ];
            } else {
                console.log("[DIET] Usando Visão para Imagem...");
                aiContent = [
                    { type: "text", text: systemPrompt },
                    { type: "image_url", image_url: { url: `data:image/jpeg;base64,${base64}` } }
                ];
            }

            const aiRes = await doFetch("https://api.openai.com/v1/chat/completions", {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${OPENAI_API_KEY}`
                },
                body: JSON.stringify({
                    model: "gpt-4o-mini",
                    messages: [{ role: "user", content: aiContent }],
                    response_format: { type: "json_object" }
                })
            });

            const aiBody = await aiRes.text();
            console.log("[OPENAI DEBUG] Status:", aiRes.status);
            
            let aiData;
            try {
                aiData = JSON.parse(aiBody);
            } catch (pErr) {
                console.error("[OPENAI PARSE ERROR]: Resposta não é JSON:", aiBody.substring(0, 500));
                throw new Error("Resposta da IA OpenAI inválida.");
            }
            
            if (aiData.error) {
                console.error("[OPENAI ERROR RESPONSE]:", aiData.error);
                throw new Error(`Erro OpenAI: ${aiData.error.message}`);
            }

            const text = aiData.choices[0].message.content;
            console.log("[OPENAI DEBUG] Texto extraído:", text.substring(0, 100) + "...");
            dietJson = JSON.parse(text);

        } catch (aiErr) {
            console.error('[OPENAI DIET EXTRACTION ERROR]:', aiErr);
            throw aiErr; 
        }

        if (dietJson) {
            const userId = USER_ID(req);
            const dietId = `diet_${userId}`;
            const target_calories = Number(dietJson.target_calories || dietJson.targetCalories || 0);
            const target_protein = Number(dietJson.target_protein || dietJson.targetProtein || 0);
            const target_carbs = Number(dietJson.target_carbs || dietJson.targetCarbs || 0);
            const target_fat = Number(dietJson.target_fat || dietJson.targetFat || 0);
            const meals_json = JSON.stringify(dietJson.meals || []);

            console.log(`[DIET] Salvando no Banco de Dados: ${target_calories}kcal`);
            try {
                await sql`
                    INSERT INTO diet_plan (id, user_id, target_calories, target_protein, target_carbs, target_fat, meals_json, updated_at)
                    VALUES (${dietId}, ${userId}, ${target_calories}, ${target_protein}, ${target_carbs}, ${target_fat}, ${meals_json}, ${Date.now()})
                    ON CONFLICT (user_id) DO UPDATE SET 
                        target_calories = EXCLUDED.target_calories,
                        target_protein = EXCLUDED.target_protein,
                        target_carbs = EXCLUDED.target_carbs,
                        target_fat = EXCLUDED.target_fat,
                        meals_json = EXCLUDED.meals_json,
                        updated_at = EXCLUDED.updated_at`;
            } catch (dbErr) {
                console.error("[DIET DB ERROR]:", dbErr);
                throw new Error("Erro ao salvar metas no banco: " + dbErr.message);
            }
        }

        try {
            await sql`UPDATE user_profiles SET diet_pdf_url = ${blobInfo.url}, diet_json = ${dietJson ? JSON.stringify(dietJson) : null} WHERE user_id = ${USER_ID(req)}`;
        } catch (upErr) {
            console.error("[DIET PROFILE UPDATE ERROR]:", upErr);
            // Non-critical if diet_plan was saved, but let's notify
        }
        
        console.log(`[DIET] Processo finalizado com sucesso para ${USER_ID(req)}`);
        res.json({ url: blobInfo.url, diet_json: dietJson });
    } catch (e) {
        console.error('[DIET FINAL ERROR]:', e);
        res.status(500).json({ error: e.message || 'Erro interno no servidor' });
    }
});

app.get('/api/profile', authenticateToken, async (req, res) => {
    try {
        await ensureDb();
        const userId = req.user.id;
        const result = await sql`
            SELECT u.id, u.name, u.phone, u.profile_picture_url, u.is_verified, u.has_accepted_terms, p.role, p.diet_pdf_url, p.diet_json 
            FROM users u
            LEFT JOIN user_profiles p ON p.user_id = u.id
            WHERE u.id = ${userId}`;
        
        const profile = result[0] || {};
        // Elevação de privilégio automática para o desenvolvedor
        if (userId === 'caiogarcia2020@gmail.com' && profile.role !== 'dev') {
            await sql`UPDATE user_profiles SET role = 'dev' WHERE user_id = ${userId}`;
            profile.role = 'dev';
        }
        res.json(profile);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/profile', authenticateToken, async (req, res) => {
    try {
        await ensureDb();
        const { name, phone, profilePictureBase64 } = req.body;
        const userId = req.user.id;
        console.log(`[PROFILE UPDATE] Iniciando para ${userId}. Name: ${name}, Phone: ${phone}, HasImage: ${!!profilePictureBase64}`);
        
        // 1. Atualizar dados básicos
        const updateName = name || null;
        const updatePhone = phone || null;
        
        await sql`UPDATE users SET 
            name = COALESCE(${updateName}, name),
            phone = COALESCE(${updatePhone}, phone)
            WHERE id = ${userId}`;
        console.log(`[PROFILE UPDATE] Dados básicos (users) OK.`);
            
        // 2. Tratar Foto de Perfil se houver Base64
        let finalPicUrl = null;
        if (profilePictureBase64) {
            console.log(`[PROFILE UPDATE] Enviando foto para o Blob...`);
            const buffer = Buffer.from(profilePictureBase64, 'base64');
            const blobInfo = await put(`profile-${userId}.jpg`, buffer, { 
                access: 'private', 
                addRandomSuffix: true,
                token: process.env.BLOB_READ_WRITE_TOKEN 
            });
            finalPicUrl = blobInfo.url;
            console.log(`[PROFILE UPDATE] Foto enviada: ${finalPicUrl}`);
            
            await sql`UPDATE users SET 
                profile_picture_url = ${finalPicUrl} 
                WHERE id = ${userId}`;
            console.log(`[PROFILE UPDATE] Foto salva no banco OK.`);
        }
        
        res.json({ success: true, profile_picture_url: finalPicUrl });
    } catch (e) { 
        console.error("[PROFILE POST ERROR]:", e);
        res.status(500).json({ error: e.message }); 
    }
});

app.post('/api/profile/change_password', authenticateToken, async (req, res) => {
    try {
        const { newPassword } = req.body;
        const userId = req.user.id;
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await sql`UPDATE users SET auth_token = ${hashedPassword} WHERE id = ${userId}`;
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/profile/reset', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        console.log(`[RESET] Iniciando reset total para: ${userId}`);
        
        // Deletar de todas as tabelas de atividade
        await sql`DELETE FROM food_logs WHERE user_id = ${userId}`;
        await sql`DELETE FROM progress_snapshots WHERE user_id = ${userId}`;
        await sql`DELETE FROM workout_logs WHERE user_id = ${userId}`;
        await sql`DELETE FROM routines WHERE user_id = ${userId}`;
        await sql`DELETE FROM journeys WHERE user_id = ${userId}`;
        await sql`DELETE FROM journey_notes WHERE user_id = ${userId}`;
        await sql`DELETE FROM diet_plan WHERE user_id = ${userId}`;
        await sql`DELETE FROM daily_stats WHERE user_id = ${userId}`;
        
        // Limpar referências no perfil
        await sql`UPDATE user_profiles SET diet_json = NULL, diet_pdf_url = NULL WHERE user_id = ${userId}`;
        
        console.log(`[RESET] Reset concluído para: ${userId}`);
        res.json({ success: true });
    } catch (e) { 
        console.error("[RESET ERROR]:", e);
        res.status(500).json({ error: e.message }); 
    }
});

app.post('/api/profile/update_diet_file', authenticateToken, async (req, res) => {
    try {
        const { imageBase64, fileName } = req.body;
        const userId = req.user.id;
        const buffer = Buffer.from(imageBase64, 'base64');
        const blobInfo = await put(fileName || `diet-${userId}-${Date.now()}.pdf`, buffer, { 
            access: 'private', 
            addRandomSuffix: true,
            token: process.env.BLOB_READ_WRITE_TOKEN 
        });
        
        await sql`UPDATE user_profiles SET diet_pdf_url = ${blobInfo.url} WHERE user_id = ${userId}`;
        res.json({ success: true, diet_pdf_url: blobInfo.url });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- EXERCISE GIFs PROXY (GYMO INTEGRATION) ---
const EXERCISE_TRANSLATIONS = {
    'supino reto': 'bench press',
    'supino inclinado': 'inclined bench press',
    'agachamento': 'squat',
    'agachamento livre': 'squat',
    'levantamento terra': 'deadlift',
    'rosca direta': 'biceps curl',
    'triceps polia': 'triceps pushdown',
    'triceps corda': 'triceps rope pushdown',
    'puxada frente': 'lat pulldown',
    'remada cavalinho': 't-bar row',
    'remada baixa': 'seated row',
    'elevacao lateral': 'lateral raise',
    'desenvolvimento': 'shoulder press',
    'leg press 45': 'leg press',
    'leg press': 'leg press',
    'extensora': 'leg extension',
    'flexora': 'leg curl',
    'panturrilha': 'calf raise'
};

const GIF_CACHE = {}; 

const translateExerciseWithAI = async (name) => {
    try {
        const systemPrompt = `Você é um tradutor técnico de fitness. 
        Converta o nome do exercício em PT-BR para o nome técnico em INGLES que provavelmente existe no banco ExerciseDB.
        Ex: "Supino Inclinado com Halteres" -> "dumbbell incline bench press".
        Retorne APENAS um JSON: { "englishName": "..." }`;
        const data = await callOpenAIVision(systemPrompt, [], `Traduza: "${name}"`);
        return data.englishName || name;
    } catch (e) {
        console.error("[AI Translation] Falha:", e);
        return name;
    }
};

const cleanExerciseName = (name) => {
    if (!name) return "";
    let clean = name.toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "") // Remove acentos
        .replace(/[°º]/g, "") // Remove graus
        .replace(/[^a-z0-9\s]/g, " ") // Troca símbolos por espaço
        .replace(/\s+/g, " ") // Remove espaços duplos
        .trim();
    
    if (EXERCISE_TRANSLATIONS[clean]) return EXERCISE_TRANSLATIONS[clean];
    for (const key in EXERCISE_TRANSLATIONS) {
        if (clean.includes(key)) return EXERCISE_TRANSLATIONS[key];
    }
    return clean;
};

app.get('/api/exercise_image/:name', authenticateToken, async (req, res) => {
    try {
        const { name } = req.params;
        if (!name) return res.status(400).json({ error: "Nome não fornecido" });

        // 1. Verificar Cache
        if (GIF_CACHE[name]) {
            console.log(`[GIF] Cache Hit: ${name} -> ${GIF_CACHE[name]}`);
            return res.json({ gifUrl: GIF_CACHE[name] });
        }

        // 2. Limpeza básica e Mapa Estático
        let cleanedName = name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
        let targetEnglishName = EXERCISE_TRANSLATIONS[cleanedName];

        // 3. Fallback para IA se não estiver no mapa básico
        if (!targetEnglishName) {
            console.log(`[GIF] AI Translation iniciada para: ${name}`);
            targetEnglishName = await translateExerciseWithAI(name);
        }

        console.log(`[GIF] Buscando no ExerciseDB por: ${targetEnglishName}`);
        
        const response = await fetch(
            `https://exercisedb.p.rapidapi.com/exercises/name/${encodeURIComponent(targetEnglishName)}?limit=1`,
            {
                method: "GET",
                headers: {
                    "X-RapidAPI-Host": "exercisedb.p.rapidapi.com",
                    "X-RapidAPI-Key": RAPID_API_KEY
                }
            }
        );
        
        const data = await response.json();
        if (data && data.length > 0) {
            GIF_CACHE[name] = data[0].gifUrl; // Cachear resultado
            res.json({ gifUrl: data[0].gifUrl });
        } else {
            // Tentativa Final: Busca geral por última palavra se nome específico falhar (ex: 'press' ou 'squat')
            const words = targetEnglishName.split(' ');
            const searchPart = words[words.length - 1]; 
            
            const fallbackResponse = await fetch(`https://exercisedb.p.rapidapi.com/exercises/name/${encodeURIComponent(searchPart)}?limit=1`, {
                headers: { "X-RapidAPI-Key": RAPID_API_KEY }
            });
            const fallbackData = await fallbackResponse.json();
            
            if (fallbackData && fallbackData.length > 0) {
                res.json({ gifUrl: fallbackData[0].gifUrl });
            } else {
                res.status(404).json({ error: "Nenhum GIF encontrado para este exercício." });
            }
        }
    } catch (e) { 
        console.error('[GIF ERROR]:', e);
        res.status(500).json({ error: e.message }); 
    }
});

// ==========================================
// 8. FEEDBACKS (Erros & Melhorias)
// ==========================================
app.post('/api/feedbacks', authenticateToken, async (req, res) => {
    try {
        const { id, type, message, created_at } = req.body;
        const result = await sql`
            INSERT INTO feedbacks (id, user_id, type, message, status, created_at) 
            VALUES (${id}, ${USER_ID(req)}, ${type}, ${message}, 'pending', ${created_at}) 
            RETURNING *`;
        res.json(result[0]);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/admin/feedbacks', authenticateToken, async (req, res) => {
    try {
        const userId = USER_ID(req);
        const userProfile = await sql`SELECT role FROM user_profiles WHERE user_id = ${userId}`;
        if (userProfile[0]?.role !== 'dev') return res.status(403).json({ error: "Access denied" });

        const rows = await sql`
            SELECT f.*, u.name as user_name 
            FROM feedbacks f 
            JOIN users u ON f.user_id = u.id 
            ORDER BY f.created_at DESC`;
        res.json(rows);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/admin/feedbacks/:id', authenticateToken, async (req, res) => {
    try {
        const userId = USER_ID(req);
        const userProfile = await sql`SELECT role FROM user_profiles WHERE user_id = ${userId}`;
        if (userProfile[0]?.role !== 'dev') return res.status(403).json({ error: "Access denied" });

        const { status } = req.body;
        await sql`UPDATE feedbacks SET status = ${status} WHERE id = ${req.params.id}`;
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// ==========================================
// 9. MAINTENANCE (Merge Accounts)
// ==========================================
app.get('/api/maintenance/merge_caio', authenticateToken, async (req, res) => {
    const userEmail = req.user.id; // No register/login setamos o ID como o email
    if (userEmail.toLowerCase() !== 'caiogarcia2020@gmail.com') {
        return res.status(403).json({ error: "Unauthorized maintenance" });
    }

    try {
        const oldId = 'CAIOGARCIA2020@GMAIL.COM';
        const newId = 'caiogarcia2020@gmail.com';

        // 1. Deletar rastro do novo ID (evitar conflito de PK)
        await sql`DELETE FROM feedbacks WHERE user_id = ${newId}`;
        await sql`DELETE FROM food_logs WHERE user_id = ${newId}`;
        await sql`DELETE FROM progress_snapshots WHERE user_id = ${newId}`;
        await sql`DELETE FROM workout_logs WHERE user_id = ${newId}`;
        await sql`DELETE FROM routines WHERE user_id = ${newId}`;
        await sql`DELETE FROM journey_notes WHERE user_id = ${newId}`;
        await sql`DELETE FROM journeys WHERE user_id = ${newId}`;
        await sql`DELETE FROM diet_plan WHERE user_id = ${newId}`;
        await sql`DELETE FROM daily_stats WHERE user_id = ${newId}`;
        await sql`DELETE FROM user_profiles WHERE user_id = ${newId}`;
        await sql`DELETE FROM users WHERE id = ${newId}`;

        // 2. Renomear o ID antigo para o novo
        await sql`UPDATE users SET id = ${newId} WHERE id = ${oldId}`;
        
        // 3. Garantir atualização manual das tabelas relacionadas (caso não tenha CASCADE UPDATE)
        await sql`UPDATE user_profiles SET user_id = ${newId} WHERE user_id = ${oldId}`;
        await sql`UPDATE feedbacks SET user_id = ${newId} WHERE user_id = ${oldId}`;
        await sql`UPDATE food_logs SET user_id = ${newId} WHERE user_id = ${oldId}`;
        await sql`UPDATE progress_snapshots SET user_id = ${newId} WHERE user_id = ${oldId}`;
        await sql`UPDATE workout_logs SET user_id = ${newId} WHERE user_id = ${oldId}`;
        await sql`UPDATE routines SET user_id = ${newId} WHERE user_id = ${oldId}`;
        await sql`UPDATE journey_notes SET user_id = ${newId} WHERE user_id = ${oldId}`;
        await sql`UPDATE journeys SET user_id = ${newId} WHERE user_id = ${oldId}`;
        await sql`UPDATE diet_plan SET user_id = ${newId} WHERE user_id = ${oldId}`;
        await sql`UPDATE daily_stats SET user_id = ${newId} WHERE user_id = ${oldId}`;

        res.json({ success: true, message: "Migração completa. Por favor, relogue." });
    } catch (e) {
        console.error("Migration Error:", e);
        res.status(500).json({ error: e.message });
    }
});

module.exports = app;
