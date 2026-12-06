/**
 * THE MASTERS OF HUMAN KNOWLEDGE — Data Loaders
 * JSON-based data loading with fs fallback
 */

import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'src/data/json');

function loadJSON(filename) {
  const filePath = path.join(DATA_DIR, filename);
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  }
  return [];
}

const collectionMap = {
  books: loadJSON('books.json'),
  masters: loadJSON('masters.json'),
  fields: loadJSON('fields.json'),
  'parent-fields': loadJSON('parent-fields.json'),
  schools: loadJSON('schools.json'),
  concepts: loadJSON('concepts.json'),
  collections: loadJSON('collections.json'),
};

console.log('Loaded collections:', Object.keys(collectionMap).map(k => `${k}: ${collectionMap[k].length}`));

export async function getCollection(collectionName) {
  return collectionMap[collectionName] || [];
}

export async function getEntryBySlug(collectionName, slug) {
  const items = collectionMap[collectionName] || [];
  return items.find(item => item.slug === slug) || null;
}

export async function getCollectionByIds(collectionName, ids) {
  const items = collectionMap[collectionName] || [];
  const idSet = new Set(ids);
  return items.filter(item => idSet.has(item.id));
}