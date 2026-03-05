module.exports = function(eleventyConfig) {
  // Pass-through copies
  eleventyConfig.addPassthroughCopy("images");
  eleventyConfig.addPassthroughCopy("js");
  eleventyConfig.addPassthroughCopy("admin");
  eleventyConfig.addPassthroughCopy("api");

  // Markdown with HTML enabled
  const md = require("markdown-it")({ html: true });
  eleventyConfig.setLibrary("md", md);

  // Case studies collection sorted by order field
  eleventyConfig.addCollection("caseStudies", function(collectionApi) {
    return collectionApi
      .getFilteredByGlob("src/case-studies/*.md")
      .sort((a, b) => (a.data.order || 99) - (b.data.order || 99));
  });

  // Nunjucks global: current year (fixes Liquid "now" | date filter not working in Nunjucks)
  eleventyConfig.addGlobalData("currentYear", () => new Date().getFullYear());

  // Featured case studies (first 2 by order, not coming_soon)
  eleventyConfig.addCollection("featuredCaseStudies", function(collectionApi) {
    return collectionApi
      .getFilteredByGlob("src/case-studies/*.md")
      .filter(item => !item.data.coming_soon)
      .sort((a, b) => (a.data.order || 99) - (b.data.order || 99))
      .slice(0, 2);
  });

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes"
    },
    templateFormats: ["njk", "md", "html"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
};
