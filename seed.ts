import { createBot } from "./src/lib/bots";
import { createIndicator } from "./src/lib/indicators";
import * as fs from "fs";
import * as path from "path";

async function main() {
  const catalogPath = path.resolve(process.cwd(), "public/Tools20/catalog.json");
  const catalogData = fs.readFileSync(catalogPath, "utf-8");
  const catalog = JSON.parse(catalogData);

  let botsCount = 0;
  let indicatorsCount = 0;

  for (const tool of catalog.tools) {
    if (tool.type === "ea") {
      try {
        await createBot({
          name: tool.name,
          slug: tool.seed_slug,
          version: tool.version,
          description: tool.description_en,
          file_path: tool.file,
          proof_notes: tool.proof_of_testing_en,
          proof_image_path: null,
          price_amount: tool.pricing === "free" ? 0 : 5000,
        });
        console.log(`Created bot: ${tool.name}`);
        botsCount++;
      } catch (err: any) {
        console.error(`Failed to create bot ${tool.name}:`, err.message || err);
      }
    } else if (tool.type === "indicator") {
      try {
        await createIndicator({
          name: tool.name,
          slug: tool.seed_slug,
          version: tool.version,
          description: tool.description_en,
          file_path: tool.file,
          proof_notes: tool.proof_of_testing_en,
          proof_image_path: null,
          price_amount: tool.pricing === "free" ? 0 : 5000,
        });
        console.log(`Created indicator: ${tool.name}`);
        indicatorsCount++;
      } catch (err: any) {
        console.error(`Failed to create indicator ${tool.name}:`, err.message || err);
      }
    }
  }

  console.log(`Seeding complete. Created ${botsCount} bots and ${indicatorsCount} indicators.`);
}

main().catch(console.error);
