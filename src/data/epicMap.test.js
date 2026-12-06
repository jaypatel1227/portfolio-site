import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { it } from "node:test";

const atlas = JSON.parse(readFileSync(new URL("./epicMap.json", import.meta.url), "utf8"));

void it("gives every visible named building one hotspot, with or without a sourced label", () => {
  assert.equal(atlas.maps.length, 2);
  assert.ok(atlas.maps[0].width > atlas.maps[0].height);
  assert.ok(atlas.maps[1].width < atlas.maps[1].height);
  const names = Object.keys(atlas.facts).sort();
  assert.equal(names.length, 59);
  for (const [name, label] of Object.entries({
    Oz: "the wizard of oz",
    Ganymede: "garden",
    Castaway: "nautical",
    "Deep Space": "underground auditorium",
    Endor: "treehouse",
    Fomalhaut: "new york city",
    "Jules Verne": "jules verne",
  })) {
    assert.equal(atlas.facts[name][1], label);
  }
  assert.deepEqual(atlas.facts.Creatures, ["wizards academy", "", ""]);
  assert.deepEqual(atlas.facts["Epic Fleet Shop"], ["epic campus", "", ""]);
  for (const [index, map] of atlas.maps.entries()) {
    const portraitOnly = ["MB-21", "MB-22", "MB-23"];
    assert.deepEqual(map.spots.map(({ name }) => name).sort(), index ? names : names.filter((name) => !portraitOnly.includes(name)));
    for (const { name, path } of map.spots) {
      const [campus, label, source] = atlas.facts[name];
      assert.ok(campus);
      assert.equal(label, label.toLowerCase());
      assert.doesNotMatch(label, /(?:\btheme|\.)$/);
      if (label) {
        assert.match(source, /^https:\/\/(?:www\.epic\.com\/epic\/post\/|media\.epic\.com\/.*\.pdf#page=\d+$)/);
      } else {
        assert.equal(source, "");
      }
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
