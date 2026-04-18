require('dotenv').config();
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:3001/api';
const EMAIL = 'caiogarcia2020@gmail.com';
const PASSWORD = process.argv[2]; // Passe a senha como argumento: node test_upload.js suasenha

async function run() {
    if (!PASSWORD) {
        console.error('❌ Use: node test_upload.js <senha>');
        process.exit(1);
    }

    // 1. Login
    console.log('🔐 Fazendo login...');
    const loginRes = await fetch(`${BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: EMAIL, password: PASSWORD })
    });
    const loginData = await loginRes.json();
    if (!loginRes.ok) { console.error('❌ Login falhou:', loginData.error); return; }
    const token = loginData.token;
    console.log('✅ Login OK! Token:', token.substring(0, 30) + '...');

    // 2. Criar uma imagem de teste (quadrado vermelho 100x100 em base64)
    // Imagem PNG 1x1 pixel vermelho
    const testImageB64 = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAARC' +
        'AABAAEDASIA2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIA' +
        'AhEBAxEB/8QAFgABAQEAAAAAAAAAAAAAAAAABAUG/8QAHhAAAgIDAQEBAAAAAAAAAAAAAQIDBAURIRIx/8QAFAEBAAAAAAAAAAAAAAAAAAAAAP/EABURAQEAAAAAAAAAAAAAAAAAAAAB/9oADAMBAAIRAxEAPwCw5ppaAyiZ' +
        'WNnz8vZb7dE4fSHjsaXlqoWXqXVlVVcpFT5GG+0WCvJAAAAAAAAAAAAAAAAAAAAA/9k=';
    
    console.log('📸 Imagem de teste gerada, tamanho base64:', testImageB64.length, 'chars');

    // 3. Upload
    console.log('⬆️  Enviando para /progress_snapshots...');
    const snapRes = await fetch(`${BASE_URL}/progress_snapshots`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
            id: `test_${Date.now()}`,
            weight: 75.5,
            date: new Date().toISOString().split('T')[0],
            notes: 'Teste automático de upload',
            imageBase64: testImageB64,
            created_at: Date.now()
        })
    });
    const snapData = await snapRes.json();
    
    if (!snapRes.ok) {
        console.error('❌ Erro no upload:', snapData.error);
    } else {
        console.log('✅ Snapshot salvo!');
        console.log('   ID:', snapData.id);
        console.log('   photo_url preenchida:', snapData.photo_url ? `SIM (${snapData.photo_url.length} chars)` : 'NÃO (vazio)');
        console.log('   blob_error:', snapData.blob_error || 'nenhum');
    }
}
run().catch(console.error);
