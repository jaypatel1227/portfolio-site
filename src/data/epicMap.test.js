import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { it } from "node:test";

const atlas = JSON.parse(readFileSync(new URL("./epicMap.json", import.meta.url), "utf8"));

void it("gives each sourced building one footprint in both map orientations", () => {
  assert.equal(atlas.maps.length, 2);
  assert.ok(atlas.maps[0].width > atlas.maps[0].height);
  assert.ok(atlas.maps[1].width < atlas.maps[1].height);
  const names = Object.keys(atlas.facts).sort();
  assert.deepEqual(atlas.facts.Oz.slice(0, 2), ["storybook", "the wizard of oz film theme."]);
  for (const removed of ["Castaway", "Deep Space", "Endor", "Fomalhaut", "Jules Verne"]) {
    assert.ok(!Object.hasOwn(atlas.facts, removed));
  }
  for (const map of atlas.maps) {
    assert.deepEqual(map.spots.map(({ name }) => name).sort(), names);
    for (const { name, path } of map.spots) {
      const [campus, theme, source] = atlas.facts[name];
      assert.ok(campus && theme);
      assert.equal(theme, theme.toLowerCase());
      assert.match(source, /^https:\/\/(?:www\.epic\.com\/epic\/post\/|media\.epic\.com\/.*\.pdf#page=\d+$)/);
      assert.match(path, /^(M-?\d+,-?\d+( -?\d+,-?\d+){2,}Z)( M-?\d+,-?\d+( -?\d+,-?\d+){2,}Z)*$/);
    }
  }
});

void it("uses a footprint viewBox at the same aspect ratio as each indexed PNG", () => {
  for (const [index, file] of ["epic-campus-map.png", "epic-campus-map-mobile.png"].entries()) {
    const png = readFileSync(new URL(`../../public/${file}`, import.meta.url));
    assert.equal(png.readUInt32BE(16), atlas.maps[index].width * 2);
    assert.equal(png.readUInt32BE(20), atlas.maps[index].height * 2);
    assert.equal(png[25], 3);
  }
});
