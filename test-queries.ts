import { getCommandCenterMetrics } from "./src/lib/dashboard-queries";

async function main() {
  try {
    const data = await getCommandCenterMetrics();
    console.log("Success:", data);
  } catch (e) {
    console.error("FULL ERROR:");
    console.error(e);
  }
}
main();
