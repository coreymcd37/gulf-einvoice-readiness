---
name: readyregs-switch-api-key
description: Apply a ReadyRegs API key, or switch the ReadyRegs connection to a new API key, in the user's MCP configuration. Use when someone pastes a ReadyRegs API key (it starts with rr_live_), says they have a new key, or asks to set up, change or replace the key the Gulf E-Invoicing Readiness plugin or the readyregs MCP server uses.
---

# Switch the ReadyRegs API key

Applies a ReadyRegs API key to the user's own MCP configuration in one confirmed step. The key is a secret: it is never printed in full, never put in a URL, and never written into a file that git tracks.

## When to use

- The user pastes a ReadyRegs API key and wants it used for the ReadyRegs tools.
- The user says they have a new ReadyRegs API key and wants to switch to it.
- The user asks where the ReadyRegs key goes or how to change it.

Do not use it to create, revoke or rotate keys, and do not ask the user for any other secret.

## Inputs

- The ReadyRegs API key the user pasted. Keys issued by the server match `^rr_live_[A-Za-z0-9]{12}_[A-Za-z0-9_-]{32,64}$`: the prefix `rr_live_`, a 12-character key ID, an underscore, and a 32 to 64 character secret.
- The MCP configuration in use. Look in this order:
  1. The project file `.cursor/mcp.json`.
  2. The global file `~/.cursor/mcp.json`.
  3. The plugin install of Gulf E-Invoicing Readiness. Its `mcp.json` sends `Authorization: Bearer ${READYREGS_API_KEY}`, and the value of `READYREGS_API_KEY` is set by the user in the plugin settings, not in a file the agent edits.
- The ReadyRegs entry is the server whose `url` is `https://mcp.readyregs.com/mcp`. It is normally named `readyregs`.

## Sequence

1. Trim whitespace from the pasted key and check its format (see Validation). Refer to it from here on only by its last 4 characters, as `••••` plus those 4 characters.
2. Check the key with the server before changing anything: send `GET https://mcp.readyregs.com/v1/usage` with the header `Authorization: Bearer <key>`, passing the key through an environment variable or standard input so it does not appear in the command text or its output. A `200` response includes a `plan` field. A `401` means the key is invalid or revoked: stop and tell the user, without changing any file.
3. Find every ReadyRegs entry in the configuration files above. If more than one file defines a ReadyRegs entry, list each file and its ReadyRegs header line, with any key masked to its last 4 characters, and let the user say which one to change.
4. Decide what to change, based on how the entry holds the key:
   - **Plugin install** (`${READYREGS_API_KEY}` plugin variable): do not edit the installed plugin files, which are read-only and replaced on update. Tell the user to open the plugin's settings (Plugins, then Configure), paste the new key into `READYREGS_API_KEY` and save.
   - **Environment reference** (`Bearer ${env:READYREGS_API_KEY}`): keep the reference as it is. The key belongs in the `READYREGS_API_KEY` environment variable that the app reads when it starts. Tell the user to update that variable, for example in the shell profile or system environment they already use for it. Do not replace the reference with the key itself.
   - **Literal key or no key in the header**: replace only the `Authorization` header value of the ReadyRegs entry with `Bearer <new key>`. If the entry has no `headers` object, add one with that header. If the file is tracked by git and not ignored, do not write the literal key: propose changing the header to `Bearer ${env:READYREGS_API_KEY}` instead and tell the user to set that environment variable.
5. If a file has to change, follow the Approval section before writing. Then back up the file next to itself as `<name>.readyregs-backup`, keeping the same permissions, and make the edit with a JSON-aware edit that changes only the ReadyRegs entry. Keep the rest of the file as it was.
6. Parse the edited file to confirm it is valid JSON and that only the ReadyRegs entry changed. If either check fails, restore the backup and tell the user.
7. Tell the user how to make the new key take effect (see Return). Do not claim the connection was reloaded.
8. After the user says the connection was reloaded, confirm the switch: run `validate_invoice` on a small synthetic invoice and read `quota.plan` from the result. The plan name it reports should match the `plan` returned by `/v1/usage` for the new key in step 2. If it still shows the old plan, the connection has not picked up the new key yet.

## Validation

- Accept the key only if it matches `^rr_live_[A-Za-z0-9]{12}_[A-Za-z0-9_-]{32,64}$`. If it does not, say the key does not look like a ReadyRegs API key and stop. Do not guess or repair it.
- Never repeat the full key in chat, logs, summaries or commit messages. Show only its last 4 characters.
- Never put the key in a URL or query string.
- Before editing, check whether the file is tracked by git (`git ls-files --error-unmatch <file>`) and whether it is ignored (`git check-ignore <file>`). Warn the user if it is tracked and not ignored, and never write a literal key into such a file.
- Edit only the ReadyRegs entry. Leave every other server, and every other field of the ReadyRegs entry, unchanged.
- Back up before writing, and restore the backup if the result is not valid JSON or changed anything outside the ReadyRegs entry.
- Keep the backup file out of git. Delete it once the user confirms the new key works, and tell them it was deleted.
- Do not print the contents of the configuration file in chat if it holds other secrets. Show only the ReadyRegs header line, with any key masked to its last 4 characters.

## Return

Tell the user:
- Whether the key was applied, and where: the file and entry, the environment variable, or the plugin setting.
- The key, shown only by its last 4 characters.
- The plan name the server returned for the new key, in plain words, for example "The server reports this key is on the builder plan."
- The one action they need to take for the new key to take effect: in Cursor, fully quit and reopen Cursor, because toggling or refreshing the server does not always reload a remote server's settings. For a plugin setting changed in the dashboard, the same restart applies if the next call still uses the old key. In Grok Bot, ask them to reconnect the ReadyRegs plugin if the next call still uses the old key.
- After the check in step 8, whether the connection is now using the new key.

## Approval

Changing a local configuration file needs one clear yes from the user before anything is written.

1. Show the exact file path, the line number, and the current ReadyRegs `Authorization` line with any key masked to its last 4 characters.
2. Show the line as it will look after the change, again with the new key masked to its last 4 characters, and name the backup file that will be created.
3. Wait for a clear yes. Only then back up and write.
4. If the user says no or does not answer, change nothing.

Changing the plugin setting or an environment variable is done by the user, so the agent writes nothing in those cases.
