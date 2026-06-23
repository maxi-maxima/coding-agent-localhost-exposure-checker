import assert from "node:assert/strict";
import { test } from "node:test";
import { analyzeListeners, renderMarkdown } from "../src/index.js";

test("flags wildcard listeners while ignoring loopback and allowed ports", () => {
  const sample = `
TCP    0.0.0.0:5173        0.0.0.0:0        LISTENING       1234
TCP    127.0.0.1:3000      0.0.0.0:0        LISTENING       5678
tcp    LISTEN 0 511 [::]:8080               [::]:*
tcp    LISTEN 0 128 192.168.1.10:9000       0.0.0.0:* users:(("node",pid=1,fd=21))
`;

  const report = analyzeListeners(sample, { allowPorts: [9000] });

  assert.equal(report.findings.length, 2);
  assert.deepEqual(
    report.findings.map((finding) => finding.port),
    [5173, 8080],
  );
  assert.equal(report.summary.high, 2);
  assert.equal(report.summary.safe, 2);

  const markdown = renderMarkdown(report);
  assert.match(markdown, /0\.0\.0\.0:5173/);
  assert.match(markdown, /Bind the server to 127\.0\.0\.1/);
});
