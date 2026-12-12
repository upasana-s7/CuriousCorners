#!/usr/bin/env node
'use strict';

// Seeds the public catalog from the app's TypeScript source of truth.
// Uses Application Default Credentials; never place a service account key here.
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');

const PROJECT_ID = 'curiouscorners';
const APPLY = process.argv.includes('--apply');

function loadTypeScriptData(relativePath, exportName) {
  const filename = path.resolve(__dirname, '..', relativePath);
  const ts = require('typescript');
  const source = fs.readFileSync(filename, 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText;
  const loaded = new Module(filename, module);
  loaded.filename = filename;
  loaded.paths = Module._nodeModulePaths(path.dirname(filename));
  loaded._compile(compiled, filename);
  if (!Array.isArray(loaded.exports[exportName])) {
    throw new Error(`Expected ${exportName} array in ${relativePath}`);
  }
  return loaded.exports[exportName];
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function validate(destinations, quests) {
  const destinationIds = new Set();
  for (const d of destinations) {
    assert(typeof d.id === 'string' && d.id.length > 0, 'Destination is missing an id');
    assert(!destinationIds.has(d.id), `Duplicate destination id: ${d.id}`);
    destinationIds.add(d.id);
    for (const key of ['name', 'area', 'category', 'description', 'image', 'note']) {
      assert(typeof d[key] === 'string', `Destination ${d.id}: ${key} must be a string`);
    }
    if (d.latitude !== undefined) assert(Number.isFinite(d.latitude) && d.latitude >= -90 && d.latitude <= 90, `Destination ${d.id}: invalid latitude`);
    if (d.longitude !== undefined) assert(Number.isFinite(d.longitude) && d.longitude >= -180 && d.longitude <= 180, `Destination ${d.id}: invalid longitude`);
    if (d.relatedQuestIds !== undefined) assert(Array.isArray(d.relatedQuestIds) && d.relatedQuestIds.every(id => typeof id === 'string'), `Destination ${d.id}: relatedQuestIds must be strings`);
  }

  const questIds = new Set();
  for (const q of quests) {
    assert(typeof q.id === 'string' && q.id.length > 0, 'Quest is missing an id');
    assert(!questIds.has(q.id), `Duplicate quest id: ${q.id}`);
    questIds.add(q.id);
    for (const key of ['title', 'location', 'description', 'category', 'difficulty', 'duration']) {
      assert(typeof q[key] === 'string', `Quest ${q.id}: ${key} must be a string`);
    }
    assert(typeof q.points === 'number' && Number.isFinite(q.points), `Quest ${q.id}: points must be a finite number`);
    assert(Array.isArray(q.instructions) && q.instructions.every(line => typeof line === 'string'), `Quest ${q.id}: instructions must be strings`);
    if (q.featured !== undefined) assert(typeof q.featured === 'boolean', `Quest ${q.id}: featured must be a boolean`);
    if (q.destinationId !== undefined) assert(destinationIds.has(q.destinationId), `Quest ${q.id}: unknown destinationId ${q.destinationId}`);
  }
}

async function main() {
  const destinations = loadTypeScriptData('src/data/destinations.ts', 'destinations');
  const quests = loadTypeScriptData('src/data/quests.ts', 'sampleQuests');
  validate(destinations, quests);
  console.log(`Validated ${destinations.length} destinations and ${quests.length} quests from bundled source.`);

  if (!APPLY) {
    console.log('Dry run only. No Firebase connection or writes were made.');
    console.log('Review the source records, then rerun with --apply to seed an empty catalog.');
    return;
  }

  const { applicationDefault, initializeApp } = require('firebase-admin/app');
  const { getFirestore } = require('firebase-admin/firestore');
  const app = initializeApp({ credential: applicationDefault(), projectId: PROJECT_ID });
  const db = getFirestore(app);
  for (const collectionName of ['destinations', 'quests']) {
    const existing = await db.collection(collectionName).limit(1).get();
    assert(existing.empty, `Refusing to seed: ${collectionName} is not empty. No documents were written.`);
  }

  const batch = db.batch();
  for (const item of destinations) {
    const { id, ...fields } = item;
    batch.create(db.collection('destinations').doc(id), fields);
  }
  for (const item of quests) {
    const { id, ...fields } = item;
    batch.create(db.collection('quests').doc(id), fields);
  }
  await batch.commit();
  console.log(`Seeded ${destinations.length} destinations and ${quests.length} quests to ${PROJECT_ID}.`);
  await app.delete();
}

main().catch(error => {
  console.error(error.message || error);
  process.exitCode = 1;
});
