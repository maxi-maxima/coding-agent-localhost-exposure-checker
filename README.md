# Coding Agent Localhost Exposure Checker

Find AI coding-agent dev servers that accidentally listen on `0.0.0.0`, `[::]`, or a LAN address instead of localhost.

## Why Now

AI coding agents increasingly launch preview servers, mock APIs, MCP tools, and browser automation helpers on behalf of developers. Current GitHub Trending and Hacker News signals show strong momentum around agent harnesses, Claude/Codex plugins, codebase memory tools, and local-first developer CLIs. The new pain is simple: an agent can start a useful local service, then leave it reachable from more places than intended.

This tool is intentionally narrow. It turns `netstat` or `ss` output into a focused exposure report that a developer can paste into a PR, CI log, or agent handoff.

## Install

```bash
npm install -g coding-agent-localhost-exposure-checker
```

Or run from a clone:

```bash
npm test
node src/cli.js --input examples/netstat.txt
```

## Quick Start

Check a captured listener list:

```bash
netstat -ano -p tcp > netstat.txt
coding-agent-localhost-exposure-checker --input netstat.txt --fail-on-high
```

Check the current machine:

```bash
coding-agent-localhost-exposure-checker --live --fail-on-high
```

Allow an intentionally exposed port:

```bash
coding-agent-localhost-exposure-checker --live --allow-port 8080
```

## Output

The default output is Markdown. JSON is available for automation:

```bash
coding-agent-localhost-exposure-checker --input examples/netstat.txt --format json
```

## What It Catches

- `0.0.0.0:<port>` listeners
- `[::]:<port>` listeners
- Non-loopback LAN listeners
- Windows `netstat` and common Linux/macOS `ss` or `netstat` output

## What It Avoids

- It does not scan the network.
- It does not kill processes.
- It does not decide whether an exposed service is malicious.

## Roadmap

- Process name enrichment from PID
- GitHub Actions annotation output
- Agent-specific presets for common preview servers

## Development

```bash
npm test
npm run check
```

## License

MIT
