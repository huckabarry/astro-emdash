import {allActivity,activityPage,activityBySlug,activitySlug,type ActivityEntry} from "./activity-query";
import {array,object,str,webUrl,date,dateLabel,activityLinks} from "./activity-values";
export type MediaTimelineLink = {
	label: string;
	url: string;
	external: boolean;
};

export type AlbumEntry = {
	id: string;
	slug: string;
	title: string;
	albumTitle: string;
	artist: string;
	note: string;
	noteHtml?: string | null;
	excerpt: string;
	coverImage: string | null;
	publishedAt: Date;
	displayDate: string;
	sourceUrl: string;
	localPath: string;
	listenLinks: { label: string; url: string }[];
};

export type TrackEntry = {
	id: string;
	slug: string;
	title: string;
	trackTitle: string;
	artist: string;
	note: string;
	noteHtml?: string | null;
	excerpt: string;
	artworkUrl: string | null;
	publishedAt: Date;
	displayDate: string;
	sourceUrl: string;
	localPath: string;
	appleMusicUrl: string | null;
	playlistUrl: string | null;
	songlinkUrl: string | null;
	previewUrl: string | null;
	listenLinks: { label: string; url: string }[];
};

export type PopfeedItemType = "book" | "movie" | "tv_show";

export type PopfeedItem = {
	id: string;
	uri: string;
	cid: string;
	slug: string;
	type: PopfeedItemType;
	section: "books" | "movies" | "shows";
	sectionLabel: "Books" | "Movies" | "Shows";
	localPath: string;
	title: string;
	mainCredit: string;
	mainCreditRole: string;
	genres: string[];
	listUri: string;
	listName: string;
	listDescription: string;
	listType: string;
	listTypeLabel: string;
	activityLabel: string;
	activityDateLabel: string;
	addedAt: Date | null;
	activityAt: Date | null;
	startedAt: Date | null;
	completedAt: Date | null;
	releaseDate: Date | null;
	date: Date;
	displayDate: string;
	activityDisplayDate: string | null;
	posterImage: string | null;
	sourcePosterImage: string | null;
	backdropUrl: string | null;
	identifiers: Record<string, string>;
	links: { label: string; url: string }[];
};

export type MediaTimelineItem = {
	id: string;
	kind: "track" | "album" | "popfeed";
	label: string;
	title: string;
	href: string;
	dateIso: string;
	dateLabel: string;
	summary: string;
	imageUrl: string | null;
	imageAlt: string | null;
	tags: string[];
	artist?: string;
	audioUrl?: string | null;
	embedUrl?: string | null;
	credit?: string;
	links: MediaTimelineLink[];
	mediaType?: string;
	statusLabel?: string;
	activityLabel?: string;
};


function toAlbum(entry:ActivityEntry):AlbumEntry|null{
  const d=entry.data,r=object(d.source_record),publishedAt=date(d.logged_at)||date(d.publishedAt);
  if(!publishedAt)return null;
  const slug=activitySlug(entry),title=str(d.title),artist=str(d.artist),note=str(d.note),links=activityLinks(d.links);
  return {id:entry.id,slug,title,albumTitle:title,artist,note,excerpt:note,coverImage:webUrl(d.artwork_url)||null,publishedAt,displayDate:dateLabel(publishedAt),sourceUrl:webUrl(object(r.source).url)||links[0]?.url||"",localPath:`/music/${encodeURIComponent(slug)}`,listenLinks:links};
}
function toTrack(entry:ActivityEntry):TrackEntry|null{
  const d=entry.data,r=object(d.source_record),publishedAt=date(d.logged_at)||date(d.publishedAt);
  if(!publishedAt)return null;
  const slug=activitySlug(entry),title=str(d.title),artist=str(d.artist),note=str(d.note),links=activityLinks(d.links);
  const appleMusicUrl=links.find(x=>new URL(x.url).hostname==="music.apple.com"&&!x.url.includes("/playlist/"))?.url||null;
  const playlistUrl=links.find(x=>new URL(x.url).hostname==="music.apple.com"&&x.url.includes("/playlist/"))?.url||null;
  const songlinkUrl=links.find(x=>["song.link","album.link","odesli.co"].includes(new URL(x.url).hostname))?.url||null;
  return {id:entry.id,slug,title,trackTitle:title,artist,note,excerpt:note,artworkUrl:webUrl(d.artwork_url)||null,publishedAt,displayDate:dateLabel(publishedAt),sourceUrl:webUrl(object(r.source).url)||links[0]?.url||"",localPath:`/listening/${encodeURIComponent(slug)}`,appleMusicUrl,playlistUrl,songlinkUrl,previewUrl:webUrl(object(d.playback).previewUrl)||null,listenLinks:links};
}
const popCollections={book:"books",movie:"movies",tv_show:"shows"} as const;
const activityLabels:Record<string,string>={read_books:"Read",currently_reading_books:"Currently reading",watched_movies:"Watched",movie_watchlist:"Watchlist",watched_tv_shows:"Watched",currently_watching_tv_shows:"Currently watching"};
function toPopfeed(entry:ActivityEntry,type:PopfeedItemType):PopfeedItem|null{
  const d=entry.data,r=object(d.source_record),loggedAt=date(d.logged_at)||date(d.publishedAt);
  if(!loggedAt)return null;
  const slug=activitySlug(entry),section=popCollections[type],sectionLabel=section==="books"?"Books":section==="movies"?"Movies":"Shows";
  const listType=str(d.activity)||str(r.listType),label=activityLabels[listType]||listType.replaceAll("_"," ");
  const identifiers=Object.fromEntries(Object.entries(object(d.identifiers)).filter((pair):pair is [string,string]=>typeof pair[1]==="string"));
  const links=activityLinks(r.links);
  for(const [key,val] of Object.entries(identifiers)){
    if(key.toLowerCase()==="imdb"&&/^tt[0-9]+$/.test(val))links.push({label:"IMDb",url:"https://www.imdb.com/title/"+val+"/"});
    if(key.toLowerCase()==="isbn"&&/^[0-9Xx-]+$/.test(val))links.push({label:"Open Library",url:"https://openlibrary.org/isbn/"+val});
  }
  return {id:entry.id,uri:str(d.source_uri),cid:str(d.source_cid),slug,type,section,sectionLabel,localPath:`/${section}/${encodeURIComponent(slug)}`,title:str(d.title),mainCredit:str(d.credit),mainCreditRole:str(d.credit_role),genres:array(d.genres).map(str).filter(Boolean),listUri:str(r.listUri),listName:str(r.listName),listDescription:str(r.listDescription),listType,listTypeLabel:label,activityLabel:label,activityDateLabel:"Activity",addedAt:date(r.addedAt),activityAt:loggedAt,startedAt:date(r.startedAt),completedAt:date(r.completedAt),releaseDate:date(d.release_date),date:loggedAt,displayDate:dateLabel(loggedAt),activityDisplayDate:dateLabel(loggedAt),posterImage:webUrl(d.poster_url)||null,sourcePosterImage:webUrl(r.sourcePosterImage)||null,backdropUrl:webUrl(r.backdropUrl)||null,identifiers,links};
}
function toAppleMusicEmbedUrl(value: string | null | undefined) {
	const normalized = str(value);
	if (!normalized) return null;

	try {
		const url = new URL(normalized);
		if (url.hostname !== "music.apple.com") {
			return null;
		}

		url.hostname = "embed.music.apple.com";
		if (!url.searchParams.has("app")) {
			url.searchParams.set("app", "music");
		}

		return url.toString();
	} catch {
		return null;
	}
}

function toTrackTimelineItem(track: TrackEntry): MediaTimelineItem {
	return {
		id: `track-${track.slug}`,
		kind: "track",
		label: "Listening",
		title: track.trackTitle,
		href: track.localPath,
		dateIso: track.publishedAt.toISOString(),
		dateLabel: track.displayDate,
		summary: track.note || "",
		imageUrl: track.artworkUrl || null,
		imageAlt: `${track.trackTitle} by ${track.artist}`,
		tags: [],
		artist: track.artist,
		audioUrl: track.previewUrl || null,
		embedUrl: toAppleMusicEmbedUrl(track.appleMusicUrl || track.playlistUrl || null),
		links: (track.listenLinks || []).slice(0, 3).map((link) => ({
			label: link.label,
			url: link.url,
			external: true,
		})),
	};
}

function toAlbumTimelineItem(album: AlbumEntry): MediaTimelineItem {
	return {
		id: `album-${album.slug}`,
		kind: "album",
		label: "Album Rotation",
		title: album.albumTitle,
		href: album.localPath,
		dateIso: album.publishedAt.toISOString(),
		dateLabel: album.displayDate,
		summary: album.note || "",
		imageUrl: album.coverImage || null,
		imageAlt: `${album.albumTitle} by ${album.artist}`,
		tags: [],
		artist: album.artist,
		links: (album.listenLinks || []).slice(0, 3).map((link) => ({
			label: link.label,
			url: link.url,
			external: true,
		})),
	};
}

function toPopfeedTimelineItem(item: PopfeedItem): MediaTimelineItem {
	return {
		id: `popfeed-${item.type}-${item.slug}`,
		kind: "popfeed",
		label: item.sectionLabel.slice(0, -1) || item.sectionLabel,
		title: item.title,
		href: item.localPath,
		dateIso: item.date.toISOString(),
		dateLabel: item.displayDate,
		summary: item.genres.slice(0, 4).join(", "),
		imageUrl: item.posterImage,
		imageAlt: item.mainCredit ? `${item.title} by ${item.mainCredit}` : item.title,
		tags: item.listTypeLabel ? [item.listTypeLabel] : [],
		credit: item.mainCredit,
		links: (item.links || []).slice(0, 3).map((link) => ({
			label: link.label,
			url: link.url,
			external: true,
		})),
		mediaType: item.type,
		statusLabel: item.listTypeLabel,
		activityLabel: item.activityLabel,
	};
}


function mapped<T>(entries:ActivityEntry[],fn:(entry:ActivityEntry)=>T|null):T[]{return entries.flatMap(e=>{const item=fn(e);return item?[item]:[];});}
export async function getAlbums(){return mapped(await allActivity("albums"),toAlbum);}
export async function getAlbumBySlug(slug:string){const e=await activityBySlug("albums",slug);return e?toAlbum(e):null;}
export async function getTracks(){return mapped(await allActivity("tracks"),toTrack);}
export async function getTrackBySlug(slug:string){const e=await activityBySlug("tracks",slug);return e?toTrack(e):null;}
export async function getLatestTrack(){const page=await activityPage("tracks",1);const track=mapped(page.entries,toTrack)[0];return track?toTrackTimelineItem(track):null;}
export async function getPopfeedItemsByType(type:PopfeedItemType){return mapped(await allActivity(popCollections[type]),e=>toPopfeed(e,type));}
export async function getPopfeedItemBySlug(type:PopfeedItemType,slug:string){const e=await activityBySlug(popCollections[type],slug);return e?toPopfeed(e,type):null;}
export async function getPopfeedItems(){return (await Promise.all([getPopfeedItemsByType("book"),getPopfeedItemsByType("movie"),getPopfeedItemsByType("tv_show")])).flat().sort((a,b)=>b.date.getTime()-a.date.getTime());}
async function timeline(){const [tracks,albums,popfeed]=await Promise.all([getTracks(),getAlbums(),getPopfeedItems()]);return [...tracks.map(toTrackTimelineItem),...albums.map(toAlbumTimelineItem),...popfeed.map(toPopfeedTimelineItem)].sort((a,b)=>Date.parse(b.dateIso)-Date.parse(a.dateIso));}
export async function getMediaTimeline(limit=24){return (await timeline()).slice(0,Math.max(1,Math.min(Math.floor(limit),60)));}
export async function getMediaTimelinePage(offset=0,limit=24){const all=await timeline(),start=Math.max(0,Math.floor(offset)),size=Math.max(1,Math.min(Math.floor(limit),40));return {items:all.slice(start,start+size),offset:start,limit:size,total:all.length,nextOffset:start+size<all.length?start+size:null};}
