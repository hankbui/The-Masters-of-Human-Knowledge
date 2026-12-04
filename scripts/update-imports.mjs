/**
 * Update imports and data access patterns from content collections to JSON loaders
 */

import fs from 'fs';
import path from 'path';

const PAGES_DIR = path.join(process.cwd(), 'src/pages');

function updateFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf-8');
  let changed = false;

  // Replace import from astro:content to loaders
  if (content.includes("from 'astro:content'")) {
    content = content.replace(
      "from 'astro:content'",
      "from '../data/loaders.js'"
    );
    changed = true;
  }

  // Replace f.data. with f. (for array items)
  // This is tricky - we need to be careful not to break other things
  // Let's do a more targeted replacement for common patterns
  
  // Replace .data. with . for common properties
  const dataPatterns = [
    { from: 'f.data.', to: 'f.' },
    { from: 'b.data.', to: 'b.' },
    { from: 'm.data.', to: 'm.' },
    { from: 's.data.', to: 's.' },
    { from: 'c.data.', to: 'c.' },
    { from: 'field.data.', to: 'field.' },
    { from: 'master.data.', to: 'master.' },
    { from: 'book.data.', to: 'book.' },
    { from: 'school.data.', to: 'school.' },
    { from: 'concept.data.', to: 'concept.' },
    { from: 'collection.data.', to: 'collection.' },
    { from: 'item.data.', to: 'item.' },
    { from: 'entity.data.', to: 'entity.' },
    { from: 'book.data', to: 'book' },
    { from: 'master.data', to: 'master' },
    { from: 'field.data', to: 'field' },
    { from: 'school.data', to: 'school' },
    { from: 'concept.data', to: 'concept' },
    { from: 'collection.data', to: 'collection' },
  ];

  for (const pattern of dataPatterns) {
    if (content.includes(pattern.from)) {
      content = content.replace(new RegExp(pattern.from.replace('.', '\\.'), 'g'), pattern.to);
      changed = true;
    }
  }

  if (changed) {
    fs.writeFileSync(filePath, content);
    console.log(`Updated: ${path.relative(process.cwd(), filePath)}`);
  }
}

function walkDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      walkDir(fullPath);
    } else if (file.endsWith('.astro')) {
      updateFile(fullPath);
    }
  }
}

walkDir(PAGES_DIR);
console.log('Done!');