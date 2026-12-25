// Entry program for the boost-x-daily-20261224-2000 bounty.
// The real entry is the four X replies listed in POSTS.json; this program
// only validates that list and copies it to the output directory, byte for
// byte the same on every run. Node 22, standard library only, no network.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const sourceDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const raw = readFileSync(join(sourceDir, 'POSTS.json'), 'utf8');
const parsed: unknown = JSON.parse(raw);

if (typeof parsed !== 'object' || parsed === null || !('posts' in parsed)) {
  throw new Error('POSTS.json must be an object with a posts list');
}

const posts = (parsed as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error('POSTS.json must name between one and four posts');
}

const pattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/;
for (const post of posts) {
  if (typeof post !== 'string' || !pattern.test(post)) {
    throw new Error(`not an X post address: ${String(post)}`);
  }
}

if (new Set(posts).size !== posts.length) {
  throw new Error('POSTS.json names the same post twice');
}

const handles = new Set(posts.map((post) => (post as string).split('/')[3]));
if (handles.size !== 1) {
  throw new Error('all posts must come from one X account');
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'POSTS.json'), JSON.stringify({ posts }, null, 2) + '\n');
console.log(`wrote ${posts.length} post addresses`);
