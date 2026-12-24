import fs from "node:fs";
import path from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const inputFiles = fs.readdirSync(inputDir).filter((name) => name.endsWith(".in"));
const inputName = inputFiles[0];
const id = inputName.slice(0, -3);

const data = fs.readFileSync(path.join(inputDir, inputName));
const LF = Buffer.from([0x0a]);
const chunks: Buffer[] = [];
const len = data.length;
let start = 0;

while (start < len) {
  let end = data.indexOf(0x0a, start);
  if (end === -1) end = len;
  const line = data.subarray(start, end);

  let pos = start;
  while (pos < end) {
    const b = data[pos];
    if (b === 0x20 || b === 0x09 || b === 0x0d) {
      pos++;
    } else {
      break;
    }
  }

  if (pos < end && data[pos] === 0x7b) {
    try {
      const value = JSON.parse(line.toString("utf8"));
      if (value !== null && typeof value === "object" && !Array.isArray(value)) {
        chunks.push(line, LF);
      }
    } catch {
      // Malformed JSON lines are dropped.
    }
  }

  start = end + 1;
}

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(path.join(outputDir, id + ".out"), Buffer.concat(chunks));
