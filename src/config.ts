import type {
	CommentConfig,
	ExpressiveCodeConfig,
	LicenseConfig,
	NavBarConfig,
	ProfileConfig,
	SiteConfig,
} from "./types/config";
import { LinkPreset } from "./types/config";

export const siteConfig: SiteConfig = {
	title: "LYX · AI 实践",
	subtitle: "写代码、跑测试，也折腾 AI 工具和物联网。",
	lang: "zh_CN",
	themeColor: {
		hue: 195, // 青 / 蓝科技色
		fixed: false,
	},
	banner: {
		enable: true,
		src: "assets/images/banner-starfield.jpg",
		position: "center",
		credit: {
			enable: true,
			text: "NASA / ESA / STScI",
			url: "https://commons.wikimedia.org/wiki/File:NASA-HS201427a-HubbleUltraDeepField2014-20140603.jpg",
		},
	},
	toc: {
		enable: true,
		depth: 2,
	},
	favicon: [
		{
			src: "/favicon.svg",
		},
	],
};

export const navBarConfig: NavBarConfig = {
	links: [
		LinkPreset.Home,
		LinkPreset.Archive,
		{
			name: "作品",
			url: "/projects/",
		},
		LinkPreset.About,
	],
};

export const profileConfig: ProfileConfig = {
	avatar: "assets/images/avatar.jpg",
	name: "LYX",
	bio: "我是 LYX，写代码、跑测试，也折腾 AI 工具和物联网。",
	links: [
		{
			name: "GitHub",
			icon: "fa6-brands:github",
			url: "https://github.com/lyx2491796415-boop",
		},
		{
			name: "X",
			icon: "fa6-brands:x-twitter",
			url: "https://x.com/LYXhwx",
		},
	],
};

export const licenseConfig: LicenseConfig = {
	enable: true,
	name: "CC BY-NC-SA 4.0",
	url: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
};

export const expressiveCodeConfig: ExpressiveCodeConfig = {
	theme: "github-dark",
};

// 评论默认关闭。填好 giscus 参数并把 enable 改成 true 后才会加载。
export const commentConfig: CommentConfig = {
	enable: false,
	provider: "giscus",
	giscus: {
		repo: "lyx2491796415-boop/lyx2491796415-boop.github.io",
		repoId: "",
		category: "",
		categoryId: "",
		mapping: "pathname",
		strict: "0",
		reactionsEnabled: "1",
		emitMetadata: "0",
		inputPosition: "bottom",
		lang: "zh-CN",
		loading: "lazy",
	},
};
