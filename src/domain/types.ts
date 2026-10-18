export type Kind = "activity" | "game" | "song" | "venue";
export type Space = "indoor" | "outdoor" | "either";
export interface GeoVerification {
  venueId: string;
  point: [number, number];
  status: 'candidate' | 'review_required' | 'verified' | 'rejected';
  pointType: 'entrance' | 'specific_poi' | 'address_point' | 'building' | 'area_centroid';
  method: 'on_site' | 'operator_location' | 'official_map' | 'osm_candidate' | 'geocoded_address';
  precisionMeters: number | null;
  evidence: {url: string; checkedAt: string; supports: 'exact_point' | 'address' | 'entrance' | 'building'; note?: string}[];
  reviewedAt?: string;
  reviewer?: string;
  reviewNotes?: string;
  reviewAfterDays: number;
}
export interface Source {
  label: string;
  url: string;
  checked: string;
  scope: string;
  evidence?: SourceEvidence;
}
export interface SourceEvidence {
  sourceType: "official" | "operator" | "directory" | "editorial" | "firsthand";
  checkedAt: string;
  supportsFacts: (
    | "name"
    | "address"
    | "service"
    | "price"
    | "hours"
    | "geo"
    | "capacity"
  )[];
  verification: "unknown" | "sourced" | "directly_confirmed";
  reviewAfterDays: number;
}
export interface LegacyWikiFields {
  id: string;
  title: string;
  summary: string;
  topic: string;
  categoryIds?: string[];
  availability?: "seasonal";
  tags: string[];
  emoji: string;
  color: string;
  people: [number, number];
  suggestedGroupSize?: [number, number];
  verifiedCapacity?: number | null;
  pointQuality?: "neighborhood" | "address";
  precisionMeters?: number;
  parentVenueId?: string;
  difficulty?: "unknown";
  duration: number;
  cost: [number, number] | null;
  space: Space;
  minAge: number;
  status: "published" | "draft" | "closed";
  steps: string[];
  tips: string[];
  props?: string[];
  artist?: string;
  era?: string;
  mode?: string;
  area?: string;
  address?: string;
  point?: [number, number];
  geoQuality?: "approximate" | "verified";
  geoVerification?: GeoVerification;
  buildingPoint?: [number,number];
  sources: Source[];
  updated: string;
}
// Dạng phẳng chỉ dùng làm adapter hiển thị/import v1, không phải mô hình nghiệp vụ mới.
export type Entry = LegacyWikiFields & { kind: Kind };
export type WikiBase = Pick<
  LegacyWikiFields,
  | "id"
  | "title"
  | "summary"
  | "topic"
  | "tags"
  | "emoji"
  | "color"
  | "status"
  | "sources"
  | "updated"
  | "categoryIds"
>;
export interface SongEntry extends WikiBase {
  kind: "song";
  artist: string;
  era: string;
  mode: string;
  difficulty: "unknown";
  estimatedMinutes: number;
}
export interface GameEntry extends WikiBase {
  kind: "game";
  groupSize: [number, number];
  estimatedMinutes: number;
  budgetPerPerson: [number, number] | null;
  space: Space;
  minAge: number;
  instructions: string[];
  tips: string[];
  props: string[];
}
export interface ActivityEntry extends WikiBase {
  kind: "activity";
  groupSize: [number, number];
  estimatedMinutes: number;
  budgetPerPerson: [number, number] | null;
  space: Space;
  minAge: number;
  instructions: string[];
  tips: string[];
}
export interface VenueEntry extends WikiBase {
  geoVerification?: GeoVerification;
  buildingPoint?: [number,number];
  kind: "venue";
  address: string;
  area: string;
  suggestedGroupSize: [number, number];
  verifiedCapacity: number | null;
  categoryIds: string[];
  point?: [number, number];
  geoQuality: "approximate" | "verified";
  pointQuality: "neighborhood" | "address";
  precisionMeters?: number;
  parentVenueId?: string;
  availability?: "seasonal";
  suggestedMinutes: number;
  pricePerPerson: [number, number] | null;
  space: Space;
  minAge: number;
  tips: string[];
}
export type WikiEntry = SongEntry | GameEntry | ActivityEntry | VenueEntry;
export interface VenueBuilding {
  id: string;
  title: string;
  address: string;
}
export interface Context {
  budgetMode?:'group'|'per_person';
  exploreUnknownCapacity?: boolean;
  categoryId?: string;
  people: number;
  budget: number;
  minutes: number;
  area: string;
  space: "any" | Space;
  mood: string;
  kind: "any" | Kind;
  age: number;
  strictBudget: boolean;
  origin?: [number, number];
  radius?: number;
}
export interface Stop {
  id: string;
  entryId: string;
  title: string;
  start: number;
  duration: number;
  cost: [number, number] | null;
  note: string;
}
export interface Plan {
  version: 1;
  title: string;
  date: string;
  people: number;
  stops: Stop[];
  constraints?: {
    budgetPerPerson?: number;
    bufferMinutes?: number;
    minutes?: number;
  };
}
