// Adaptador de banco: Supabase Postgres via pg Pool.
//
// Mantem a interface de tagged template usada pela API
// (sql`SELECT ... WHERE id = ${id}` retorna o array de linhas),
// para nao reescrever todas as queries na troca de driver.
//
// A connection string vem SOMENTE de process.env.DATABASE_URL.
// Para a API serverless na Vercel, use a string do pooler do Supabase
// (porta 6543, transaction mode). Nunca commite a string real.

const { Pool, types } = require('pg');

// bigint (OID 20) volta como string no pg; o codigo usa timestamps em ms
// e espera numero. numeric (OID 1700) idem.
types.setTypeParser(20, (value) => Number(value));
types.setTypeParser(1700, (value) => Number(value));

function buildQuery(strings, values) {
  let text = strings[0];
  for (let i = 0; i < values.length; i += 1) {
    text += `$${i + 1}` + strings[i + 1];
  }
  return { text, values };
}

function createSql(pool) {
  const sql = async (strings, ...values) => {
    const { text, values: params } = buildQuery(strings, values);
    const result = await pool.query(text, params);
    return result.rows;
  };
  sql.query = async (text, params = []) => {
    const result = await pool.query(text, params);
    return result.rows;
  };
  sql.pool = pool;
  sql.close = () => pool.end();
  return sql;
}

function poolConfig(connectionString) {
  const needsSsl =
    /sslmode=(require|verify-ca|verify-full)/.test(connectionString) ||
    /supabase\.(co|com)/.test(connectionString);
  return {
    connectionString,
    // Serverless: poucas conexoes por instancia; o pooler do Supabase
    // (transaction mode) multiplexa para o Postgres.
    max: Number(process.env.PGPOOL_MAX || 5),
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 10000,
    allowExitOnIdle: true,
    ...(needsSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  };
}

let cachedSql = null;

function getSql() {
  if (cachedSql) return cachedSql;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      'DATABASE_URL nao configurada. Defina a connection string do pooler do Supabase nas variaveis de ambiente (Vercel/local), nunca no codigo.'
    );
  }
  cachedSql = createSql(new Pool(poolConfig(connectionString)));
  return cachedSql;
}

module.exports = { buildQuery, createSql, getSql, poolConfig };
