// Saves the built-in photographs (Unsplash licence) into the web app, one file per size,
// so the site does not depend on another server. Run again after adding an id.
import { mkdir, writeFile } from 'node:fs/promises';

const WIDTHS = [400, 800, 1600];
const IDS = `
  1503095396549-807759245b35 1558970439-add78fc68990 1762786113000-fa587fd3d69c
  1514306191717-452ec28c7814 1788018436092-ac60bbc102a5 1579539760267-b2e78d9d735e
  1759851358346-23ae8c50d31c 1759502418465-62fb7c781e73 1493225457124-a3eb161ffa5f
  1540575467063-178a50c2df87 1626224583764-f87db24ac4ea 1777788613992-5f2655a97e72
  1580188928585-0ef5c1a5c4dd 1478720568477-152d9b164e26 1771574203200-0ec88f162fe0
  1773142349642-25a4564d33f7 1489599849927-2ee91cede3ba 1740990619829-d449616c97c0
  1517870662726-c1d98ee36250 1765634898818-93107993be03 1615414015111-8d98cb65677e
  1470229722913-7c0e2dbbafd3 1587825140708-dfaf72ae4b04 1683304554869-8a871c913096
  1574966739987-65e38db0f7ce 1533174072545-7a4b6ad7a6c3 1615414047026-802692414b79
`
  .trim()
  .split(/\s+/);

const folder = new URL('../apps/web/public/photos/', import.meta.url);
await mkdir(folder, { recursive: true });

for (const id of IDS) {
  for (const width of WIDTHS) {
    const source = `https://images.unsplash.com/photo-${id}?fm=webp&fit=crop&w=${width}&q=70`;
    const response = await fetch(source);
    const type = response.headers.get('content-type');
    if (!response.ok || type !== 'image/webp') {
      throw new Error(`${id} at ${width}px: ${response.status} ${type}`);
    }
    await writeFile(
      new URL(`${id}-${width}.webp`, folder),
      Buffer.from(await response.arrayBuffer()),
    );
  }
}
console.log(`Saved ${IDS.length} photos in ${WIDTHS.length} sizes.`);
