import {activityPage,activityBySlug,activitySlug,type ActivityEntry} from "./activity-query";
import {array,object,str,webUrl,date,renderStatusText} from "./activity-values";

export type StatusFeedImage = {
	thumb: string;
	fullsize: string;
	alt: string;
};

export type StatusFeedExternal = {
	uri: string;
	title: string;
	description: string;
	domain: string;
	thumb: string;
};

export type StatusFeedVideo = {
	playlist: string;
	thumbnail: string;
	alt: string;
	width: number;
	height: number;
};

export type StatusFeedQuotedPost = {
	uri: string;
	blueskyUrl: string;
	displayName: string;
	handle: string;
	avatar: string;
	date: Date;
	text: string;
	html: string;
	images: StatusFeedImage[];
	external: StatusFeedExternal | null;
	video: StatusFeedVideo | null;
};

export type StatusFeedReplyTo = {
	uri: string | null;
	blueskyUrl: string;
	displayName: string;
	handle: string;
};

export type StatusFeedItem = {
	id: string;
	uri: string;
	slug: string;
	text: string;
	html: string;
	date: Date;
	blueskyUrl: string;
	displayName: string;
	handle: string;
	avatar: string;
	isReply: boolean;
	replyCount: number;
	repostCount: number;
	quoteCount: number;
	likeCount: number;
	images: StatusFeedImage[];
	external: StatusFeedExternal | null;
	video: StatusFeedVideo | null;
	quotedPost: StatusFeedQuotedPost | null;
	replyTo: StatusFeedReplyTo | null;
	replies: StatusFeedItem[];
};

export type StatusFeedPage = {
	statuses: StatusFeedItem[];
	cursor: string | null;
	limit: number;
};


function toStatus(entry:ActivityEntry):StatusFeedItem|null {
  const d=entry.data, created=date(d.posted_at)||date(d.publishedAt);
  if(!created)return null;
  const slug=activitySlug(entry), uri=str(d.post_uri), url=webUrl(d.post_url);
  const handle=(()=>{try{return decodeURIComponent(new URL(url).pathname.split("/")[2]||"");}catch{return "afterword.blog";}})();
  const images=array(d.images).map(object).flatMap(i=>{const fullsize=webUrl(i.fullsize),thumb=webUrl(i.thumb)||fullsize;return fullsize?[{fullsize,thumb,alt:str(i.alt)}]:[];});
  const card=object(d.link_card), link=webUrl(card.url||card.uri);
  const external=link?{uri:link,title:str(card.title),description:str(card.description),domain:new URL(link).hostname,thumb:webUrl(card.thumb)}:null;
  const text=str(d.text);
  return {id:entry.id,uri,slug,text,html:renderStatusText(text,d.segments),date:created,blueskyUrl:url||"https://bsky.app",displayName:"Bryan Barry",handle,avatar:"/assets/images/status-avatar.jpg",isReply:false,replyCount:0,repostCount:0,quoteCount:0,likeCount:0,images,external,video:null,quotedPost:null,replyTo:null,replies:[]};
}
export async function getStatusFeedPage(options?:{cursor?:string|null;limit?:number;includeReplies?:boolean}):Promise<StatusFeedPage>{
  const limit=Math.max(1,Math.min(Math.floor(options?.limit??20),40));
  const page=await activityPage("bluesky",limit,options?.cursor);
  return {statuses:page.entries.flatMap(e=>{const item=toStatus(e);return item?[item]:[];}),cursor:page.nextCursor,limit};
}
export async function getStatusBySlug(slug:string):Promise<StatusFeedItem|null>{
  const entry=await activityBySlug("bluesky",slug);
  return entry?toStatus(entry):null;
}
