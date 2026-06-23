const LOOPBACK_HOSTS = new Set(["127.0.0.1", "::1", "[::1]", "localhost"]);
const WILDCARD_HOSTS = new Set(["0.0.0.0", "::", "[::]", "*"]);

export function analyzeListeners(text, options = {}) {
  const allowPorts = new Set((options.allowPorts ?? []).map(Number));
  const allowAddresses = new Set(options.allowAddresses ?? []);
  const listeners = parseListeners(text);
  const findings = [];
  const safe = [];

  for (const listener of listeners) {
    if (allowPorts.has(listener.port) || allowAddresses.has(listener.host)) {
      safe.push({ ...listener, reason: "allowed" });
      continue;
    }

    if (WILDCARD_HOSTS.has(listener.host)) {
      findings.push({
        ...listener,
        severity: "high",
        reason: "wildcard-listener",
        recommendation: "Bind the server to 127.0.0.1 or pass an explicit allowlist entry.",
      });
      continue;
    }

    if (!LOOPBACK_HOSTS.has(listener.host)) {
      findings.push({
        ...listener,
        severity: "medium",
        reason: "non-loopback-listener",
        recommendation: "Confirm this service should be reachable from the local network.",
      });
      continue;
    }

    safe.push({ ...listener, reason: "loopback" });
  }

  return {
    summary: {
      total: listeners.length,
      high: findings.filter((finding) => finding.severity === "high").length,
      medium: findings.filter((finding) => finding.severity === "medium").length,
      safe: safe.length,
    },
    findings,
    safe,
  };
}

export function parseListeners(text) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map(parseListenerLine)
    .filter(Boolean);
}

function parseListenerLine(line) {
  const windows = line.match(/^(TCP|UDP)\s+(\S+):(\d+)\s+/i);
  if (windows) {
    return {
      protocol: windows[1].toLowerCase(),
      host: normalizeHost(windows[2]),
      port: Number(windows[3]),
      raw: line,
    };
  }

  const unixTokens = [...line.matchAll(/((?:\[[^\]]+\])|(?:\d{1,3}(?:\.\d{1,3}){3})|\*|::|localhost):(\d+)/g)];
  if (unixTokens.length > 0) {
    const match = unixTokens[0];
    return {
      protocol: line.split(/\s+/)[0]?.toLowerCase() || "tcp",
      host: normalizeHost(match[1]),
      port: Number(match[2]),
      raw: line,
    };
  }

  return null;
}

function normalizeHost(host) {
  if (host === "[::]") return "[::]";
  if (host === "[::1]") return "[::1]";
  return host.replace(/^\[|\]$/g, "");
}

export function renderMarkdown(report) {
  const lines = [
    "# Coding Agent Localhost Exposure Report",
    "",
    `Total listeners: ${report.summary.total}`,
    `High risk: ${report.summary.high}`,
    `Medium risk: ${report.summary.medium}`,
    `Safe or allowed: ${report.summary.safe}`,
    "",
  ];

  if (report.findings.length === 0) {
    lines.push("No exposed dev-server listeners were found.", "");
    return lines.join("\n");
  }

  lines.push("## Findings", "");
  for (const finding of report.findings) {
    lines.push(
      `- ${finding.severity.toUpperCase()} ${finding.host}:${finding.port} (${finding.reason})`,
      `  - ${finding.recommendation}`,
      `  - Source: \`${finding.raw}\``,
    );
  }

  return `${lines.join("\n")}\n`;
}
