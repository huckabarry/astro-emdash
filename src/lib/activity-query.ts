import {getEmDashCollection} from "emdash";
import {publicActivity,str,type ActivityCollection,type ActivityData} from "./activity-values";
export type ActivityEntry={id:string;data:ActivityData};
const sortFields:Record<ActivityCollection,string>={bluesky:"posted_at",checkins:"visited_at",albums:"logged_at",tracks:"logged_at",books:"logged_at",movies:"logged_at",shows:"logged_at"};
export function activitySlug(entry:ActivityEntry){return str(entry.data.slug)||entry.id;}
export async function activityPage(collection:ActivityCollection,limit:number,cursor?:string|null,slug?:string){
  const where:Record<string,string>={...(collection==="checkins"?{visibility:"public"}:{}),...(slug?{slug}:{})};
  const result=await getEmDashCollection<string,ActivityData>(collection,{status:"published",locale:"en",limit, ...(cursor?{cursor}:{}),where,orderBy:{[sortFields[collection]]:"desc"}});
  if(result.error)throw result.error;
  return {entries:result.entries.filter(e=>publicActivity(e.data,collection)),nextCursor:result.nextCursor||null};
}
export async function allActivity(collection:ActivityCollection):Promise<ActivityEntry[]>{
  const entries:ActivityEntry[]=[]; const seen=new Set<string>(); let cursor:string|null=null;
  do {const page=await activityPage(collection,100,cursor);entries.push(...page.entries);cursor=page.nextCursor;
    if(cursor && seen.has(cursor))throw Error("Repeated activity pagination cursor");
    if(cursor)seen.add(cursor);
  }while(cursor);
  return entries;
}
export async function activityBySlug(collection:ActivityCollection,slug:string):Promise<ActivityEntry|null>{
  if(!slug)return null;
  const page=await activityPage(collection,1,null,slug);
  return page.entries[0]||null;
}
