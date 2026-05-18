const path = require("node:path");
const { spawn } = require("node:child_process");

const {
  startBackendServer,
  stopBackendServer,
} = require("../electron/backend-server.cjs");

function npmExecutable() {
  return process.platform === "win32" ? "npm.cmd" : "npm";
}

function rendererCommand() {
  if (process.platform === "win32") {
    return {
      file: "cmd.exe",
      args: ["/d", "/s", "/c", "npm run dev:renderer"],
    };
  }

  return {
    file: npmExecutable(),
    args: ["run", "dev:renderer"],
  };
}

function startRenderer(projectRoot, options = {}) {
  const spawnFn = options.spawn ?? spawn;
  const command = rendererCommand();

  return spawnFn(command.file, command.args, {
    cwd: projectRoot,
    stdio: options.stdio ?? "inherit",
    shell: false,
    windowsHide: true,
  });
}

function startDevServers(projectRoot) {
  const backend = startBackendServer(projectRoot, { stdio: "inherit" });
  const renderer = startRenderer(projectRoot);

  const shutdown = () => {
    renderer.kill();
    stopBackendServer();
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
  process.on("exit", () => {
    stopBackendServer();
  });

  renderer.on("exit", (code) => {
    stopBackendServer();
    process.exit(code ?? 0);
  });

  return { backend, renderer };
}

if (require.main === module) {
  startDevServers(path.join(__dirname, ".."));
}

module.exports = {
  npmExecutable,
  rendererCommand,
  startRenderer,
  startDevServers,
};
