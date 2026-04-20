require('dotenv').config();
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'; // Bypass corporate SSL

const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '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';
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-fitness-app-2026';

const express = require('express');
const cors = require('cors');
const { neon } = require('@neondatabase/serverless');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { put } = require('@vercel/blob');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

const sql = neon(process.env.DATABASE_URL);
const PORT = process.env.PORT || 3001;

let dbInitialized = false;
async function ensureDb() {
    if (dbInitialized) return;
    const runDDL = async (query) => { try { await query; } catch(e) { console.error("DDL Step skipped/failed:", e.message); } };
    
    await runDDL(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS phone text`);
    await runDDL(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_picture_url text`);
    await runDDL(sql`CREATE TABLE IF NOT EXISTS user_profiles (user_id text REFERENCES users(id) ON DELETE CASCADE, role text, nutritionist_id text REFERENCES users(id), PRIMARY KEY(user_id), diet_pdf_url text, diet_json jsonb)`);
    await runDDL(sql`ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS diet_pdf_url text`);
    await runDDL(sql`ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS diet_json jsonb`);
    
    await runDDL(sql`CREATE TABLE IF NOT EXISTS diet_plan (id text, user_id text REFERENCES users(id) ON DELETE CASCADE UNIQUE, target_calories integer, target_protein integer, target_carbs integer, target_fat integer, meals_json text, updated_at bigint, PRIMARY KEY(id, user_id))`);
    await runDDL(sql`ALTER TABLE diet_plan ADD CONSTRAINT diet_plan_user_id_unique UNIQUE (user_id)`);
    await runDDL(sql`ALTER TABLE diet_plan ADD COLUMN IF NOT EXISTS target_carbs integer`);
    await runDDL(sql`ALTER TABLE diet_plan ADD COLUMN IF NOT EXISTS target_fat integer`);
    await runDDL(sql`ALTER TABLE diet_plan ADD COLUMN IF NOT EXISTS meals_json text`);
    await runDDL(sql`ALTER TABLE diet_plan ADD COLUMN IF NOT EXISTS updated_at bigint`);

    await runDDL(sql`CREATE TABLE IF NOT EXISTS daily_stats (id text, user_id text REFERENCES users(id) ON DELETE CASCADE UNIQUE, streak integer, last_workout_date text, PRIMARY KEY(id, user_id))`);
    await runDDL(sql`ALTER TABLE daily_stats ADD CONSTRAINT daily_stats_user_id_unique UNIQUE (user_id)`);
    await runDDL(sql`CREATE TABLE IF NOT EXISTS progress_snapshots (id text PRIMARY KEY, user_id text REFERENCES users(id) ON DELETE CASCADE, photo_url text, weight real, date text, notes text, created_at bigint, photos_json text)`);
    await runDDL(sql`ALTER TABLE progress_snapshots ADD COLUMN IF NOT EXISTS photos_json text`);
    await runDDL(sql`ALTER TABLE progress_snapshots ALTER COLUMN photo_url DROP NOT NULL`);
    
    dbInitialized = true;
    console.log("DATABASE: Check de tabelas concluído.");
}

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
        await sql`INSERT INTO users (id, auth_token, name, created_at) VALUES (${username}, ${hashedPassword}, ${name || username}, ${Date.now()})`;
        
        const userRole = role === 'nutritionist' ? 'nutritionist' : 'patient';
        await sql`INSERT INTO user_profiles (user_id, role) VALUES (${username}, ${userRole})`;
        
        const token = jwt.sign({ id: username, name: name || username, role: userRole }, JWT_SECRET, { expiresIn: '30d' });
        res.json({ token, user: { id: username, name: name || username, role: userRole } });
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
        res.json({ token, user: { id: user.id, name: user.name, role } });
    } catch (e) { 
        console.error('SERVER LOGIN ERROR:', e);
        res.status(500).json({ error: "Erro interno no servidor de login: " + e.message }); 
    }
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
        const { imagesBase64 } = req.body;
        const systemPrompt = `Estraia o plano de treino destas imagens. Retorne ESTRITAMENTE em JSON VÁLIDO: { "name": "Nome Treino", "focus": "Peito", "exercises": [{ "name": "Supino Reto", "sets": "3", "reps": "10 a 12" }] }`;
        const result = await callOpenAIVision(systemPrompt, imagesBase64 || [], "Identifique a ficha e exercícios.");
        res.json(result);
    } catch (e) { console.error('Analyze Routine Error:', e); res.status(500).json({ error: e.message }); }
});

app.post('/api/analyze_diet', authenticateToken, async (req, res) => {
    const userId = USER_ID(req);
    console.log(`[DIET SERVER] Iniciando análise para usuário: ${userId}`);
    try {
        const { imageBase64 } = req.body;
        if (!imageBase64) {
            console.warn(`[DIET SERVER] Falha: Imagem base64 não recebida.`);
            return res.status(400).json({ error: "Imagem não recebida" });
        }

        const systemPrompt = `Você é um nutricionista especialista. Analise o PLANO ALIMENTAR enviado. 
        Retorne ESTRITAMENTE em JSON VÁLIDO obedecendo esta estrutura:
        { 
          "target_calories": 2500, 
          "target_protein": 180, 
          "target_carbs": 300, 
          "target_fat": 70, 
          "meals": [
            {"name": "08:00 - Café da Manhã", "details": "4 ovos, 200g arroz, 1 maçã"},
            {"name": "12:00 - Almoço", "details": "200g frango, 250g batata doce, salada"}
          ] 
        }
        Extraia o máximo de detalhes possível de cada refeição.`;
        
        console.log(`[DIET SERVER] Chamando OpenAI Vision...`);
        const result = await callOpenAIVision(systemPrompt, [imageBase64], "Extraia as informações do plano alimentar detalhadamente.");
        console.log(`[DIET SERVER] OpenAI respondeu com sucesso.`);

        if (result) {
            const dietId = `diet_${userId}`;
            const target_calories = result.target_calories || result.targetCalories || 0;
            const target_protein = result.target_protein || result.targetProtein || 0;
            const target_carbs = result.target_carbs || result.targetCarbs || 0;
            const target_fat = result.target_fat || result.targetFat || 0;
            const meals_json = JSON.stringify(result.meals || []);

            console.log(`[DIET SERVER] Gravando no banco: ${target_calories}kcal para ${userId}`);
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
            console.log(`[DIET SERVER] Sincronização SQL completa.`);
        }
        
        res.json(result);
    } catch (e) { 
        console.error(`[DIET SERVER ERROR] Usuário ${userId}:`, e); 
        res.status(500).json({ error: e.message }); 
    }
});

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
    try {
        const { pdfBase64, imageBase64 } = req.body;
        const base64 = pdfBase64 || imageBase64;
        if (!base64) return res.status(400).json({ error: "Arquivo não fornecido" });
        
        const buffer = Buffer.from(base64, 'base64');
        const filename = `diet-${USER_ID(req)}-${Date.now()}.${pdfBase64 ? 'pdf' : 'jpg'}`;
        const blobInfo = await put(filename, buffer, { access: 'private', token: process.env.BLOB_READ_WRITE_TOKEN });
        
        // --- EXTRAÇÃO VIA IA (OPENAI) ---
        let dietJson = null;
        try {
            const fetchMod = (await import('node-fetch')).default;
            const doFetch = typeof fetch !== 'undefined' ? fetch : fetchMod;
            
            const prompt = `Analise este arquivo de dieta. Extraia o planeamento e resuma as metas nutricionais e refeições. 
            MUITO IMPORTANTE: Se o documento não listar o total de calorias e macronutrientes do dia inteiro, VOCÊ DEVE CALCULAR UMA ESTIMATIVA somando todos os alimentos sugeridos. NUNCA retorne 0 para os totais numéricos (targetCalories, etc). 
            Retorne APENAS um objeto JSON válido neste formato: 
            { "targetCalories": 2500, "targetProtein": 150, "targetCarbs": 300, "targetFat": 70, "meals": [ { "name": "Café da Manhã", "details": "ex: 2 ovos, 1 pão" } ] }`;

            const aiRes = await doFetch("https://api.openai.com/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${OPENAI_API_KEY}`
                },
                body: JSON.stringify({
                    model: "gpt-4o",
                    messages: [
                        {
                            role: "user",
                            content: [
                                { type: "text", text: prompt },
                                { type: "image_url", image_url: { url: `data:image/jpeg;base64,${base64}` } }
                            ]
                        }
                    ],
                    response_format: { type: "json_object" }
                })
            });

            const aiData = await aiRes.json();
            if (aiData.choices && aiData.choices[0]) {
                dietJson = JSON.parse(aiData.choices[0].message.content);
            }
        } catch (aiErr) {
            console.error('[AI DIET EXTRACTION ERROR]:', aiErr);
        }

        if (dietJson) {
            const userId = USER_ID(req);
            const dietId = `diet_${userId}`;
            const target_calories = dietJson.targetCalories || dietJson.target_calories || 0;
            const target_protein = dietJson.targetProtein || dietJson.target_protein || 0;
            const target_carbs = dietJson.targetCarbs || dietJson.target_carbs || 0;
            const target_fat = dietJson.targetFat || dietJson.target_fat || 0;
            const meals_json = JSON.stringify(dietJson.meals || []);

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
            console.log(`[DIET SYNC] diet_plan atualizada para ${userId}`);
        }

        await sql`UPDATE user_profiles SET diet_pdf_url = ${blobInfo.url}, diet_json = ${dietJson ? JSON.stringify(dietJson) : null} WHERE user_id = ${USER_ID(req)}`;
        
        console.log(`[DIET] Arquivo e extração concluídos para ${USER_ID(req)}`);
        res.json({ url: blobInfo.url, diet_json: dietJson });
    } catch (e) {
        console.error('[DIET ERROR]:', e);
        res.status(500).json({ error: e.message });
    }
});

app.get('/api/profile', authenticateToken, async (req, res) => {
    try {
        await ensureDb();
        const userId = req.user.id;
        const result = await sql`
            SELECT u.id, u.name, u.phone, u.profile_picture_url, p.role, p.diet_pdf_url, p.diet_json 
            FROM users u
            LEFT JOIN user_profiles p ON p.user_id = u.id
            WHERE u.id = ${userId}`;
        res.json(result[0] || {});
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
        await sql`DELETE FROM logs WHERE user_id = ${userId}`; // caso exista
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

module.exports = app;
