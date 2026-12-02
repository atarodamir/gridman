/* Batch product-image generator for Sang Ara gallery clone (original AI assets). */
import ZAI from "z-ai-web-dev-sdk";
import fs from "fs";
import path from "path";

const OUT = path.join(process.cwd(), "public", "images");

const JOBS: { file: string; prompt: string }[] = [
  { file: "p-bracelet-amethyst.png", prompt: "Professional product photo of an amethyst beaded bracelet, 8mm glossy purple natural stone beads strung on dark thread, laid on a warm cream fabric background, soft studio light, top view, ecommerce photography, high quality, detailed" },
  { file: "p-bracelet-obsidian.png", prompt: "Professional product photo of a black obsidian matte beaded bracelet with one silver charm, laid on warm cream fabric, soft studio light, top view, ecommerce photography, high quality" },
  { file: "p-bracelet-tigereye.png", prompt: "Professional product photo of a tiger eye gemstone beaded bracelet, golden brown chatoyant beads, on cream fabric background, soft studio light, top view, ecommerce photography, high quality" },
  { file: "p-bracelet-rosequartz.png", prompt: "Professional product photo of a rose quartz beaded bracelet, soft pink translucent 8mm beads, on cream fabric background, soft studio light, top view, ecommerce photography, high quality" },
  { file: "p-bracelet-lapis.png", prompt: "Professional product photo of a lapis lazuli beaded bracelet, deep blue with gold pyrite flecks, small gold spacer beads, on cream fabric, soft studio light, top view, ecommerce photography, high quality" },
  { file: "p-bracelet-unakite.png", prompt: "Professional product photo of an unakite beaded bracelet, green and pink mottled jasper beads, on cream fabric background, soft studio light, top view, ecommerce photography, high quality" },
  { file: "p-bracelet-mossagate.png", prompt: "Professional product photo of a moss agate beaded bracelet, translucent white beads with green mossy inclusions, on cream fabric, soft studio light, top view, ecommerce photography, high quality" },
  { file: "p-bracelet-carnelian.png", prompt: "Professional product photo of a carnelian beaded bracelet, warm orange translucent agate beads, on cream fabric background, soft studio light, top view, ecommerce photography, high quality" },
  { file: "p-bracelet-chakra.png", prompt: "Professional product photo of a seven chakra gemstone bracelet made of small colorful tumbled stone chips in rainbow colors red orange yellow green blue indigo violet, on cream fabric, soft studio light, top view, ecommerce photography, high quality" },
  { file: "p-ring-jade.png", prompt: "Professional product photo of a jade gemstone ring, deep green translucent stone band ring standing on a light beige surface, soft studio light, jewelry ecommerce photography, high quality" },
  { file: "p-ring-unakite.png", prompt: "Professional product photo of an unakite stone ring, green pink mottled round cabochon ring standing upright on beige surface, soft studio light, jewelry ecommerce photography, high quality" },
  { file: "p-ring-labradorite.png", prompt: "Professional product photo of a labradorite gemstone ring, dark stone with blue green iridescent flash, standing on beige surface, soft studio light, jewelry ecommerce photography, high quality" },
  { file: "p-ring-rosequartz.png", prompt: "Professional product photo of a rose quartz gemstone ring, pink translucent carved stone band, standing on beige surface, soft studio light, jewelry ecommerce photography, high quality" },
  { file: "p-ring-carnelian.png", prompt: "Professional product photo of a carnelian agate ring, warm orange translucent stone band, standing on beige surface, soft studio light, jewelry ecommerce photography, high quality" },
  { file: "p-ring-mossagate.png", prompt: "Professional product photo of a moss agate stone ring, white translucent stone with green moss-like inclusions, standing on beige surface, soft studio light, jewelry ecommerce photography, high quality" },
  { file: "p-pendant-amethyst.png", prompt: "Professional product photo of a raw amethyst crystal point pendant on a silver chain, laid on light beige linen, soft studio light, jewelry ecommerce photography, high quality" },
  { file: "p-pendant-lapis.png", prompt: "Professional product photo of a lapis lazuli teardrop pendant with silver bail on black cord, laid on light beige linen, soft studio light, jewelry ecommerce photography, high quality" },
  { file: "p-pendant-labradorite.png", prompt: "Professional product photo of a labradorite palm stone pendant with blue flash, silver chain, laid on light beige linen, soft studio light, jewelry ecommerce photography, high quality" },
  { file: "p-tumble-amethyst.png", prompt: "Professional product photo of a small pile of polished amethyst tumbled stones, purple glossy rounded gems, on cream fabric background, soft studio light, top view, ecommerce photography, high quality" },
  { file: "p-tumble-clear.png", prompt: "Professional product photo of a small pile of polished clear quartz tumbled stones, transparent glassy rounded crystals, on cream fabric background, soft studio light, top view, ecommerce photography, high quality" },
  { file: "p-tumble-mix.png", prompt: "Professional product photo of a small pile of mixed polished tumbled gemstones, colorful variety of natural stones, on cream fabric background, soft studio light, top view, ecommerce photography, high quality" },
  { file: "p-raw-rosequartz.png", prompt: "Professional product photo of a raw rose quartz mineral chunk, rough pink crystal cluster, on cream fabric background, soft studio light, ecommerce photography, high quality" },
  { file: "p-raw-labradorite.png", prompt: "Professional product photo of a raw labradorite mineral chunk with iridescent blue flash on one polished face, dark stone, on cream fabric background, soft studio light, ecommerce photography, high quality" },
  { file: "p-carving-turtle.png", prompt: "Professional product photo of a small turtle figurine hand carved from natural grey-green gemstone, on cream fabric background, soft studio light, ecommerce photography, high quality" },
  { file: "p-carving-rabbit.png", prompt: "Professional product photo of a small rabbit figurine hand carved from natural white howlite stone, on cream fabric background, soft studio light, ecommerce photography, high quality" },
  { file: "p-carving-fox.png", prompt: "Professional product photo of a small fox figurine hand carved from natural orange carnelian stone, on cream fabric background, soft studio light, ecommerce photography, high quality" },
  { file: "p-sphere-mossagate.png", prompt: "Professional product photo of a polished moss agate crystal sphere, white with green inclusions, on small brass stand, cream background, soft studio light, ecommerce photography, high quality" },
  { file: "b-model-wrist.png", prompt: "Close up lifestyle photo of a woman's wrist wearing a gemstone beaded bracelet, hand resting gracefully on cream linen fabric, natural soft light, blurred beige background, high quality photography" },
  { file: "gift-box.png", prompt: "Professional product photo of an open dark green jewelry gift box with cream satin interior holding a gemstone bracelet, on beige surface, soft studio light, ecommerce photography, high quality" },
];

async function main() {
  const zai = await ZAI.create();
  const skip = process.argv.includes("--missing-only");
  let done = 0;
  for (const job of JOBS) {
    const out = path.join(OUT, job.file);
    if (skip && fs.existsSync(out)) continue;
    try {
      const res = await zai.images.generations.create({ prompt: job.prompt, size: "1024x1024" });
      const b64 = res.data?.[0]?.base64;
      if (!b64) throw new Error("no data");
      fs.writeFileSync(out, Buffer.from(b64, "base64"));
      done++;
      console.log(`OK ${job.file}`);
    } catch (e) {
      console.error(`FAIL ${job.file}: ${(e as Error).message}`);
    }
  }
  console.log(`DONE ${done}/${JOBS.length}`);
}

main();
