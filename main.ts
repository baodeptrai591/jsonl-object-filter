import fs from "node:fs";
import path from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const inputFiles = fs.readdirSync(inputDir).filter((name) => name.endsWith(".in"));

if (inputFiles.length !== 1) {
  throw new Error(`Expected exactly one .in file, found ${inputFiles.length}`);
}

const inputName = inputFiles[0];
const id = inputName.slice(0, -3);
const inputPath = path.join(inputDir, inputName);
const outputPath = path.join(outputDir, `${id}.out`);

const data = fs.readFileSync(inputPath);
const LF = Buffer.from([0x0a]);
const chunks: Buffer[] = [];
const decoder = new TextDecoder("utf-8", {
  fatal: true,
  ignoreBOM: true,
});

let start = 0;
let lineCount = 0;

while (start < data.length) {
  let end = data.indexOf(0x0a, start);
  if (end === -1) end = data.length;

  const line = data.subarray(start, end);
  lineCount++;

  if (line.length <= 1_000_000 && lineCount <= 100_000) {
    try {
      const text = decoder.decode(line);
      const value: unknown = JSON.parse(text);

      if (
        value !== null &&
        typeof value === "object" &&
        !Array.isArray(value)
      ) {
        chunks.push(line, LF);
      }
    } catch {
      // Invalid UTF-8 or invalid JSON: discard this line.
    }
  }

  start = end + 1;
}

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(outputPath, Buffer.concat(chunks));
