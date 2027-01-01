import type { CommentConfig } from "../types/commentConfig";

export const commentConfig: CommentConfig = {
	// 默认关闭。开启步骤见仓库 README「怎么开评论」。
	type: "none",

	twikoo: {
		envId: "",
		lang: "zh-CN",
		visitorCount: false,
		jsUrl: "https://cdn.jsdelivr.net/npm/twikoo@1.7.14/dist/twikoo.min.js",
		cssUrl: "",
	},

	waline: {
		serverURL: "",
		lang: "zh-CN",
		emoji: [],
		login: "enable",
		visitorCount: false,
	},

	artalk: {
		server: "",
		locale: "zh-CN",
		visitorCount: false,
	},

	// 预留 giscus。把 type 改成 "giscus"，并填上下面 4 个从 https://giscus.app/zh-CN 拿到的值即可。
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

	disqus: {
		shortname: "",
	},
};
