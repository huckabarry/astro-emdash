export type ActivityData = Record<string, unknown>;
export const activityCollections = ["bluesky","checkins","albums","tracks","books","movies","shows"] as const;
export type ActivityCollection = typeof activityCollections[number];
export function object(value: unknown): ActivityData {
  if(typeof value==="string") { try { return object(JSON.parse(value)); } catch {return {}; } }
  return value && typeof value==="object" && !Array.isArray(value) ? value as ActivityData : {};
}
export function array(value: unknown): unknown[] {
  if(typeof value==="string") { try { return array(JSON.parse(value)); } catch {return []; } }
  return Array.isArray(value) ? value : [];
}
export function str(value: unknown): string { return typeof value==="string"?value:""; }
export function webUrl(value: unknown): string {
  try { const url=new URL(str(value)); return url.protocol==="https:" && !url.username && !url.password?url.href:""; } catch {return "";}
}
export function date(value: unknown): Date | null {
  if(!value || (typeof value!=="string" && !(value instanceof Date)))return null;
  const d=new Date(value instanceof Date?value.getTime():value);
  return Number.isFinite(d.getTime())?d:null;
}
export function dateLabel(d: Date):string {
  return d.toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
}
export function coord(value: unknown,max:number): number | null {
  if(value===null||value===undefined||value===""||typeof value==="boolean")return null;
  const n=Number(value);
  return Number.isFinite(n)&&Math.abs(n)<=max?n:null;
}
export function escapeHtml(value: unknown):string {
  return str(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
}
export function renderStatusText(text: unknown,segments: unknown): string {
  const raw=str(text);
  const parts=array(segments).map(object);
  // The CMS text is authoritative. Never show stale segmented text after an edit.
  if(parts.map(p=>str(p.text)).join("")!==raw)return escapeHtml(raw).replaceAll("\n","<br>");
  return parts.map(p=>{const href=webUrl(p.href);const label=escapeHtml(p.text);return href?`<a href="${escapeHtml(href)}" rel="noopener noreferrer" target="_blank">${label}</a>`:label;}).join("").replaceAll("\n","<br>");
}
export function publicActivity(data:ActivityData,collection:ActivityCollection):boolean {
  // Fail closed for unpublished entries and locations without explicit public visibility.
  return data.status==="published" && (collection!=="checkins" || data.visibility==="public");
}
export function activityLinks(value:unknown): {label:string;url:string}[] {
  return array(value).map(object).flatMap(x=>{const url=webUrl(x.url);return url?[{label:str(x.label)||new URL(url).hostname,url}]:[];});
}
export function activityPath(collection:string,slug:string): string {
  const routes:Record<string,string>={bluesky:"status",checkins:"check-ins",albums:"music",tracks:"listening",books:"books",movies:"movies",shows:"shows"};
  return "/"+(routes[collection]||encodeURIComponent(collection))+"/"+encodeURIComponent(slug);
}
