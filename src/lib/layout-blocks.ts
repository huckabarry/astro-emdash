import type { PortableTextBlock } from "emdash";
export type LayoutBlock = { _type: string; _version: number; _key: string; heading?: string; count?: number; body?: PortableTextBlock[] };
export const defaultHomeBlocks: LayoutBlock[] = [
  {_type:"field_notes",_version:1,_key:"home-field-notes",heading:"Field Notes",count:6},
  {_type:"latest_track",_version:1,_key:"home-latest-track",heading:"Latest Track"},
];
export function readLayout(data: unknown): LayoutBlock[] {
  if (!data || typeof data !== "object" || !("layout" in data)) return [];
  return Array.isArray(data.layout) ? data.layout.filter((item): item is LayoutBlock => Boolean(item && typeof item === "object" && typeof item._type === "string" && typeof item._key === "string" && Number.isInteger(item._version))) : [];
}
