import test from "node:test";
import assert from "node:assert/strict";
import { deflateSync } from "node:zlib";
import { inspectEmulatorScreenshot } from "../scripts/verify-emulator-screenshot.mjs";

const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function chunk(type, data) {
  const header = Buffer.alloc(8);
  header.writeUInt32BE(data.length, 0);
  header.write(type, 4, 4, "ascii");
  return Buffer.concat([header, data, Buffer.alloc(4)]);
}

function makePng(width, height, pixelAt) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;
  const rows = [];
  for (let y = 0; y < height; y += 1) {
    const row = Buffer.alloc(1 + width * 4);
    for (let x = 0; x < width; x += 1) {
      const [red, green, blue, alpha] = pixelAt(x, y);
      const offset = 1 + x * 4;
      row[offset] = red;
      row[offset + 1] = green;
      row[offset + 2] = blue;
      row[offset + 3] = alpha;
    }
    rows.push(row);
  }
  return Buffer.concat([signature, chunk("IHDR", header), chunk("IDAT", deflateSync(Buffer.concat(rows))), chunk("IEND", Buffer.alloc(0))]);
}

test("emulator screenshot accepts a rendered viewport with varied UI pixels", () => {
  const png = makePng(400, 600, (x, y) => [(x + y) % 256, (x * 3 + y) % 256, (x + y * 2) % 256, 255]);
  const result = inspectEmulatorScreenshot(png);
  assert.equal(result.valid, true);
  assert.equal(result.width, 400);
  assert.equal(result.height, 600);
  assert.ok(result.uniqueColors >= 8);
});

test("emulator screenshot rejects a uniformly colored viewport", () => {
  const result = inspectEmulatorScreenshot(makePng(400, 600, () => [12, 24, 32, 255]));
  assert.equal(result.valid, false);
  assert.match(result.reason, /blank or uniformly colored/);
});

test("emulator screenshot rejects dimensions below the minimum viewport", () => {
  const result = inspectEmulatorScreenshot(makePng(240, 400, (x, y) => [x % 255, y % 255, (x + y) % 255, 255]));
  assert.equal(result.valid, false);
  assert.match(result.reason, /dimensions/);
});

test("emulator screenshot rejects malformed PNG input", () => {
  assert.throws(() => inspectEmulatorScreenshot(Buffer.from("not a png")), /valid PNG/);
});
