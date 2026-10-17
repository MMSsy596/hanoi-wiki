export type Kind = "activity" | "game" | "song" | "venue";
export type Space = "indoor" | "outdoor" | "either";
export interface Source {
  label: string;
  url: string;
  checked: string;
  scope: string;
}
export interface Entry {
  id: string;
  kind: Kind;
  title: string;
  summary: string;
  topic: string;
  categoryIds?: string[];
  availability?: "seasonal";
  tags: string[];
  emoji: string;
  color: string;
  people: [number, number];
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
  sources: Source[];
  updated: string;
}
export interface Context {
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
}
