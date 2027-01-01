import type { ProfileConfig } from "../types/profileConfig";

export const profileConfig: ProfileConfig = {
	avatar: "assets/images/avatar.jpg",

	name: "LYX",

	bio: "我是 LYX，写代码、跑测试，也折腾 AI 工具和物联网。",

	links: [
		{
			name: "GitHub",
			icon: "fa7-brands:github",
			url: "https://github.com/lyx2491796415-boop",
			showName: false,
		},
		{
			name: "X",
			icon: "fa7-brands:x-twitter",
			url: "https://x.com/LYXhwx",
			showName: false,
		},
		{
			name: "RSS",
			icon: "fa7-solid:rss",
			url: "/rss/",
			showName: false,
		},
	],
};
