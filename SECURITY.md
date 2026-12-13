# Security Policy

## Scope

This repository holds the plugin manifest, the MCP connection files, the client configs, the skills and the tool schemas for Gulf E-Invoicing Readiness. The hosted MCP server at `https://mcp.readyregs.com/mcp` is operated separately, and this policy covers it too.

## Data handling

- **Stateless processing.** Invoice XML, CSV and JSON sent to the tools are processed in memory for the request and are not written to storage, logs or backups.
- **What is kept.** Usage counters per account and meter, batch summaries (counts and rule IDs, no invoice content) so readiness reports can be built, and telemetry limited to tool, plan, outcome, error code, duration, units and country. No invoice content is kept.
- **Callers without a key.** They are counted by a salted hash of the IP address. The address itself is not stored.
- **API keys.** Keys are hashed at rest and shown once when created. They are sent in the `Authorization: Bearer` header only, never in a URL. Revoke a key at any time from your account.
- **ZATCA sandbox credentials.** Compliance CSIDs and secrets are stored encrypted (AES-256-GCM) in your ReadyRegs account and referenced by ID. They are never returned by the API. The sandbox tool connects to ZATCA non-production environments only and cannot be pointed at production.
- **Runaway agents.** Per-minute rate limits, a daily call cap and a loop guard stop an agent that keeps repeating the same call.
- **No secrets in prompts.** The plugin never asks you to paste keys, CSIDs, secrets or certificates into a chat.
- **Test data.** Please use synthetic or masked invoices when you are testing.

## Reporting a vulnerability

Please report security issues privately through GitHub: open a [private security advisory](https://github.com/coreymcd37/gulf-einvoice-readiness/security/advisories/new) on this repository. Please do not open a public issue for a vulnerability.

Include what you found, the steps to reproduce it, and the impact you see. I will acknowledge your report within 5 business days and keep you updated until it is fixed.

## Supported versions

Only the latest release receives security fixes.
