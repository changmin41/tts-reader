const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const { buildBackendCommand, startBackendServer } = require("./backend-server.cjs");

test("buildBackendCommand uses the project venv python and backend cwd", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "novelvoice-"));
  const pythonPath = path.join(root, ".venv", "Scripts", "python.exe");
  fs.mkdirSync(path.dirname(pythonPath), { recursive: true });
  fs.writeFileSync(pythonPath, "");
  fs.mkdirSync(path.join(root, "backend"));

  const command = buildBackendCommand(root);

  assert.equal(command.file, pythonPath);
  assert.equal(command.cwd, path.join(root, "backend"));
  assert.deepEqual(command.args, [
    "-m",
    "uvicorn",
    "app.main:app",
    "--host",
    "127.0.0.1",
    "--port",
    "8000",
  ]);
});

test("buildBackendCommand allows an explicit python executable override", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "novelvoice-"));
  fs.mkdirSync(path.join(root, "backend"));

  const command = buildBackendCommand(root, {
    pythonExecutable: "C:\\Python312\\python.exe",
  });

  assert.equal(command.file, "C:\\Python312\\python.exe");
});

test("startBackendServer spawns the backend command", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "novelvoice-"));
  fs.mkdirSync(path.join(root, "backend"));
  const calls = [];

  startBackendServer(root, {
    pythonExecutable: "python",
    spawn: (file, args, options) => {
      calls.push({ file, args, options });
      return {
        on: () => undefined,
        kill: () => true,
      };
    },
  });

  assert.equal(calls.length, 1);
  assert.equal(calls[0].file, "python");
  assert.deepEqual(calls[0].args.slice(0, 3), ["-m", "uvicorn", "app.main:app"]);
  assert.equal(calls[0].options.cwd, path.join(root, "backend"));
});
