import { readFile } from "node:fs/promises";
import { inflateSync } from "node:zlib";

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function paethPredictor(left, above, upperLeft) {
  const estimate = left + above - upperLeft;
  const distances = [Math.abs(estimate - left), Math.abs(estimate - above), Math.abs(estimate - upperLeft)];
  if (distances[0] <= distances[1] && distances[0] <= distances[2]) return left;
  if (distances[1] <= distances[2]) return above;
  return upperLeft;
}

export function inspectEmulatorScreenshot(png) {
  if (!Buffer.isBuffer(png) || png.length < 33 || !png.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error("Emulator screenshot is not a valid PNG stream.");
  }
  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = -1;
  let interlace = -1;
  let hasHeader = false;
  let hasEnd = false;
  const imageData = [];

  while (offset + 12 <= png.length) {
    const length = png.readUInt32BE(offset);
    const chunkEnd = offset + 12 + length;
    if (chunkEnd > png.length) throw new Error("PNG contains a truncated chunk.");
    const type = png.toString("ascii", offset + 4, offset + 8);
    const data = png.subarray(offset + 8, offset + 8 + length);
    if (type === "IHDR") {
      if (hasHeader || length !== 13) throw new Error("PNG has an invalid image header.");
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
      interlace = data[12];
      hasHeader = true;
    } else if (type === "IDAT") {
      imageData.push(data);
    } else if (type === "IEND") {
      hasEnd = true;
      break;
    }
    offset = chunkEnd;
  }

  if (!hasHeader || !hasEnd || imageData.length === 0) {
    throw new Error("PNG is missing its header, image data, or end marker.");
  }
  if (!width || !height || bitDepth !== 8 || ![2, 6].includes(colorType) || interlace !== 0) {
    throw new Error("PNG format is unsupported; expected non-interlaced 8-bit RGB/RGBA.");
  }

  const bytesPerPixel = colorType === 6 ? 4 : 3;
  const stride = width * bytesPerPixel;
  const decoded = inflateSync(Buffer.concat(imageData));
  if (decoded.length !== height * (stride + 1)) {
    throw new Error("PNG decoded pixel data has an unexpected length.");
  }

  let previous = Buffer.alloc(stride);
  let current = Buffer.alloc(stride);
  const uniqueColors = new Set();
  const xStart = Math.floor(width * 0.08);
  const xEnd = Math.ceil(width * 0.92);
  const yStart = Math.floor(height * 0.08);
  const yEnd = Math.ceil(height * 0.92);
  const sampleStep = Math.max(1, Math.floor(Math.min(width, height) / 360));
  let sampledPixels = 0;

  for (let y = 0; y < height; y += 1) {
    const rowOffset = y * (stride + 1);
    const filter = decoded[rowOffset];
    if (filter > 4) throw new Error("PNG uses an unknown scanline filter.");
    for (let i = 0; i < stride; i += 1) {
      const raw = decoded[rowOffset + 1 + i];
      const left = i >= bytesPerPixel ? current[i - bytesPerPixel] : 0;
      const above = previous[i];
      const upperLeft = i >= bytesPerPixel ? previous[i - bytesPerPixel] : 0;
      let predictor = 0;
      if (filter === 1) predictor = left;
      else if (filter === 2) predictor = above;
      else if (filter === 3) predictor = Math.floor((left + above) / 2);
      else if (filter === 4) predictor = paethPredictor(left, above, upperLeft);
      current[i] = (raw + predictor) & 255;
    }

    if (y >= yStart && y < yEnd && (y - yStart) % sampleStep === 0) {
      for (let x = xStart; x < xEnd; x += sampleStep) {
        const pixelOffset = x * bytesPerPixel;
        const red = current[pixelOffset];
        const green = current[pixelOffset + 1];
        const blue = current[pixelOffset + 2];
        uniqueColors.add((red << 16) | (green << 8) | blue);
        sampledPixels += 1;
        if (uniqueColors.size >= 64) break;
      }
    }
    const swap = previous;
    previous = current;
    current = swap;
  }

  const minimumDimensions = width >= 320 && height >= 480;
  const visibleContent = uniqueColors.size >= 8;
  return Object.freeze({
    valid: minimumDimensions && visibleContent,
    width,
    height,
    uniqueColors: uniqueColors.size,
    sampledPixels,
    reason: !minimumDimensions
      ? "Screenshot dimensions are below 320x480."
      : !visibleContent
        ? "Screenshot viewport appears blank or uniformly colored."
        : null
  });
}

async function main() {
  const screenshotPath = process.argv[2] || "/tmp/ringtex-emulator-screen.png";
  const result = inspectEmulatorScreenshot(await readFile(screenshotPath));
  if (!result.valid) {
    throw new Error(result.reason + " (" + result.width + "x" + result.height + ", " + result.uniqueColors + " sampled colors)");
  }
  console.log("Emulator screenshot content verified: " + result.width + "x" + result.height + ", " + result.uniqueColors + " distinct sampled colors.");
}

if (process.argv[1] && import.meta.url === new URL("file://" + process.argv[1]).href) {
  main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
