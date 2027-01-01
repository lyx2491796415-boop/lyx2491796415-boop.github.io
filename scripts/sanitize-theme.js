"use strict";

// Hexo deep-merges theme defaults with _config.redefine.yml.
// Arrays merge by index, and leftover default keys stay behind.
// Strip demo social links and the default English Home nav item.
function sanitizeThemeConfig() {
  const theme = hexo.theme && hexo.theme.config;
  if (!theme) return;

  if (theme.navbar && theme.navbar.links && theme.navbar.links.Home) {
    delete theme.navbar.links.Home;
  }

  const social = theme.home_banner && theme.home_banner.social_links;
  if (social) {
    social.links = [
      { icon: "github", url: "https://github.com/lyx2491796415-boop" },
      { icon: "twitter", url: "https://x.com/LYXhwx" },
    ];
    social.qrs = [];
  }
}

sanitizeThemeConfig();
hexo.extend.filter.register("before_generate", sanitizeThemeConfig);
hexo.extend.filter.register("template_locals", function (locals) {
  sanitizeThemeConfig();
  return locals;
});
