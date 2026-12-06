/**
 * THE MASTERS OF HUMAN KNOWLEDGE — Centralized Data Selectors
 * Typed getters for all content collections with caching and memoization
 */

import type {
  Master,
  Book,
  Field,
  ParentField,
  SchoolOfThought,
  Concept,
  Collection,
  SearchResult,
  SearchFilters,
  GraphNode,
  GraphEdge,
  GraphData,
  TimelineEvent,
  EntityType,
  CredibilityTier,
  VerificationStatus,
} from '../types';

// Import loaders
import { getCollection, getEntryBySlug, getCollectionByIds } from '../data/loaders.js';

// ============================================================================
// Cache
// ============================================================================

const cache = new Map<string, any>();

function getCached<T>(key: string, factory: () => Promise<T>): Promise<T> {
  if (cache.has(key)) {
    return cache.get(key);
  }
  const promise = factory();
  cache.set(key, promise);
  return promise;
}

function clearCache(): void {
  cache.clear();
}

// ============================================================================
// Generic Getters
// ============================================================================

export async function getAllMasters(): Promise<Master[]> {
  return getCached('masters:all', () => getCollection('masters'));
}

export async function getAllBooks(): Promise<Book[]> {
  return getCached('books:all', () => getCollection('books'));
}

export async function getAllFields(): Promise<Field[]> {
  return getCached('fields:all', () => getCollection('fields'));
}

export async function getAllParentFields(): Promise<ParentField[]> {
  return getCached('parentFields:all', () => getCollection('parent-fields'));
}

export async function getAllSchools(): Promise<SchoolOfThought[]> {
  return getCached('schools:all', () => getCollection('schools'));
}

export async function getAllConcepts(): Promise<Concept[]> {
  return getCached('concepts:all', () => getCollection('concepts'));
}

export async function getAllCollections(): Promise<Collection[]> {
  return getCached('collections:all', () => getCollection('collections'));
}

// ============================================================================
// Single Entity Getters
// ============================================================================

export async function getMasterById(id: string): Promise<Master | null> {
  const masters = await getAllMasters();
  return masters.find(m => m.id === id) || null;
}

export async function getMasterBySlug(slug: string): Promise<Master | null> {
  return getEntryBySlug('masters', slug);
}

export async function getBookById(id: string): Promise<Book | null> {
  const books = await getAllBooks();
  return books.find(b => b.id === id) || null;
}

export async function getBookBySlug(slug: string): Promise<Book | null> {
  return getEntryBySlug('books', slug);
}

export async function getFieldById(id: string): Promise<Field | null> {
  const fields = await getAllFields();
  return fields.find(f => f.id === id) || null;
}

export async function getFieldBySlug(slug: string): Promise<Field | null> {
  return getEntryBySlug('fields', slug);
}

export async function getParentFieldById(id: string): Promise<ParentField | null> {
  const parentFields = await getAllParentFields();
  return parentFields.find(f => f.id === id) || null;
}

export async function getParentFieldBySlug(slug: string): Promise<ParentField | null> {
  return getEntryBySlug('parent-fields', slug);
}

export async function getSchoolById(id: string): Promise<SchoolOfThought | null> {
  const schools = await getAllSchools();
  return schools.find(s => s.id === id) || null;
}

export async function getSchoolBySlug(slug: string): Promise<SchoolOfThought | null> {
  return getEntryBySlug('schools', slug);
}

export async function getConceptById(id: string): Promise<Concept | null> {
  const concepts = await getAllConcepts();
  return concepts.find(c => c.id === id) || null;
}

export async function getConceptBySlug(slug: string): Promise<Concept | null> {
  return getEntryBySlug('concepts', slug);
}

export async function getCollectionById(id: string): Promise<Collection | null> {
  const collections = await getAllCollections();
  return collections.find(c => c.id === id) || null;
}

export async function getCollectionBySlug(slug: string): Promise<Collection | null> {
  return getEntryBySlug('collections', slug);
}

// ============================================================================
// Relationship Getters
// ============================================================================

export async function getMastersByField(fieldId: string): Promise<Master[]> {
  const masters = await getAllMasters();
  return masters.filter(m => m.fields.includes(fieldId));
}

export async function getMastersBySchool(schoolId: string): Promise<Master[]> {
  const masters = await getAllMasters();
  return masters.filter(m => m.schools.includes(schoolId));
}

export async function getBooksByField(fieldId: string): Promise<Book[]> {
  const books = await getAllBooks();
  return books.filter(b => b.fields.includes(fieldId));
}

export async function getBooksByAuthor(masterId: string): Promise<Book[]> {
  const books = await getAllBooks();
  return books.filter(b => b.authorIds.includes(masterId));
}

export async function getBooksBySchool(schoolId: string): Promise<Book[]> {
  const books = await getAllBooks();
  return books.filter(b => b.schools.includes(schoolId));
}

export async function getSchoolsByField(fieldId: string): Promise<SchoolOfThought[]> {
  const schools = await getAllSchools();
  return schools.filter(s => s.fieldIds.includes(fieldId));
}

export async function getConceptsByField(fieldId: string): Promise<Concept[]> {
  const concepts = await getAllConcepts();
  return concepts.filter(c => c.fieldIds.includes(fieldId));
}

export async function getConceptsBySchool(schoolId: string): Promise<Concept[]> {
  const concepts = await getAllConcepts();
  return concepts.filter(c => c.schoolIds.includes(schoolId));
}

export async function getRelatedEntities(entityId: string, entityType: EntityType, relationshipType?: string): Promise<Array<{ entity: any; relationship: any }>> {
  // This would query the relationships from the entity data
  // For now, return empty array - implement when relationship data is more complete
  return [];
}

// ============================================================================
// Filtered Getters
// ============================================================================

export async function getMastersByCredibilityTier(tier: CredibilityTier): Promise<Master[]> {
  const masters = await getAllMasters();
  return masters.filter(m => m.credibilityTier === tier);
}

export async function getMastersByEra(era: string): Promise<Master[]> {
  const masters = await getAllMasters();
  return masters.filter(m => {
    if (!m.birthDate) return false;
    const year = parseInt(m.birthDate.split('-')[0]);
    if (isNaN(year)) return false;
    
    switch (era) {
      case 'ancient': return year < -500;
      case 'classical': return year >= -500 && year < 500;
      case 'medieval': return year >= 500 && year < 1500;
      case 'renaissance': return year >= 1500 && year < 1700;
      case 'enlightenment': return year >= 1700 && year < 1800;
      case '19th-century': return year >= 1800 && year < 1900;
      case 'early-20th-century': return year >= 1900 && year < 1950;
      case 'mid-20th-century': return year >= 1950 && year < 1980;
      case 'late-20th-century': return year >= 1980 && year < 2000;
      case 'contemporary': return year >= 2000;
      default: return false;
    }
  });
}

export async function getMastersByRegion(region: string): Promise<Master[]> {
  const masters = await getAllMasters();
  return masters.filter(m => 
    m.nationality?.some(n => n.toLowerCase().includes(region.toLowerCase()))
  );
}

export async function getBooksByVerificationStatus(status: VerificationStatus): Promise<Book[]> {
  const books = await getAllBooks();
  return books.filter(b => b.verificationStatus === status);
}

// ============================================================================
// Statistics Getters
// ============================================================================

export async function getEntityCounts(): Promise<Record<EntityType, number>> {
  const [masters, books, fields, parentFields, schools, concepts, collections] = await Promise.all([
    getAllMasters(),
    getAllBooks(),
    getAllFields(),
    getAllParentFields(),
    getAllSchools(),
    getAllConcepts(),
    getAllCollections(),
  ]);

  return {
    master: masters.length,
    book: books.length,
    field: fields.length,
    schoolOfThought: schools.length,
    concept: concepts.length,
    collection: collections.length,
    bookEdition: 0,
    timelineEvent: 0,
  } as Record<EntityType, number>;
}

export async function getFieldStats(fieldId: string): Promise<{
  masterCount: number;
  bookCount: number;
  schoolCount: number;
  conceptCount: number;
}> {
  const [masters, books, schools, concepts] = await Promise.all([
    getMastersByField(fieldId),
    getBooksByField(fieldId),
    getSchoolsByField(fieldId),
    getConceptsByField(fieldId),
  ]);

  return {
    masterCount: masters.length,
    bookCount: books.length,
    schoolCount: schools.length,
    conceptCount: concepts.length,
  };
}

export async function getMasterStats(masterId: string): Promise<{
  bookCount: number;
  fieldCount: number;
  schoolCount: number;
  conceptCount: number;
  relationshipCount: number;
}> {
  const master = await getMasterById(masterId);
  if (!master) {
    return { bookCount: 0, fieldCount: 0, schoolCount: 0, conceptCount: 0, relationshipCount: 0 };
  }

  const books = await getBooksByAuthor(masterId);

  return {
    bookCount: books.length,
    fieldCount: master.fields.length,
    schoolCount: master.schools.length,
    conceptCount: 0, // Would need to aggregate from books
    relationshipCount: master.relationships?.length || 0,
  };
}

// ============================================================================
// Search & Discovery
// ============================================================================

export async function searchEntities(filters: SearchFilters): Promise<SearchResult[]> {
  const [masters, books, fields, schools, concepts, collections] = await Promise.all([
    getAllMasters(),
    getAllBooks(),
    getAllFields(),
    getAllSchools(),
    getAllConcepts(),
    getAllCollections(),
  ]);

  const results: SearchResult[] = [];

  // Search masters
  if (!filters.types || filters.types.includes('master')) {
    for (const m of masters) {
      const matches = matchesQuery(m, filters);
      if (matches) {
        results.push({
          id: m.id,
          type: 'master',
          title: m.name,
          subtitle: m.professions.join(', '),
          description: m.shortDescription,
          slug: m.slug,
          image: m.portraits?.[0]?.url,
          relevanceScore: calculateRelevance(m, filters),
          matchedFields: getMatchedFields(m, filters),
        });
      }
    }
  }

  // Search books
  if (!filters.types || filters.types.includes('book')) {
    for (const b of books) {
      const matches = matchesQuery(b, filters);
      if (matches) {
        results.push({
          id: b.id,
          type: 'book',
          title: b.title,
          subtitle: b.subtitle,
          description: b.overview,
          slug: b.slug,
          image: b.editions?.[0]?.coverImage?.url,
          relevanceScore: calculateRelevance(b, filters),
          matchedFields: getMatchedFields(b, filters),
        });
      }
    }
  }

  // Search fields
  if (!filters.types || filters.types.includes('field')) {
    for (const f of fields) {
      const matches = matchesQuery(f, filters);
      if (matches) {
        results.push({
          id: f.id,
          type: 'field',
          title: f.name,
          subtitle: f.shortName,
          description: f.description,
          slug: f.slug,
          relevanceScore: calculateRelevance(f, filters),
          matchedFields: getMatchedFields(f, filters),
        });
      }
    }
  }

  // Search schools
  if (!filters.types || filters.types.includes('schoolOfThought')) {
    for (const s of schools) {
      const matches = matchesQuery(s, filters);
      if (matches) {
        results.push({
          id: s.id,
          type: 'schoolOfThought',
          title: s.name,
          subtitle: s.shortName,
          description: s.description,
          slug: s.slug,
          relevanceScore: calculateRelevance(s, filters),
          matchedFields: getMatchedFields(s, filters),
        });
      }
    }
  }

  // Search concepts
  if (!filters.types || filters.types.includes('concept')) {
    for (const c of concepts) {
      const matches = matchesQuery(c, filters);
      if (matches) {
        results.push({
          id: c.id,
          type: 'concept',
          title: c.name,
          subtitle: c.shortName,
          description: c.definition,
          slug: c.slug,
          relevanceScore: calculateRelevance(c, filters),
          matchedFields: getMatchedFields(c, filters),
        });
      }
    }
  }

  // Search collections
  if (!filters.types || filters.types.includes('collection')) {
    for (const c of collections) {
      const matches = matchesQuery(c, filters);
      if (matches) {
        results.push({
          id: c.id,
          type: 'collection',
          title: c.title,
          subtitle: c.subtitle,
          description: c.description,
          slug: c.slug,
          relevanceScore: calculateRelevance(c, filters),
          matchedFields: getMatchedFields(c, filters),
        });
      }
    }
  }

  // Sort by relevance
  results.sort((a, b) => b.relevanceScore - a.relevanceScore);

  // Pagination
  const page = filters.page || 1;
  const limit = filters.limit || 20;
  const start = (page - 1) * limit;
  const end = start + limit;

  return results.slice(start, end);
}

function matchesQuery(entity: any, filters: SearchFilters): boolean {
  if (filters.query) {
    const query = filters.query.toLowerCase();
    const searchableText = [
      entity.name,
      entity.title,
      entity.shortDescription,
      entity.description,
      entity.overview,
      entity.definition,
      ...(entity.professions || []),
      ...(entity.fields || []),
      ...(entity.schools || []),
      ...(entity.genres || []),
      ...(entity.tags || []),
    ].join(' ').toLowerCase();

    if (!searchableText.includes(query)) {
      return false;
    }
  }

  if (filters.fields && filters.fields.length > 0) {
    const entityFields = entity.fields || entity.fieldIds || [];
    if (!filters.fields.some(f => entityFields.includes(f))) {
      return false;
    }
  }

  if (filters.schools && filters.schools.length > 0) {
    const entitySchools = entity.schools || entity.schoolIds || [];
    if (!filters.schools.some(s => entitySchools.includes(s))) {
      return false;
    }
  }

  if (filters.verificationStatus && filters.verificationStatus.length > 0) {
    if (!filters.verificationStatus.includes(entity.verificationStatus)) {
      return false;
    }
  }

  if (filters.credibilityTier && filters.credibilityTier.length > 0) {
    if (!filters.credibilityTier.includes(entity.credibilityTier)) {
      return false;
    }
  }

  return true;
}

function calculateRelevance(entity: any, filters: SearchFilters): number {
  let score = 0;
  
  if (filters.query) {
    const query = filters.query.toLowerCase();
    const name = (entity.name || entity.title || '').toLowerCase();
    const desc = (entity.shortDescription || entity.description || entity.overview || '').toLowerCase();
    
    if (name === query) score += 100;
    else if (name.startsWith(query)) score += 50;
    else if (name.includes(query)) score += 25;
    
    if (desc.includes(query)) score += 10;
  }

  // Boost verified entities
  if (entity.verificationStatus === 'verified') score += 5;
  
  // Boost foundational thinkers
  if (entity.credibilityTier === 'foundational-thinker') score += 10;
  else if (entity.credibilityTier === 'academic-researcher') score += 5;

  return score;
}

function getMatchedFields(entity: any, filters: SearchFilters): string[] {
  const matched: string[] = [];
  
  if (filters.query) {
    const query = filters.query.toLowerCase();
    const fieldsToCheck = [
      { field: 'name', value: entity.name },
      { field: 'title', value: entity.title },
      { field: 'description', value: entity.shortDescription || entity.description || entity.overview },
      { field: 'definition', value: entity.definition },
    ];
    
    for (const { field, value } of fieldsToCheck) {
      if (value && value.toLowerCase().includes(query)) {
        matched.push(field);
      }
    }
  }
  
  return matched;
}

// ============================================================================
// Knowledge Graph
// ============================================================================

export async function getGraphData(filters?: { nodeTypes?: EntityType[]; centerNodeId?: string; depth?: number }): Promise<GraphData> {
  const [masters, books, fields, schools, concepts] = await Promise.all([
    getAllMasters(),
    getAllBooks(),
    getAllFields(),
    getAllSchools(),
    getAllConcepts(),
  ]);

  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  const nodeIds = new Set<string>();

  // Add master nodes
  for (const m of masters) {
    const id = `master-${m.slug}`;
    nodeIds.add(id);
    nodes.push({
      id,
      type: 'master',
      label: m.name,
      subtitle: m.professions[0],
      image: m.portraits?.[0]?.url,
      color: '#b8860b',
      size: 35,
      data: { ...m, entityType: 'master' },
    });
  }

  // Add book nodes
  for (const b of books) {
    const id = `book-${b.slug}`;
    nodeIds.add(id);
    nodes.push({
      id,
      type: 'book',
      label: b.title,
      subtitle: b.authorIds.slice(0, 2).join(', '),
      image: b.editions?.[0]?.coverImage?.url,
      color: '#3d3d3d',
      size: 30,
      data: { ...b, entityType: 'book' },
    });
  }

  // Add field nodes
  for (const f of fields) {
    const id = `field-${f.slug}`;
    nodeIds.add(id);
    nodes.push({
      id,
      type: 'field',
      label: f.name,
      subtitle: f.shortName,
      color: '#e8dcc8',
      size: 40,
      data: { ...f, entityType: 'field' },
    });
  }

  // Add school nodes
  for (const s of schools) {
    const id = `school-${s.slug}`;
    nodeIds.add(id);
    nodes.push({
      id,
      type: 'schoolOfThought',
      label: s.name,
      subtitle: s.shortName,
      color: '#8b7355',
      size: 35,
      data: { ...s, entityType: 'schoolOfThought' },
    });
  }

  // Add concept nodes
  for (const c of concepts) {
    const id = `concept-${c.slug}`;
    nodeIds.add(id);
    nodes.push({
      id,
      type: 'concept',
      label: c.name,
      subtitle: c.shortName,
      color: '#f5f2ed',
      size: 25,
      data: { ...c, entityType: 'concept' },
    });
  }

  // Add edges - Master -> Field
  for (const m of masters) {
    for (const fid of m.fields) {
      const field = fields.find(f => f.id === fid);
      if (field) edges.push({ id: `e-${m.slug}-${field.slug}`, source: `master-${m.slug}`, target: `field-${field.slug}`, relationshipType: 'master-field', weight: 1 });
    }
  }

  // Master -> School
  for (const m of masters) {
    for (const sid of m.schools) {
      const school = schools.find(s => s.id === sid);
      if (school) edges.push({ id: `e-${m.slug}-${school.slug}`, source: `master-${m.slug}`, target: `school-${school.slug}`, relationshipType: 'master-school', weight: 1 });
    }
  }

  // Master -> Book (author)
  for (const m of masters) {
    for (const bid of (m.books || [])) {
      const book = books.find(b => b.id === bid);
      if (book) edges.push({ id: `e-${m.slug}-${book.slug}`, source: `master-${m.slug}`, target: `book-${book.slug}`, relationshipType: 'authored', weight: 2 });
    }
  }

  // Master -> Master (relationships)
  for (const m of masters) {
    for (const rel of (m.relationships || [])) {
      if (rel.targetType === 'master') {
        const target = masters.find(m2 => m2.id === rel.targetId);
        if (target) {
          edges.push({
            id: `e-${m.slug}-${target.slug}-${rel.relationshipType}`,
            source: `master-${m.slug}`,
            target: `master-${target.slug}`,
            relationshipType: rel.relationshipType,
            label: rel.relationshipType.replace('-', ' '),
            weight: 1.5,
          });
        }
      }
    }
  }

  // Book -> Field
  for (const b of books) {
    for (const fid of b.fields) {
      const field = fields.find(f => f.id === fid);
      if (field) edges.push({ id: `e-${b.slug}-${field.slug}`, source: `book-${b.slug}`, target: `field-${field.slug}`, relationshipType: 'book-field', weight: 1 });
    }
  }

  // Book -> School
  for (const b of books) {
    for (const sid of b.schools) {
      const school = schools.find(s => s.id === sid);
      if (school) edges.push({ id: `e-${b.slug}-${school.slug}`, source: `book-${b.slug}`, target: `school-${school.slug}`, relationshipType: 'book-school', weight: 1 });
    }
  }

  // Book -> Concept
  for (const b of books) {
    for (const cid of (b.concepts || [])) {
      const concept = concepts.find(c => c.id === cid);
      if (concept) edges.push({ id: `e-${b.slug}-${concept.slug}`, source: `book-${b.slug}`, target: `concept-${concept.slug}`, relationshipType: 'book-concept', weight: 1 });
    }
  }

  // Book -> Related Book
  for (const b of books) {
    for (const rid of b.relatedBookIds || []) {
      const book = books.find(b2 => b2.id === rid);
      if (book) edges.push({ id: `e-${b.slug}-${book.slug}-related`, source: `book-${b.slug}`, target: `book-${book.slug}`, relationshipType: 'related', weight: 1 });
    }
  }

  // Concept -> Field
  for (const c of concepts) {
    for (const fid of (c.fieldIds || [])) {
      const field = fields.find(f => f.id === fid);
      if (field) edges.push({ id: `e-${c.slug}-${field.slug}`, source: `concept-${c.slug}`, target: `field-${field.slug}`, relationshipType: 'concept-field', weight: 1 });
    }
  }

  // Concept -> School
  for (const c of concepts) {
    for (const sid of (c.schoolIds || [])) {
      const school = schools.find(s => s.id === sid);
      if (school) edges.push({ id: `e-${c.slug}-${school.slug}`, source: `concept-${c.slug}`, target: `school-${school.slug}`, relationshipType: 'concept-school', weight: 1 });
    }
  }

  // School -> Field
  for (const s of schools) {
    for (const fid of (s.fieldIds || [])) {
      const field = fields.find(f => f.id === fid);
      if (field) edges.push({ id: `e-${s.slug}-${field.slug}`, source: `school-${s.slug}`, target: `field-${field.slug}`, relationshipType: 'school-field', weight: 1 });
    }
  }

  // Filter by node types if specified
  let filteredNodes = nodes;
  let filteredEdges = edges;

  if (filters?.nodeTypes && filters.nodeTypes.length > 0) {
    const allowedTypes = new Set(filters.nodeTypes);
    filteredNodes = nodes.filter(n => allowedTypes.has(n.type));
    const allowedNodeIds = new Set(filteredNodes.map(n => n.id));
    filteredEdges = edges.filter(e => allowedNodeIds.has(e.source) && allowedNodeIds.has(e.target));
  }

  // Filter by center node and depth if specified
  if (filters?.centerNodeId && filters?.depth && filters.depth > 0) {
    const centerNode = filteredNodes.find(n => n.id === filters.centerNodeId);
    if (centerNode) {
      const reachableNodes = new Set<string>([centerNode.id]);
      let currentLevel = [centerNode.id];
      
      for (let d = 0; d < filters.depth; d++) {
        const nextLevel: string[] = [];
        for (const edge of filteredEdges) {
          if (currentLevel.includes(edge.source) && !reachableNodes.has(edge.target)) {
            reachableNodes.add(edge.target);
            nextLevel.push(edge.target);
          }
          if (currentLevel.includes(edge.target) && !reachableNodes.has(edge.source)) {
            reachableNodes.add(edge.source);
            nextLevel.push(edge.source);
          }
        }
        currentLevel = nextLevel;
        if (currentLevel.length === 0) break;
      }
      
      filteredNodes = filteredNodes.filter(n => reachableNodes.has(n.id));
      filteredEdges = filteredEdges.filter(e => reachableNodes.has(e.source) && reachableNodes.has(e.target));
    }
  }

  return { nodes: filteredNodes, edges: filteredEdges };
}

// ============================================================================
// Timeline
// ============================================================================

export async function getTimelineEvents(): Promise<TimelineEvent[]> {
  const [masters, books, schools, fields] = await Promise.all([
    getAllMasters(),
    getAllBooks(),
    getAllSchools(),
    getAllFields(),
  ]);

  const events: TimelineEvent[] = [];

  // Master births and deaths
  for (const m of masters) {
    if (m.birthDate) {
      const year = parseYear(m.birthDate);
      if (year !== null) {
        events.push({
          date: m.birthDate,
          year,
          type: 'birth',
          title: `${m.name} born`,
          entityType: 'master',
          entitySlug: m.slug,
          entityName: m.name,
          fieldIds: m.fields,
        });
      }
    }
    if (m.deathDate) {
      const year = parseYear(m.deathDate);
      if (year !== null) {
        events.push({
          date: m.deathDate,
          year,
          type: 'death',
          title: `${m.name} died`,
          entityType: 'master',
          entitySlug: m.slug,
          entityName: m.name,
          fieldIds: m.fields,
        });
      }
    }
  }

  // Book publications
  for (const b of books) {
    events.push({
      date: `${b.publicationYear}-01-01`,
      year: b.publicationYear,
      type: 'publication',
      title: `"${b.title}" published`,
      description: `by ${b.authorIds.slice(0, 2).join(', ')}`,
      entityType: 'book',
      entitySlug: b.slug,
      entityName: b.title,
      fieldIds: b.fields,
    });
  }

  // School foundings
  for (const s of schools) {
    const schoolMasters = masters.filter(m => s.majorThinkerIds.includes(m.id));
    if (schoolMasters.length > 0) {
      const earliestBirth = Math.min(...schoolMasters.map(m => parseYear(m.birthDate) || 9999));
      if (earliestBirth < 9999) {
        events.push({
          date: `${earliestBirth}-01-01`,
          year: earliestBirth,
          type: 'founding',
          title: `${s.name} founded`,
          entityType: 'schoolOfThought',
          entitySlug: s.slug,
          entityName: s.name,
          fieldIds: s.fieldIds,
        });
      }
    }
  }

  // Sort by year
  events.sort((a, b) => a.year - b.year);

  return events;
}

export function parseYear(dateString: string | undefined): number | null {
  if (!dateString) return null;
  
  // Handle various date formats
  // ISO: "2024-01-01", "1900-05-06"
  // Year only: "1900", "-400"
  // Century: "5th-century", "6th-century"
  
  const yearMatch = dateString.match(/^(-?\d+)/);
  if (yearMatch) {
    const year = parseInt(yearMatch[1]);
    if (!isNaN(year)) return year;
  }
  
  // Handle "5th-century" format
  const centuryMatch = dateString.match(/(\d+)(?:st|nd|rd|th)-century/i);
  if (centuryMatch) {
    const century = parseInt(centuryMatch[1]);
    // Approximate: 5th century = 400-500 CE, -5th century = -500 to -400 BCE
    const isBCE = dateString.startsWith('-') || dateString.includes('BCE') || dateString.includes('B.C.');
    return isBCE ? -century * 100 + 50 : century * 100 - 50;
  }
  
  return null;
}

// Correct century calculation
export function getCentury(year: number): number {
  // For BCE years: -470 -> -5 (5th century BCE)
  // For CE years: 1900 -> 19 (19th century), 2000 -> 20 (20th century), 2024 -> 21 (21st century)
  if (year <= 0) {
    // BCE: year -470 -> century -5 (5th century BCE)
    return Math.ceil(year / 100);
  } else {
    // CE: year 1-100 -> century 1, 101-200 -> century 2, etc.
    return Math.floor((year - 1) / 100) + 1;
  }
}

export function formatCenturyLabel(century: number): string {
  if (century < 0) {
    return `${Math.abs(century)}th Century BCE`;
  } else if (century === 0) {
    return '1st Century CE';
  } else {
    return `${century}th Century`;
  }
}

export async function getEventsByCentury(): Promise<Map<number, TimelineEvent[]>> {
  const events = await getTimelineEvents();
  const eventsByCentury = new Map<number, TimelineEvent[]>();
  
  for (const e of events) {
    const century = getCentury(e.year);
    if (!eventsByCentury.has(century)) eventsByCentury.set(century, []);
    eventsByCentury.get(century)!.push(e);
  }
  
  return eventsByCentury;
}

// ============================================================================
// Utility
// ============================================================================

export function invalidateCache(): void {
  clearCache();
}