const fs = require("node:fs");
const { randomUUID } = require("node:crypto");

// Keep a complete file available to the preview server while rebuilding.
function writeOutput(file, text) {
  if (fs.existsSync(file) && fs.readFileSync(file, "utf8") === text) return;
  const temporary = file + "." + randomUUID() + ".tmp";
  try {
    fs.writeFileSync(temporary, text, "utf8");
    fs.renameSync(temporary, file);
  } finally {
    fs.rmSync(temporary, { force: true });
  }
}

module.exports = writeOutput;
