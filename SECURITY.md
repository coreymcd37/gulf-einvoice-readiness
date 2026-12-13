# Security Policy

## Scope

This repository holds the plugin manifest, the MCP connection file, the skills and the tool schemas for Gulf E-Invoicing Readiness. The hosted MCP server at `https://mcp.readyregs.com/mcp` is operated separately, and this policy covers it too.

## Data handling

- **Stateless validation.** Invoice XML and other payloads sent to the tools are processed in memory for the request and are not written to storage, logs or backups.
- **Usage metadata.** I keep the key ID, tool name, timestamp, response status and payload size so limits and billing work. No invoice content is kept.
- **API keys.** Keys are hashed at rest and shown once when created. They are sent in the `Authorization: Bearer` header only, never in a URL. Revoke a key at any time from your account.
- **ZATCA sandbox credentials.** Simulation credentials are stored encrypted in your ReadyRegs account and referenced by ID. The sandbox tool connects to ZATCA non-production environments only and cannot be pointed at production.
- **No secrets in prompts.** The plugin never asks you to paste keys, CSIDs, secrets or certificates into a chat.
- **Test data.** Please use synthetic or masked invoices when you are testing.

## Reporting a vulnerability

Please report security issues privately through GitHub: open a [private security advisory](https://github.com/coreymcd37/gulf-einvoice-readiness/security/advisories/new) on this repository. Please do not open a public issue for a vulnerability.

Include what you found, the steps to reproduce it, and the impact you see. I will acknowledge your report within 5 business days and keep you updated until it is fixed.

## Supported versions

Only the latest release receives security fixes.
