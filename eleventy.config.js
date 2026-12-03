export default function (eleventyConfig) {
  // Static assets
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addPassthroughCopy("src/images");

  // Vendor scripts copied straight from node_modules (no CDN needed)
  eleventyConfig.addPassthroughCopy({
    "node_modules/gsap/dist/gsap.min.js": "js/vendor/gsap.min.js",
    "node_modules/gsap/dist/ScrollTrigger.min.js": "js/vendor/ScrollTrigger.min.js",
    "node_modules/lenis/dist/lenis.min.js": "js/vendor/lenis.min.js",
  });

  eleventyConfig.addShortcode("year", () => String(new Date().getFullYear()));

  // Zero-pad numbers: 1 -> "01"
  eleventyConfig.addFilter("pad", (n) => String(n).padStart(2, "0"));

  // Trig in degrees (used to place the sun on its arc in the menu)
  eleventyConfig.addFilter("cos", (deg) => Math.cos((deg * Math.PI) / 180).toFixed(2));
  eleventyConfig.addFilter("sin", (deg) => Math.sin((deg * Math.PI) / 180).toFixed(2));

  // Price: 120 -> "₱120"
  eleventyConfig.addFilter("peso", (n) => "₱" + Number(n).toLocaleString("en-PH"));
}

export const config = {
  dir: {
    input: "src",
    includes: "_includes",
    data: "_data",
    output: "_site",
  },
  markdownTemplateEngine: "njk",
  htmlTemplateEngine: "njk",
};
