import ZAI from "z-ai-web-dev-sdk";
import fs from "fs";
import path from "path";

const OUT = "/home/z/my-project/public/images";

const STYLE =
  "professional jewelry product photography, soft ivory cream background, gentle diffused studio lighting, soft subtle shadows, luxurious minimal aesthetic, high-end e-commerce photography, sharp focus, high quality, detailed";

const TASKS: { file: string; size: string; prompt: string }[] = [
  // Hero
  {
    file: "hero-wheel.png",
    size: "1440x768",
    prompt: `overhead flat-lay of colorful polished gemstone beads arranged in a large perfect circle like a clock face, mixed natural stones: purple amethyst, pink rose quartz, blue lapis lazuli, golden tiger eye, green aventurine, black onyx, white moonstone, on soft ivory cream linen fabric background, ${STYLE}, editorial luxury`,
  },
  {
    file: "hero-side.png",
    size: "1024x1024",
    prompt: `elegant stack of natural gemstone beaded bracelets intertwined with a few raw crystal chunks, amethyst and rose quartz tones, on soft ivory cream background, ${STYLE}`,
  },
  // Categories
  {
    file: "cat-bracelet.png",
    size: "1024x1024",
    prompt: `close-up of a beaded gemstone bracelet made of mixed natural stone beads (amethyst, lapis, tiger eye), coiled elegantly on cream fabric, ${STYLE}`,
  },
  {
    file: "cat-ring.png",
    size: "1024x1024",
    prompt: `a single elegant ring carved from natural rose quartz stone, entire ring is translucent pink stone, on cream background, ${STYLE}`,
  },
  {
    file: "cat-pendant.png",
    size: "1024x1024",
    prompt: `natural gemstone pendant necklace with raw amethyst crystal in simple silver setting, hanging on cream linen, ${STYLE}`,
  },
  {
    file: "cat-tumble.png",
    size: "1024x1024",
    prompt: `small pile of polished tumbled gemstones of various colors, smooth shiny pebbles, on cream background, ${STYLE}`,
  },
  {
    file: "cat-raw.png",
    size: "1024x1024",
    prompt: `raw uncut crystal clusters, amethyst geode and quartz points, natural texture, on cream background, ${STYLE}`,
  },
  {
    file: "cat-massage.png",
    size: "1024x1024",
    prompt: `green jade face roller and gua sha massage tool set on cream background, beauty wellness product, ${STYLE}`,
  },
  // Products - gua sha & rollers
  {
    file: "p-guasha-rose.png",
    size: "1024x1024",
    prompt: `rose quartz gua sha facial massage tool in heart-like curved shape, translucent pink stone, on cream background, ${STYLE}`,
  },
  {
    file: "p-guasha-amethyst.png",
    size: "1024x1024",
    prompt: `amethyst gua sha facial massage tool, deep purple translucent stone, curved shape, on cream background, ${STYLE}`,
  },
  {
    file: "p-guasha-clear.png",
    size: "1024x1024",
    prompt: `clear quartz gua sha facial massage tool, transparent glassy white stone, curved shape, on cream background, ${STYLE}`,
  },
  {
    file: "p-guasha-aventurine.png",
    size: "1024x1024",
    prompt: `green aventurine gua sha facial massage tool, soft green polished stone, curved shape, on cream background, ${STYLE}`,
  },
  {
    file: "p-roller-rose.png",
    size: "1024x1024",
    prompt: `rose quartz face roller massage tool with golden frame, pink translucent roller stone, on cream background, ${STYLE}`,
  },
  {
    file: "p-roller-amethyst.png",
    size: "1024x1024",
    prompt: `amethyst face roller massage tool with golden frame, purple translucent roller stone, on cream background, ${STYLE}`,
  },
  {
    file: "p-roller-aventurine.png",
    size: "1024x1024",
    prompt: `green aventurine face roller massage tool with golden frame, soft green roller stone, on cream background, ${STYLE}`,
  },
  {
    file: "p-roller-clear.png",
    size: "1024x1024",
    prompt: `clear quartz face roller massage tool with golden frame, transparent glassy roller stone, on cream background, ${STYLE}`,
  },
  {
    file: "p-pack-set.png",
    size: "1024x1024",
    prompt: `luxury gift set of gemstone face roller and gua sha in an open cream box, rose quartz beauty set, ${STYLE}`,
  },
  // Products - rings
  {
    file: "p-ring-aventurine.png",
    size: "1024x1024",
    prompt: `elegant ring band carved entirely from polished green aventurine natural stone, whole ring is green translucent stone, on cream background, ${STYLE}`,
  },
  {
    file: "p-ring-amethyst.png",
    size: "1024x1024",
    prompt: `elegant ring band carved entirely from polished purple amethyst natural stone, whole ring is purple stone, on cream background, ${STYLE}`,
  },
  {
    file: "p-ring-lapis.png",
    size: "1024x1024",
    prompt: `elegant ring band carved entirely from deep blue lapis lazuli with golden pyrite flecks, whole ring is blue stone, on cream background, ${STYLE}`,
  },
  {
    file: "p-ring-tigereye.png",
    size: "1024x1024",
    prompt: `elegant ring band carved entirely from golden brown tiger eye natural stone with silky chatoyancy, whole ring is brown stone, on cream background, ${STYLE}`,
  },
  // Products - bracelets, necklaces, rosary
  {
    file: "p-bracelet-chakra.png",
    size: "1024x1024",
    prompt: `seven chakra beaded bracelet with seven different colored gemstone beads (red, orange, yellow, green, blue, indigo, violet) arranged in a row, on cream background, ${STYLE}`,
  },
  {
    file: "p-bracelet-chips.png",
    size: "1024x1024",
    prompt: `bracelet made of irregular gemstone chips, mixed green and brown natural stone chips, on cream background, ${STYLE}`,
  },
  {
    file: "p-necklace-sunstone.png",
    size: "1024x1024",
    prompt: `gemstone bead necklace with orange sunstone and sparkling stone beads, laid in elegant curve on cream background, ${STYLE}`,
  },
  {
    file: "p-rosary-onyx.png",
    size: "1024x1024",
    prompt: `islamic prayer beads tasbih made of glossy black onyx stone beads with tassel, coiled on cream background, ${STYLE}`,
  },
  {
    file: "p-decor-butterfly.png",
    size: "1024x1024",
    prompt: `decorative butterfly sculpture carved from polished natural gemstone, colorful stone art object, on cream background, ${STYLE}`,
  },
  {
    file: "p-carving-cat.png",
    size: "1024x1024",
    prompt: `cute cat figurine carved from polished gemstone, natural stone art object with visible crystal texture, on cream background, ${STYLE}`,
  },
  {
    file: "p-decor-moon.png",
    size: "1024x1024",
    prompt: `crescent moon sculpture carved from polished selenite crystal, glowing white stone decor, on cream background, ${STYLE}`,
  },
  // Articles
  {
    file: "a-amethyst.png",
    size: "1344x768",
    prompt: `macro close-up of raw amethyst crystal cluster, deep purple facets sparkling, moody elegant lighting, ${STYLE}`,
  },
  {
    file: "a-aventurine.png",
    size: "1344x768",
    prompt: `macro close-up of polished green aventurine stones with shimmering inclusions, ${STYLE}`,
  },
  {
    file: "a-jade.png",
    size: "1344x768",
    prompt: `macro close-up of polished green jade stones and beads, serene mood, ${STYLE}`,
  },
  {
    file: "a-obsidian.png",
    size: "1344x768",
    prompt: `macro close-up of glossy black obsidian volcanic stone with sharp reflective facets, dramatic lighting, ${STYLE}`,
  },
  {
    file: "a-unakite.png",
    size: "1344x768",
    prompt: `macro close-up of unakite stones, green and pink mottled gemstone, ${STYLE}`,
  },
  {
    file: "a-workshop.png",
    size: "1344x768",
    prompt: `artisan hands stringing gemstone beads into a bracelet at a jewelry making workshop, warm craft atmosphere, shallow depth of field, ${STYLE}`,
  },
];

async function main() {
  if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });
  const zai = await ZAI.create();

  const CONCURRENCY = 2;
  const queue = [...TASKS];
  let done = 0;
  const failures: string[] = [];

  async function worker(id: number) {
    while (queue.length > 0) {
      const task = queue.shift();
      if (!task) break;
      const outPath = path.join(OUT, task.file);
      if (fs.existsSync(outPath) && fs.statSync(outPath).size > 10000) {
        done++;
        console.log(`[w${id}] skip existing ${task.file}`);
        continue;
      }
      let ok = false;
      for (let attempt = 1; attempt <= 3 && !ok; attempt++) {
        try {
          const res = await zai.images.generations.create({
            prompt: task.prompt,
            size: task.size,
          });
          const b64 = res?.data?.[0]?.base64;
          if (!b64) throw new Error("empty response");
          fs.writeFileSync(outPath, Buffer.from(b64, "base64"));
          ok = true;
          done++;
          console.log(`[w${id}] done (${done}/${TASKS.length}) ${task.file}`);
        } catch (e: unknown) {
          const msg = e instanceof Error ? e.message : String(e);
          console.error(`[w${id}] attempt ${attempt} failed ${task.file}: ${msg}`);
          await new Promise((r) => setTimeout(r, 8000 * attempt));
        }
      }
      if (!ok) failures.push(task.file);
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, (_, i) => worker(i)));
  console.log(`FINISHED. success=${TASKS.length - failures.length}/${TASKS.length}`);
  if (failures.length) console.log("FAILED:", failures.join(", "));
}

main().catch((e) => {
  console.error("FATAL", e);
  process.exit(1);
});
