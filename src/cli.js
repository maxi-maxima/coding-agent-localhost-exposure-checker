#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { analyzeListeners, renderMarkdown } from "./index.js";

const args = parseArgs(process.argv.slice(2));

try {
  const input = args.live ? captureLiveListeners() : readInput(args.input);
  const report = analyzeListeners(input, {
    allowPorts: args.allowPort.map(Number),
    allowAddresses: args.allowAddress,
  });

  if (args.format === "json") {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(renderMarkdown(report));
  }

  if (report.findings.some((finding) => finding.severity === "high")) {
    process.exitCode = args.failOnHigh ? 1 : 0;
  }
} catch (error) {
  console.error(`coding-agent-localhost-exposure-checker: ${error.message}`);
  process.exitCode = 2;
}

function parseArgs(argv) {
  const parsed = {
    input: "",
    format: "markdown",
    live: false,
    failOnHigh: false,
    allowPort: [],
    allowAddress: [],
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--input") parsed.input = argv[++index] ?? "";
    else if (arg === "--format") parsed.format = argv[++index] ?? "markdown";
    else if (arg === "--live") parsed.live = true;
    else if (arg === "--fail-on-high") parsed.failOnHigh = true;
    else if (arg === "--allow-port") parsed.allowPort.push(argv[++index] ?? "");
    else if (arg === "--allow-address") parsed.allowAddress.push(argv[++index] ?? "");
    else if (arg === "--help" || arg === "-h") {
      printHelp();
      process.exit(0);
    }
  }

  return parsed;
}

function readInput(path) {
  if (path) return readFileSync(path, "utf8");
  return readFileSync(0, "utf8");
}

function captureLiveListeners() {
  if (process.platform === "win32") {
    return execFileSync("netstat", ["-ano", "-p", "tcp"], { encoding: "utf8" });
  }
  try {
    return execFileSync("ss", ["-ltnp"], { encoding: "utf8" });
  } catch {
    return execFileSync("netstat", ["-ltnp"], { encoding: "utf8" });
  }
}

function printHelp() {
  console.log(`Coding Agent Localhost Exposure Checker

Usage:
  coding-agent-localhost-exposure-checker --input netstat.txt
  coding-agent-localhost-exposure-checker --live --fail-on-high

Options:
  --input <file>          Read netstat/ss output from a file.
  --live                  Capture current listening TCP ports.
  --allow-port <port>     Treat a port as intentionally exposed. Repeatable.
  --allow-address <host>  Treat an address as intentionally exposed. Repeatable.
  --format <format>       markdown or json. Default: markdown.
  --fail-on-high          Exit 1 when wildcard listeners are found.
`);
}
