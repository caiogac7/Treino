// Testes do adaptador de banco sem dado real e sem rede: pool falso.
const test = require('node:test');
const assert = require('node:assert/strict');
const { buildQuery, createSql, poolConfig } = require('../lib/db.cjs');

test('buildQuery numera parametros na ordem', () => {
  const { text, values } = buildQuery(
    ['SELECT * FROM users WHERE id = ', ' AND name = ', ''],
    ['a@b.c', 'Caio']
  );
  assert.equal(text, 'SELECT * FROM users WHERE id = $1 AND name = $2');
  assert.deepEqual(values, ['a@b.c', 'Caio']);
});

test('buildQuery sem parametros mantem o texto', () => {
  const { text, values } = buildQuery(['SELECT 1'], []);
  assert.equal(text, 'SELECT 1');
  assert.deepEqual(values, []);
});

test('sql tagged template retorna linhas e passa parametros separados', async () => {
  const calls = [];
  const fakePool = {
    query: async (text, params) => {
      calls.push({ text, params });
      return { rows: [{ id: params[0] }] };
    },
    end: async () => {},
  };
  const sql = createSql(fakePool);
  const rows = await sql`SELECT id FROM users WHERE id = ${'x@y.z'}`;
  assert.deepEqual(rows, [{ id: 'x@y.z' }]);
  assert.equal(calls[0].text, 'SELECT id FROM users WHERE id = $1');
  assert.deepEqual(calls[0].params, ['x@y.z']);
});

test('poolConfig usa SSL para Supabase e nao para local', () => {
  const supa = poolConfig('postgres://u:p@aws-0.pooler.supabase.com:6543/postgres');
  assert.deepEqual(supa.ssl, { rejectUnauthorized: false });
  assert.equal(supa.max, 5);
  const local = poolConfig('postgres://u:p@localhost:5432/treino');
  assert.equal(local.ssl, undefined);
});
