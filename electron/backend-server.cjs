const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");

let backendProcess = null;

function buildBackendCommand(projectRoot, options = {}) {
  const backendDir = path.join(projectRoot, "backend");
  const pythonExecutable =
    options.pythonExecutable ??
    process.env.NOVELVOICE_PYTHON ??
    findProjectPython(projectRoot);

  return {
    file: pythonExecutable,
    args: [
      "-m",
      "uvicorn",
      "app.main:app",
      "--host",
      "127.0.0.1",
      "--port",
      "8000",
    ],
    cwd: backendDir,
  };
}

function findProjectPython(projectRoot) {
  const candidates =
    process.platform === "win32"
      ? [
          path.join(projectRoot, ".venv", "Scripts", "python.exe"),
          "python",
          "py",
        ]
      : [path.join(projectRoot, ".venv", "bin", "python"), "python3", "python"];

  return candidates.find((candidate) => {
    if (!path.isAbsolute(candidate)) {
      return true;
    }
    return fs.existsSync(candidate);
  });
}

function startBackendServer(projectRoot, options = {}) {
  if (backendProcess) {
    return backendProcess;
  }

  const command = buildBackendCommand(projectRoot, options);
  const spawnFn = options.spawn ?? spawn;
  backendProcess = spawnFn(command.file, command.args, {
    cwd: command.cwd,
    env: {
      ...process.env,
      PYTHONUTF8: "1",
    },
    stdio: options.stdio ?? "ignore",
    windowsHide: true,
  });

  backendProcess.on?.("exit", () => {
    backendProcess = null;
  });

  return backendProcess;
}

function stopBackendServer() {
  if (!backendProcess) {
    return;
  }

  backendProcess.kill();
  backendProcess = null;
}

module.exports = {
  buildBackendCommand,
  startBackendServer,
  stopBackendServer,
};
