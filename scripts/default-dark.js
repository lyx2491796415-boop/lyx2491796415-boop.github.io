"use strict";

// First visit defaults to dark mode, even if the OS prefers light.
// Visitors can still switch with the theme toggle; the choice is stored by Redefine.
hexo.extend.filter.register("after_render:html", function (html) {
  const snippet =
    '<script>(function(){try{var k="REDEFINE-THEME-STATUS";if(!localStorage.getItem(k)){localStorage.setItem(k,JSON.stringify({isExpandPageWidth:false,isDark:true,fontSizeLevel:0,isOpenPageAside:true}));}}catch(e){}})();</script>';
  if (html.includes("<head>")) {
    return html.replace("<head>", "<head>" + snippet);
  }
  return html;
});
