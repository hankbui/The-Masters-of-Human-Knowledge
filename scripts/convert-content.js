/**
 * Convert MDX content files to JSON for reliable data loading
 */

const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');

const CONTENT_DIR = path.join(process.cwd(), 'content');
const OUTPUT_DIR = path.join(process.cwd(), 'src/data/json');

const collections = ['books', 'masters', 'fields', 'schools', 'concepts', 'collections'];

function convertCollection(collectionName) {
  const collectionDir = path.join(CONTENT_DIR, collectionName);
  const outputFile = path.join(OUTPUT_DIR, `${collectionName}.json`);
  
  if (!fs.existsSync(collectionDir)) {
    console.log(`Collection ${collectionName} directory does not exist`);
    return;
  }

  const files = fs.readdirSync(collectionDir).filter(f => f.endsWith('.mdx') || f.endsWith('.md'));
  const items = [];

  for (const file of files) {
    const filePath = path.join(collectionDir, file);
    const content = fs.readFileSync(filePath, 'utf-8');
    const { data, content: body } = matter(content);
    
    // Add body content to data
    data.body = body;
    
    items.push(data);
  }

  fs.writeFileSync(outputFile, JSON.stringify(items, null, 2));
  console.log(`Converted ${collectionName}: ${items.length} items -> ${outputFile}`);
}

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

for (const collection of collections) {
  convertCollection(collection);
}

console.log('Done!');