/**
 * THE MASTERS OF HUMAN KNOWLEDGE — Core Type Definitions
 * Normalized, interconnected content model for knowledge infrastructure
 */

// ============================================================================
// Base Types
// ============================================================================

export type EntityType =
  | 'master'
  | 'book'
  | 'bookEdition'
  | 'field'
  | 'schoolOfThought'
  | 'concept'
  | 'collection'
  | 'timelineEvent';

export type VerificationStatus =
  | 'verified'
  | 'scholarly-interpretation'
  | 'editorial-opinion'
  | 'disputed'
  | 'estimated'
  | 'unknown';

export type CredibilityTier =
  | 'foundational-thinker'
  | 'academic-researcher'
  | 'practical-master'
  | 'popular-thought-leader';

export type RelationshipType =
  | 'teacher-of'
  | 'student-of'
  | 'influenced-by'
  | 'influenced'
  | 'collaborator-with'
  | 'contemporary-of'
  | 'rival-of'
  | 'critic-of'
  | 'founder-of'
  | 'member-of'
  | 'associated-with'
  | 'developed-from'
  | 'reacts-against'
  | 'synthesizes'
  | 'extends';

export type SalesDataType =
  | 'reported_copies_sold'
  | 'estimated_copies_sold'
  | 'copies_printed'
  | 'copies_distributed'
  | 'publisher_reported_sales'
  | 'unknown';

export type BookRole = 'author' | 'co-author' | 'editor' | 'translator' | 'contributor' | 'foreword-by';

export type Era =
  | 'ancient'
  | 'classical'
  | 'medieval'
  | 'renaissance'
  | 'enlightenment'
  | '19th-century'
  | 'early-20th-century'
  | 'mid-20th-century'
  | 'late-20th-century'
  | 'contemporary';

export type Region =
  | 'western-europe'
  | 'eastern-europe'
  | 'north-america'
  | 'latin-america'
  | 'east-asia'
  | 'south-asia'
  | 'middle-east'
  | 'africa'
  | 'oceania'
  | 'global';

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

// ============================================================================
// Core Entity Interfaces
// ============================================================================

export interface BaseEntity {
  id: string;
  slug: string;
  type: EntityType;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface SourceRef {
  id: string;
  title: string;
  type: 'book' | 'journal' | 'website' | 'interview' | 'documentary' | 'lecture' | 'archive' | 'other';
  authors?: string[];
  publisher?: string;
  year?: number;
  url?: string;
  doi?: string;
  isbn?: string;
  pages?: string;
  note?: string;
  verifiedAt: string;
}

export interface TypedRelationship {
  targetId: string;
  targetType: EntityType;
  relationshipType: RelationshipType;
  description?: string;
  sources: SourceRef[];
  confidence: number; // 0-1
  verifiedAt: string;
}

// ============================================================================
// Master (Thinker/Person)
// ============================================================================

export interface Master extends BaseEntity {
  type: 'master';
  name: string;
  alternativeNames?: string[];
  birthDate?: string; // ISO 8601 or year only
  deathDate?: string;
  birthPlace?: string;
  deathPlace?: string;
  nationality?: string[];
  professions: string[];
  fields: string[]; // field IDs
  schools: string[]; // school IDs
  credibilityTier: CredibilityTier;
  shortDescription: string;
  biography?: Biography;
  coreIdeas: CoreIdea[];
  books: string[]; // book IDs (authored)
  relationships: TypedRelationship[];
  timeline: TimelineEvent[];
  lecturesAndResources: MediaAsset[];
  portraits: MediaAsset[];
  sources: SourceRef[];
  verificationStatus: VerificationStatus;
  tags?: string[];
}

export interface Biography {
  earlyLife?: string;
  education?: string;
  career?: string;
  majorAchievements?: string[];
  historicalContext?: string;
  intellectualDevelopment?: string;
}

export interface CoreIdea {
  id: string;
  name: string;
  description: string;
  conceptIds?: string[]; // linked concept IDs
  sources: SourceRef[];
  verificationStatus: VerificationStatus;
}

export interface TimelineEvent {
  id: string;
  date: string; // ISO 8601 or year
  datePrecision: 'year' | 'month' | 'day';
  type: 'birth' | 'death' | 'education' | 'publication' | 'career' | 'award' | 'event' | 'discovery';
  title: string;
  description?: string;
  relatedEntityIds?: string[];
  sources: SourceRef[];
}

export interface MediaAsset {
  id: string;
  type: 'image' | 'video' | 'audio' | 'document';
  url: string;
  alt?: string;
  caption?: string;
  credit?: string;
  license?: string;
  width?: number;
  height?: number;
  format?: string;
  isPrimary?: boolean;
}

// ============================================================================
// Book
// ============================================================================

export interface Book extends BaseEntity {
  type: 'book';
  title: string;
  subtitle?: string;
  authorIds: string[]; // master IDs
  authorRoles: Record<string, BookRole>; // masterId -> role
  publicationYear: number;
  originalLanguage: string;
  publisher?: string;
  genres: string[];
  fields: string[]; // field IDs
  schools: string[]; // school IDs
  concepts: string[]; // concept IDs
  editions: BookEdition[];
  salesRecords: BookSalesRecord[];
  overview?: string;
  detailedSummary?: string;
  keyLessons?: string[];
  keyConcepts?: string[];
  tableOfContents?: TableOfContentsEntry[];
  historicalContext?: string;
  relatedBookIds?: string[];
  relatedMasterIds?: string[];
  relatedSchoolIds?: string[];
  collections?: string[]; // collection IDs
  sources: SourceRef[];
  verificationStatus: VerificationStatus;
  tags?: string[];
}

export interface BookEdition extends BaseEntity {
  type: 'bookEdition';
  bookId: string;
  isbn13?: string;
  isbn10?: string;
  publisher: string;
  publicationYear: number;
  language: string;
  format: 'hardcover' | 'paperback' | 'ebook' | 'audiobook' | 'other';
  pages?: number;
  dimensions?: string;
  coverImage?: MediaAsset;
  isPrimaryEdition: boolean;
  price?: string;
  availability?: string;
}

export interface BookSalesRecord {
  id: string;
  bookId: string;
  editionId?: string;
  value: number;
  operator: 'exact' | 'at_least' | 'at_most' | 'approximately';
  type: SalesDataType;
  originalStatement: string;
  sourceUrl?: string;
  sourcePublisher?: string;
  sourceOrganization?: string;
  reportDate: string;
  verifiedAt: string;
  notes?: string;
}

export interface TableOfContentsEntry {
  number?: string;
  title: string;
  page?: number;
  subsections?: TableOfContentsEntry[];
}

// ============================================================================
// Field of Knowledge
// ============================================================================

export interface Field extends BaseEntity {
  type: 'field';
  name: string;
  shortName?: string;
  description: string;
  longDescription?: string;
  historicalBackground?: string;
  developmentTimeline?: TimelineEvent[];
  parentFieldId?: string;
  childFieldIds: string[];
  schoolIds: string[];
  featuredMasterIds: string[];
  masterIds: string[];
  bookIds: string[];
  relatedFieldIds: string[];
  recommendedReadingPathIds: string[];
  icon?: string;
  illustration?: MediaAsset;
  sources: SourceRef[];
  verificationStatus: VerificationStatus;
}

// ============================================================================
// School of Thought
// ============================================================================

export interface SchoolOfThought extends BaseEntity {
  type: 'schoolOfThought';
  name: string;
  shortName?: string;
  description: string;
  longDescription?: string;
  origins?: string;
  historicalDevelopment?: string;
  fieldIds: string[];
  founderIds: string[];
  majorThinkerIds: string[];
  corePrinciples: CorePrinciple[];
  keyConceptIds: string[];
  importantPublicationIds: string[];
  relatedConceptIds: string[];
  criticism?: string;
  competingSchoolIds: string[];
  sources: SourceRef[];
  verificationStatus: VerificationStatus;
}

export interface CorePrinciple {
  id: string;
  name: string;
  description: string;
  sources: SourceRef[];
}

// ============================================================================
// Concept / Idea
// ============================================================================

export interface Concept extends BaseEntity {
  type: 'concept';
  name: string;
  shortName?: string;
  definition: string;
  detailedExplanation?: string;
  fieldIds: string[];
  schoolIds: string[];
  masterIds: string[];
  bookIds: string[];
  relatedConceptIds: string[];
  historicalDevelopment?: string;
  criticism?: string;
  sources: SourceRef[];
  verificationStatus: VerificationStatus;
}

// ============================================================================
// Collection / Reading Path
// ============================================================================

export interface Collection extends BaseEntity {
  type: 'collection';
  title: string;
  subtitle?: string;
  description: string;
  curator?: string;
  selectionCriteria: string;
  bookIds: string[]; // ordered
  readingOrder: ReadingOrderEntry[];
  difficultyLevel: DifficultyLevel;
  estimatedReadingTimeHours?: number;
  prerequisites?: string[];
  learningObjectives: string[];
  fieldIds: string[];
  schoolIds?: string[];
  tags?: string[];
  sources: SourceRef[];
  verificationStatus: VerificationStatus;
}

export interface ReadingOrderEntry {
  bookId: string;
  order: number;
  reason?: string;
  isOptional?: boolean;
  estimatedTimeHours?: number;
}

// ============================================================================
// Search & Discovery
// ============================================================================

export interface SearchResult {
  id: string;
  type: EntityType;
  title: string;
  subtitle?: string;
  description?: string;
  slug: string;
  image?: string;
  relevanceScore: number;
  matchedFields: string[];
  highlights?: Record<string, string[]>;
}

export interface SearchFilters {
  query?: string;
  types?: EntityType[];
  fields?: string[];
  schools?: string[];
  eras?: Era[];
  regions?: Region[];
  centuries?: string[];
  languages?: string[];
  verificationStatus?: VerificationStatus[];
  credibilityTier?: CredibilityTier[];
  hasSalesData?: boolean;
  sortBy?: 'relevance' | 'alphabetical' | 'chronological' | 'popularity' | 'recent';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface FilterOption {
  value: string;
  label: string;
  count: number;
}

// ============================================================================
// Knowledge Graph
// ============================================================================

export interface GraphNode {
  id: string;
  type: EntityType;
  label: string;
  subtitle?: string;
  image?: string;
  color?: string;
  size?: number;
  x?: number;
  y?: number;
  data: Record<string, unknown>;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  relationshipType: RelationshipType;
  label?: string;
  weight?: number;
  color?: string;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface GraphFilters {
  nodeTypes?: EntityType[];
  edgeTypes?: RelationshipType[];
  centerNodeId?: string;
  depth?: number;
  layout?: 'force' | 'hierarchical' | 'circular' | 'grid';
}

// ============================================================================
// UI State
// ============================================================================

export type Theme = 'light' | 'dark' | 'system';

export interface ViewState {
  theme: Theme;
  sidebarOpen: boolean;
  searchOpen: boolean;
  currentPath: string;
}

export interface PaginationState {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// ============================================================================
// API / Content Loading
// ============================================================================

export interface ContentCollectionConfig {
  collections: string[];
  basePath: string;
}

export interface BuildTimeData {
  masters: Master[];
  books: Book[];
  fields: Field[];
  schools: SchoolOfThought[];
  concepts: Concept[];
  collections: Collection[];
  searchIndex: SearchIndexEntry[];
}

export interface SearchIndexEntry {
  id: string;
  type: EntityType;
  title: string;
  content: string;
  slug: string;
  fields: string[];
  tags: string[];
}