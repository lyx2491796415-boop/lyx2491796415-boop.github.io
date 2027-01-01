import type { AnnouncementConfig } from "../types/announcementConfig";

export const announcementConfig: AnnouncementConfig = {
	title: "",
	content: "这里记录 AI 实践、软件测试和物联网相关笔记。",
	closable: true,
	link: {
		enable: true,
		text: "关于我",
		url: "/about/",
		external: false,
	},
};
