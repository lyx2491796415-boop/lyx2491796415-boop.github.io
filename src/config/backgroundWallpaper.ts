import type { BackgroundWallpaperConfig } from "@/types/backgroundWallpaper";

export const backgroundWallpaper: BackgroundWallpaperConfig = {
	mode: "banner",
	playerEnable: false,
	src: {
		desktop: "assets/images/DesktopWallpaper/lyx-space.jpg",
		mobile: "assets/images/MobileWallpaper/lyx-space.jpg",
		playerUrl: "",
	},
	common: {
		dimOpacity: 0.28,
		playerMode: "order",
		homeText: {
			enable: true,
			title: "LYX · AI 实践",
			titleSize: "3.4rem",
			subtitle: [
				"我是 LYX，写代码、跑测试，也折腾 AI 工具和物联网。",
				"把能跑的代码和实践记录下来。",
				"软件测试、Agent 工作流、物联网小项目。",
			],
			subtitleSize: "1.2rem",
			typewriter: {
				enable: true,
				speed: 80,
				deleteSpeed: 40,
				pauseTime: 2200,
			},
			linksEnable: true,
			links: [
				{
					name: "GitHub",
					icon: "fa7-brands:github",
					url: "https://github.com/lyx2491796415-boop",
					showName: true,
				},
				{
					name: "X",
					icon: "fa7-brands:x-twitter",
					url: "https://x.com/LYXhwx",
					showName: true,
				},
				{
					name: "RSS",
					icon: "fa7-solid:rss",
					url: "/rss/",
				},
			],
		},
		carousel: {
			enable: false,
			interval: 5000,
			transitionEffect: "fade",
		},
		waves: {
			enable: {
				desktop: false,
				mobile: false,
			},
		},
		gradient: {
			enable: {
				desktop: true,
				mobile: true,
			},
			height: "14%",
		},
	},
	banner: {
		position: "center",
		postInfo: {
			mode: "description",
		},
		navbar: {
			transparentMode: "semi",
			blur: 14,
		},
	},
	overlay: {
		zIndex: -1,
		opacity: 0.72,
		blur: 8,
		cardOpacity: 0.72,
	},
	fullscreen: {
		layout: "hero",
		position: "center",
		navbar: {
			transparentMode: "semifull",
			blur: 14,
		},
		blurRamp: {
			enable: {
				desktop: true,
				mobile: false,
			},
		},
	},
};
