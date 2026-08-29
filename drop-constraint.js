const { Client } = require('pg');

const client = new Client({
  connectionString: 'postgresql://neondb_owner:npg_JZkRUr9OW1XB@ep-lively-grass-ay7ntkhn-pooler.c-5.us-east-2.aws.neon.tech/neondb?sslmode=require'
});

async function run() {
  await client.connect();
  try {
    const res = await client.query('ALTER TABLE notifications DROP CONSTRAINT IF EXISTS notifications_type_check;');
    console.log('Constraint dropped!', res);
  } catch (e) {
    console.error(e);
  } finally {
    await client.end();
  }
}

run();
