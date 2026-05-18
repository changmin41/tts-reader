const assert = require("node:assert/strict");
const path = require("node:path");
const test = require("node:test");

const { rendererCommand, startRenderer } = require("./dev.cjs");

test("rendererCommand uses cmd on Windows so npm scripts spawn reliably", () => {
  const command = rendererCommand();

  if (process.platform === "win32") {
    assert.equal(command.file, "cmd.exe");
    assert.deepEqual(command.args, ["/d", "/s", "/c", "npm run dev:renderer"]);
  } else {
    assert.deepEqual(command.args, ["run", "dev:renderer"]);
  }
});

test("startRenderer runs the Vite renderer script", () => {
  const calls = [];
  const projectRoot = path.join("D:", "project");

  startRenderer(projectRoot, {
    spawn: (file, args, options) => {
      calls.push({ file, args, options });
      return {
        kill: () => true,
      };
    },
    stdio: "pipe",
  });

  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0].args, rendererCommand().args);
  assert.equal(calls[0].options.cwd, projectRoot);
});
