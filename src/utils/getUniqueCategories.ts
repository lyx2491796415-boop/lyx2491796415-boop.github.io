import type { CollectionEntry } from "astro:content";
import { slugifyStr } from "./slugify";
import postFilter from "./postFilter";

const getUniqueCategories = (posts: CollectionEntry<"blog">[]) => {
  const categoryMap = new Map<string, string>();

  for (const post of posts) {
    if (!postFilter(post)) continue;
    const categoryName = post.data.category?.trim();
    if (!categoryName) continue;
    const category = slugifyStr(categoryName);
    if (!categoryMap.has(category)) categoryMap.set(category, categoryName);
  }

  return Array.from(categoryMap.entries())
    .map(([category, categoryName]) => ({ category, categoryName }))
    .sort((a, b) => a.category.localeCompare(b.category, "zh-CN"));
};

export default getUniqueCategories;
