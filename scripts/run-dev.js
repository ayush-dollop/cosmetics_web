const { spawn } = require("child_process");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const isWin = process.platform === "win32";

console.log("=================================================");
console.log("  🚀 Starting Cosmetics Web Full-Stack App");
console.log("=================================================");
console.log(" Backend:  http://localhost:5000/api");
console.log(" Frontend: http://localhost:5173");
console.log(" Note: Ensure MongoDB is running on port 27017");
console.log("=================================================\n");

function startProcess(name, dir, colorCode) {
  const child = spawn(
    isWin ? "cmd.exe" : "npm",
    isWin ? ["/c", "npm", "run", "dev"] : ["run", "dev"],
    {
      cwd: path.join(rootDir, dir),
      stdio: ["inherit", "pipe", "pipe"],
      env: process.env,
    }
  );

  const prefix = `\x1b[${colorCode}m[${name}]\x1b[0m `;

  child.stdout.on("data", (data) => {
    const lines = data.toString().split(/\r?\n/);
    lines.forEach((line) => {
      if (line.trim().length > 0) {
        console.log(`${prefix}${line}`);
      }
    });
  });

  child.stderr.on("data", (data) => {
    const lines = data.toString().split(/\r?\n/);
    lines.forEach((line) => {
      if (line.trim().length > 0) {
        console.error(`${prefix}${line}`);
      }
    });
  });

  child.on("close", (code) => {
    console.log(`${prefix}process exited with code ${code}`);
  });

  return child;
}

const backendProcess = startProcess("BACKEND", "BACKEND", "36"); // Cyan
const frontendProcess = startProcess("FRONTEND", "FRONTEND", "35"); // Magenta

const cleanup = () => {
  console.log("\n🛑 Stopping servers...");
  if (isWin) {
    if (backendProcess.pid) spawn("taskkill", ["/pid", backendProcess.pid, "/f", "/t"]);
    if (frontendProcess.pid) spawn("taskkill", ["/pid", frontendProcess.pid, "/f", "/t"]);
  } else {
    backendProcess.kill("SIGTERM");
    frontendProcess.kill("SIGTERM");
  }
  process.exit();
};

process.on("SIGINT", cleanup);
process.on("SIGTERM", cleanup);

