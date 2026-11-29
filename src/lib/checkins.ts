import {activityPage,allActivity,activityBySlug,activitySlug,type ActivityEntry} from "./activity-query";
import {array,object,str,webUrl,date,coord} from "./activity-values";
type RuntimeEnv = Record<string,unknown>;

export type CheckinItem = {
	id: string;
	uri: string;
	cid: string;
	slug: string;
	canonicalPath: string;
	name: string;
	note: string;
	excerpt: string;
	address: string;
	locality: string;
	region: string;
	country: string;
	place: string;
	timezone: string;
	latitude: number | null;
	longitude: number | null;
	website: string;
	venueCategory: string;
	visibility: string;
	tags: string[];
	createdAt: Date;
	visitedAt: Date;
	coverImage: string | null;
	photoUrls: string[];
	mapEmbedUrl: string | null;
	appleMapsUrl: string | null;
	mapPreviewPath: string | null;
	imported: boolean;
};

export type CheckinPage = {
	items: CheckinItem[];
	nextCursor: string | null;
};


function toCheckin(entry:ActivityEntry):CheckinItem|null {
  const d=entry.data,r=object(d.source_record),visitedAt=date(d.visited_at)||date(d.publishedAt);
  if(!visitedAt||d.visibility!=="public")return null;
  const slug=activitySlug(entry),latitude=coord(d.latitude,90),longitude=coord(d.longitude,180);
  const locality=str(d.locality),region=str(d.region),country=str(d.country);
  const photoUrls=array(d.photos).map(object).map(p=>webUrl(p.url)).filter(Boolean);
  const map=latitude!==null&&longitude!==null;
  const params=new URLSearchParams({lat:String(latitude),lng:String(longitude)});
  return {id:entry.id,uri:str(d.source_uri),cid:str(d.source_cid),slug,canonicalPath:`/check-ins/${encodeURIComponent(slug)}`,name:str(d.title)||"Check-in",note:str(d.note),excerpt:str(r.excerpt)||str(d.note),address:str(d.address),locality,region,country,place:[locality,region,country].filter(Boolean).join(", "),timezone:str(r.timezone),latitude,longitude,website:webUrl(r.website),venueCategory:str(d.venue_category),visibility:"public",tags:array(r.tags).map(str).filter(Boolean),createdAt:date(r.createdAt)||visitedAt,visitedAt,coverImage:photoUrls[0]||null,photoUrls,mapEmbedUrl:map?`https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}`:null,appleMapsUrl:map?`https://maps.apple.com/?ll=${latitude},${longitude}`:null,mapPreviewPath:map?`/check-ins/map/${encodeURIComponent(slug)}?${params}`:null,imported:Boolean(d.source_uri)};
}
export async function getCheckins(_env:RuntimeEnv):Promise<CheckinItem[]>{
  return (await allActivity("checkins")).flatMap(e=>{const item=toCheckin(e);return item?[item]:[];});
}
export async function getCheckinsPage(_env:RuntimeEnv,{limit=20,cursor=null}:{limit?:number;cursor?:string|null}={}):Promise<CheckinPage>{
  const page=await activityPage("checkins",Math.max(1,Math.min(Math.floor(limit),40)),cursor);
  return {items:page.entries.flatMap(e=>{const item=toCheckin(e);return item?[item]:[];}),nextCursor:page.nextCursor};
}
export async function getLatestCheckin(env:RuntimeEnv){return (await getCheckinsPage(env,{limit:1})).items[0]||null;}
export async function getCheckinBySlug(_env:RuntimeEnv,slug:string){const e=await activityBySlug("checkins",slug);return e?toCheckin(e):null;}
