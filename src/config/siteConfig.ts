import type { SiteConfig } from "@/types/siteConfig";
import { resolvePageToggles } from "../utils/page-toggle-utils";
import { resolveSiteLang } from "../utils/site-config-utils";

// 定义站点语言
const SITE_LANG = resolveSiteLang("zh_CN");

// 页面开关：只保留个人博客真正用到的页面
const pages = resolvePageToggles({
	friends: false,
	guestbook: false,
	dynamic: false,
	projects: true,
	gallery: false,
	booknav: false,
	bilibili: false,
	bangumi: false,
	vndb: false,
	mal: false,
	sponsor: false,
});

export const siteConfig: SiteConfig = {
	title: "LYX · AI 实践",

	subtitle: "写代码、跑测试，也折腾 AI 工具和物联网",

	site_url: "https://lyx2491796415-boop.github.io",

	description:
		"LYX 的个人博客：在校大学生，关注 AI 实践、软件测试和物联网。这里记录写过能跑的代码、测试过程和实践笔记。",

	keywords: ["LYX", "AI 实践", "软件测试", "物联网", "博客"],

	themeColor: {
		// 青色，贴近科幻霓虹强调色
		hue: 195,
		defaultMode: "dark",
	},

	pageWidth: 100,

	card: {
		border: true,
		followTheme: true,
	},

	favicon: [
		{
			src: "/favicon/lyx-32.png",
			sizes: "32x32",
		},
		{
			src: "/favicon/lyx-128.png",
			sizes: "128x128",
		},
		{
			src: "/favicon/lyx-180.png",
			sizes: "180x180",
		},
		{
			src: "/favicon/lyx-192.png",
			sizes: "192x192",
		},
	],

	navbar: {
		logo: {
			type: "image",
			value: "assets/images/avatar.jpg",
			alt: "LYX",
		},
		title: "LYX · AI 实践",
		widthFull: false,
		menuAlign: "center",
		followTheme: true,
		navbarMode: "dynamic",
	},

	siteStartDate: "2026-12-26",

	timezone: "Asia/Shanghai",

	categoryBar: true,

	categoryStyle: "rectangle",

	tagStyle: "pill",

	foldArticle: true,

	postListLayout: {
		defaultMode: "list",
		mobileDefaultMode: "list",
		coverPosition: "right",
		descriptionLines: 2,
		showStatsIcons: true,
		tagsPosition: "bottom",
		tagsBottomStyle: "chip",
		meta: {
			showPublished: true,
			showCategory: true,
			showTags: true,
			tagCount: 3,
			showWords: false,
			showReadingTime: false,
		},
		stats: {
			showPublished: true,
			showWords: true,
			showReadingTime: true,
		},
		grid: {
			masonry: false,
			columnWidth: 320,
			coverFullWidth: false,
		},
	},

	pagination: {
		postsPerPage: 10,
	},

	post: {
		rehypeCallouts: {
			theme: "github",
			enablePythonMarkdownAdmonitions: false,
		},
		showLastModified: true,
		outdatedThreshold: 30,
		share: true,
		postNavigation: true,
		relatedPosts: true,
		randomPosts: true,
		generateOgImages: false,
		immersiveReading: {
			enable: true,
			defaultOn: false,
			tocEnabled: true,
			tocPosition: "left",
		},
	},

	bilibili: {
		uid: "",
	},

	bangumi: {
		userId: "",
		mode: "static",
		apiUrl: "https://api.bangumi.pro",
		subjectBaseUrl: "https://api.bangumi.pro/subject/",
		categoryOrder: ["anime", "book", "music", "game"],
		nsfw: "hide",
	},

	vndb: {
		userId: "",
		mode: "static",
		downloadCovers: false,
		apiUrl: "https://api.vndb.org/kana",
		vnBaseUrl: "https://vndb.org/",
		apiToken: "",
		nsfw: "hide",
	},

	mal: {
		username: "",
		clientId: "",
		apiUrl: "https://api.myanimelist.net/v2",
		animeBaseUrl: "https://myanimelist.net/anime/",
		mangaBaseUrl: "https://myanimelist.net/manga/",
		nsfw: "hide",
	},

	imageOptimization: {
		formats: "webp",
		quality: 85,
		noReferrerDomains: [],
	},

	feed: {
		contentMode: "full",
	},

	lang: SITE_LANG,

	pages,
};
