// Database policy tests.
// Runs the real migration files against an in-process PostgreSQL (PGlite)
// with minimal stand-ins for Supabase's `auth` and `storage` schemas, then
// verifies Row Level Security and RPC behaviour as anon, a signed-in
// non-admin and an admin.
//
//   npm run test:db
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sql = (p) => readFileSync(join(root, p), 'utf8');

const ADMIN = '11111111-1111-1111-1111-111111111111';
const USER = '22222222-2222-2222-2222-222222222222';

const db = new PGlite();
let passed = 0;
let failed = 0;

async function as(role, uid, fn) {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${uid ?? ''}', false); set role ${role};`);
  try {
    return await fn();
  } finally {
    await db.exec('reset role;');
  }
}
async function q(text, params) {
  return (await db.query(text, params)).rows;
}
async function test(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  \u2713 ${name}`);
  } catch (e) {
    failed++;
    console.log(`  \u2717 ${name}\n      ${e.message}`);
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}
async function expectError(fn, match) {
  try {
    await fn();
  } catch (e) {
    if (match && !String(e.message).toLowerCase().includes(match.toLowerCase())) {
      throw new Error(`Expected error containing "${match}", got: ${e.message}`);
    }
    return;
  }
  throw new Error('Expected an error but the statement succeeded');
}

// ---------------- Supabase stand-ins ----------------
await db.exec(`
  create role anon nologin;
  create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;

  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  alter table storage.objects enable row level security;
  grant usage on schema storage to anon, authenticated;
  grant select, insert, update, delete on storage.objects to anon, authenticated;

  grant usage on schema public to anon, authenticated;
  insert into auth.users values ('${ADMIN}', 'admin@example.com'), ('${USER}', 'someone@example.com');
`);

console.log('Applying migrations…');
for (const f of ['0001_schema.sql', '0002_rls.sql', '0003_storage.sql', '0004_functions.sql']) {
  await db.exec(sql(`supabase/migrations/${f}`));
}
await db.exec(sql('supabase/seed.sql'));
await db.exec(sql('supabase/seed.sql')); // idempotency
await db.exec(sql('supabase/setup_admin.sql').replace('YOUR-EMAIL@example.com', 'admin@example.com'));
console.log('Migrations applied.\n');

console.log('Seed data');
await test('seed is idempotent (single profile, 4 categories, 9 project ideas)', async () => {
  assert((await q('select count(*)::int c from public.profile'))[0].c === 1, 'profile count');
  assert((await q('select count(*)::int c from public.skill_categories'))[0].c === 4, 'category count');
  assert((await q('select count(*)::int c from public.projects'))[0].c === 9, 'project count');
});
await test('seeded skills/projects are drafts', async () => {
  const r = await q(`select count(*)::int c from public.projects where status <> 'draft'`);
  assert(r[0].c === 0, 'non-draft projects exist');
});

console.log('\nAnonymous visitor');
await test('can read profile and site settings', () =>
  as('anon', null, async () => {
    assert((await q('select full_name from public.profile'))[0].full_name === 'Hosenur Jaman Jony', 'name');
    assert((await q('select count(*)::int c from public.site_settings'))[0].c === 1, 'settings');
  }));
await test('cannot see draft projects or skills', () =>
  as('anon', null, async () => {
    assert((await q('select count(*)::int c from public.projects'))[0].c === 0, 'projects visible');
    assert((await q('select count(*)::int c from public.skills'))[0].c === 0, 'skills visible');
  }));
await test('cannot insert a project', () =>
  as('anon', null, () => expectError(() => q(`insert into public.projects (title, slug) values ('x','x')`), 'permission denied')));
await test('cannot update the profile', () =>
  as('anon', null, () => expectError(() => q(`update public.profile set full_name = 'Hacked'`), 'permission denied')));
await test('cannot read contact messages or media', () =>
  as('anon', null, async () => {
    await expectError(() => q('select * from public.contact_messages'), 'permission denied');
    await expectError(() => q('select * from public.media'), 'permission denied');
  }));
await test('cannot insert contact messages directly', () =>
  as('anon', null, () =>
    expectError(() => q(`insert into public.contact_messages (name,email,message) values ('a','a@b.co','hello there')`), 'permission denied')));
await test('cannot grant itself admin', () =>
  as('anon', null, () => expectError(() => q(`insert into public.admins values ('${USER}')`), 'permission denied')));
await test('cannot call admin RPCs', () =>
  as('anon', null, async () => {
    await expectError(() => q(`select public.reorder_items('projects', array[]::uuid[])`), 'permission denied');
    await expectError(() => q(`select public.publish_resume(gen_random_uuid())`), 'permission denied');
  }));

console.log('\nSigned-in user who is NOT an admin');
await test('is_admin() returns false', () =>
  as('authenticated', USER, async () => assert((await q('select public.is_admin() a'))[0].a === false, 'should be false')));
await test('cannot insert a project (RLS)', () =>
  as('authenticated', USER, () =>
    expectError(() => q(`insert into public.projects (title, slug) values ('x','x-1')`), 'row-level security')));
await test('cannot update or delete content (0 rows affected)', () =>
  as('authenticated', USER, async () => {
    await q(`update public.profile set full_name = 'Hacked'`);
    await q(`delete from public.projects`);
  }).then(async () => {
    assert((await q('select full_name from public.profile'))[0].full_name === 'Hosenur Jaman Jony', 'profile changed');
    assert((await q('select count(*)::int c from public.projects'))[0].c === 9, 'projects deleted');
  }));
await test('cannot add itself to admins', () =>
  as('authenticated', USER, () => expectError(() => q(`insert into public.admins values ('${USER}')`), 'permission denied')));
await test('cannot read contact messages or media rows', () =>
  as('authenticated', USER, async () => {
    assert((await q('select count(*)::int c from public.contact_messages'))[0].c === 0, 'messages visible');
    assert((await q('select count(*)::int c from public.media'))[0].c === 0, 'media visible');
  }));
await test('cannot call admin RPCs', () =>
  as('authenticated', USER, async () => {
    await expectError(() => q(`select public.reorder_items('projects', array[]::uuid[])`), 'not authorized');
    await expectError(() => q(`select public.clear_media_references('media', 'x')`), 'not authorized');
  }));
await test('cannot upload to storage buckets', () =>
  as('authenticated', USER, () =>
    expectError(() => q(`insert into storage.objects (bucket_id, name) values ('media', 'evil.png')`), 'row-level security')));

console.log('\nAdministrator');
let projectId;
await test('is_admin() returns true', () =>
  as('authenticated', ADMIN, async () => assert((await q('select public.is_admin() a'))[0].a === true, 'should be true')));
await test('can see draft content', () =>
  as('authenticated', ADMIN, async () => assert((await q('select count(*)::int c from public.projects'))[0].c === 9, 'drafts hidden')));
await test('can create, publish, edit and delete a project', () =>
  as('authenticated', ADMIN, async () => {
    const r = await q(`insert into public.projects (title, slug, status) values ('Live Test','live-test','published') returning id, published_at`);
    projectId = r[0].id;
    assert(r[0].published_at, 'published_at not set');
    await q(`update public.projects set summary = 'edited' where id = $1`, [projectId]);
  }));
await test('published project becomes visible to anon; draft stays hidden', () =>
  as('anon', null, async () => {
    const r = await q('select title, summary from public.projects');
    assert(r.length === 1 && r[0].summary === 'edited', `anon sees ${r.length} projects`);
  }));
await test('project gallery visibility follows the parent project', async () => {
  await as('authenticated', ADMIN, () => q(`insert into public.project_images (project_id, path) values ($1, 'p/1.png')`, [projectId]));
  await as('anon', null, async () => assert((await q('select count(*)::int c from public.project_images'))[0].c === 1, 'gallery hidden'));
  await as('authenticated', ADMIN, () => q(`update public.projects set status = 'unpublished' where id = $1`, [projectId]));
  await as('anon', null, async () => {
    assert((await q('select count(*)::int c from public.projects'))[0].c === 0, 'unpublished visible');
    assert((await q('select count(*)::int c from public.project_images'))[0].c === 0, 'gallery visible');
  });
});
await test('deleting a project removes its gallery rows', async () => {
  await as('authenticated', ADMIN, () => q('delete from public.projects where id = $1', [projectId]));
  assert((await q('select count(*)::int c from public.project_images'))[0].c === 0, 'orphan gallery rows');
});
await test('skill cannot be published without a proficiency label', () =>
  as('authenticated', ADMIN, () =>
    expectError(() => q(`update public.skills set status = 'published' where name = 'BGP'`), 'skills_publish_requires_label')));
await test('skill can be published once a label is confirmed', () =>
  as('authenticated', ADMIN, () => q(`update public.skills set status='published', proficiency='Currently Learning' where name='BGP'`)));
await test('reorder_items rewrites sort_order', () =>
  as('authenticated', ADMIN, async () => {
    const ids = (await q('select id from public.skill_categories order by sort_order desc')).map((r) => r.id);
    await q(`select public.reorder_items('skill_categories', $1::uuid[])`, [ids]);
    const after = (await q('select id from public.skill_categories order by sort_order')).map((r) => r.id);
    assert(JSON.stringify(after) === JSON.stringify(ids), 'order not applied');
  }));
await test('reorder_items rejects unknown tables', () =>
  as('authenticated', ADMIN, () => expectError(() => q(`select public.reorder_items('admins', array[]::uuid[])`), 'invalid table')));

console.log('\nCV publishing & private documents');
await test('publish_resume leaves exactly one published CV', () =>
  as('authenticated', ADMIN, async () => {
    const a = (await q(`insert into public.resumes (title, file_path) values ('CV A','resumes/a.pdf') returning id`))[0].id;
    const b = (await q(`insert into public.resumes (title, file_path) values ('CV B','resumes/b.pdf') returning id`))[0].id;
    await q('select public.publish_resume($1)', [a]);
    await q('select public.publish_resume($1)', [b]);
    const pub = await q(`select title from public.resumes where status = 'published'`);
    assert(pub.length === 1 && pub[0].title === 'CV B', JSON.stringify(pub));
    await q(`insert into storage.objects (bucket_id, name) values ('documents','resumes/a.pdf'), ('documents','resumes/b.pdf'), ('media','images/x.png')`);
  }));
await test('anon can read only the published CV object, not unpublished ones', () =>
  as('anon', null, async () => {
    const r = await q(`select name from storage.objects where bucket_id = 'documents'`);
    assert(r.length === 1 && r[0].name === 'resumes/b.pdf', JSON.stringify(r));
  }));
await test('anon can read public images', () =>
  as('anon', null, async () => assert((await q(`select count(*)::int c from storage.objects where bucket_id='media'`))[0].c === 1, 'image hidden')));
await test('anon cannot delete storage objects', () =>
  as('anon', null, async () => {
    await q(`delete from storage.objects`);
  }).then(async () => assert((await q('select count(*)::int c from storage.objects'))[0].c === 3, 'objects deleted')));

console.log('\nMedia references');
await test('replace_media_references updates every reference', () =>
  as('authenticated', ADMIN, async () => {
    await q(`update public.profile set photo_path = 'images/old.png'`);
    await q(`insert into public.certificates (name, image_path) values ('Cert', 'images/old.png')`);
    const n = (await q(`select public.replace_media_references('media','images/old.png','images/new.png') n`))[0].n;
    assert(n === 2, `updated ${n}`);
    const refs = await q(`select count(*)::int c from public.media_references where path = 'images/new.png'`);
    assert(refs[0].c === 2, 'references not visible in view');
  }));
await test('clear_media_references removes every reference', () =>
  as('authenticated', ADMIN, async () => {
    await q(`select public.clear_media_references('media','images/new.png')`);
    const refs = await q(`select count(*)::int c from public.media_references where path = 'images/new.png'`);
    assert(refs[0].c === 0, 'references remain');
  }));

console.log('\nContact form (submit_contact_message)');
const call = (name, email, msg, honeypot = '', elapsed = 5000) =>
  q('select public.submit_contact_message($1,$2,$3,$4,$5,$6) r', [name, email, 'Hello', msg, honeypot, elapsed]);
await test('rejects submissions that are too fast', () =>
  as('anon', null, () => expectError(() => call('Jane', 'jane@example.com', 'A real message here', '', 500), 'moment')));
await test('rejects invalid email', () =>
  as('anon', null, () => expectError(() => call('Jane', 'not-an-email', 'A real message here'), 'valid email')));
await test('rejects short message', () => as('anon', null, () => expectError(() => call('Jane', 'jane@example.com', 'hi'), 'between')));
await test('rejects link spam', () =>
  as('anon', null, () =>
    expectError(() => call('Jane', 'jane@example.com', 'http://a http://b http://c http://d spam'), 'too many links')));
await test('honeypot submissions report success but are not stored', async () => {
  await as('anon', null, () => call('Bot', 'bot@example.com', 'Buy cheap things now', 'filled'));
  assert((await q('select count(*)::int c from public.contact_messages'))[0].c === 0, 'stored honeypot message');
});
await test('valid message is stored', async () => {
  await as('anon', null, () => call('Jane', 'jane@example.com', 'Interested in discussing a NOC role.'));
  assert((await q('select count(*)::int c from public.contact_messages'))[0].c === 1, 'not stored');
});
await test('rate-limits repeated messages from the same sender', async () => {
  await as('anon', null, async () => {
    await call('Jane', 'jane@example.com', 'Second message for testing.');
    await call('Jane', 'jane@example.com', 'Third message for testing.');
    await expectError(() => call('Jane', 'jane@example.com', 'Fourth message for testing.'), 'too many messages');
  });
});
await test('admin can read and delete messages', () =>
  as('authenticated', ADMIN, async () => {
    assert((await q('select count(*)::int c from public.contact_messages'))[0].c === 3, 'admin cannot read');
    await q('delete from public.contact_messages');
  }));

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
