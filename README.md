# n8n-nodes-gosms

[![npm version](https://img.shields.io/npm/v/n8n-nodes-gosms.svg)](https://www.npmjs.com/package/n8n-nodes-gosms)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

[n8n](https://n8n.io/) community node for the [GoSMS.GE](https://gosms.ge) SMS gateway. Send SMS messages, manage OTP verification, create sender names, check balances, and manage the opt-out blacklist — all from your n8n workflows.

## Installation

In your n8n instance:

1. Go to **Settings > Community Nodes**
2. Click **Install a community node**
3. Enter `n8n-nodes-gosms`
4. Click **Install**

## Credentials

You need a GoSMS.GE API key:

1. Register at [gosms.ge](https://gosms.ge)
2. Create an API key in your dashboard
3. In n8n, go to **Credentials > New Credential > GoSMS.GE API**
4. Paste your API key

## Operations

### SMS

| Operation | Description |
|-----------|-------------|
| **Send** | Send an SMS to a single recipient |
| **Send Bulk** | Send an SMS to multiple recipients (max 1000) |
| **Check Status** | Check the delivery status of a sent message |

### OTP

| Operation | Description |
|-----------|-------------|
| **Send** | Send a one-time password SMS |
| **Verify** | Verify an OTP code |

### Sender

| Operation | Description |
|-----------|-------------|
| **Create** | Register a new sender name (requires approval) |

### Account

| Operation | Description |
|-----------|-------------|
| **Check Balance** | Check your remaining SMS balance |

### Blacklist

Manage opt-outs (numbers that must not receive advertising SMS). Your API key needs the blacklist permissions (read for Check / Get Many, write for Add, delete for Remove).

| Operation | Description |
|-----------|-------------|
| **Check** | Check whether numbers are blacklisted (max 1000). One output item per number: `input`, `number`, `blocked`, `invalid` |
| **Get Many** | List blacklist entries ordered by last update. **Return All** follows the cursor through every page; otherwise up to **Limit** (1-500). Filters: short code (all / only without short code / a specific one), **Number Prefix**, **Updated Since**. One output item per entry |
| **Add** | Add numbers to the blacklist (max 1000). One output item per number with `status`: `added`, `exists` or `invalid` |
| **Remove** | Remove numbers from the blacklist (max 100 per request, 1000 per API key per day). One output item per number with `status`: `removed`, `not_found` or `invalid` |

- **Phone Numbers** accept a comma- or newline-separated list.
- **Destination Address** is the optional short code (opt-out number). Leave it empty to apply to the whole organization; for Check, any opt-out in the organization blocks the number.
- **Remove** needs the delete permission, which only a GoSMS.GE admin can enable for your key. Removing a number lets advertising reach that person again.
- **Incremental sync**: pass the `updatedAt` of the last entry you processed as **Updated Since** on the next run. With Updated Since set, removed entries are returned too (`deleted: true`).
- These endpoints authenticate with the `X-Api-Key` header; the node does this automatically with the same GoSMS.GE API credential.

## Example Workflows

### Send SMS on form submission

```
Manual Trigger → GoSMS.GE (Send SMS)
```

Configure the GoSMS.GE node:
- **Resource**: SMS
- **Operation**: Send
- **Sender Name**: `MyBrand`
- **Phone Number**: `995555123456`
- **Message Text**: `Your order has been confirmed!`

### OTP verification flow

```
Webhook → GoSMS.GE (Send OTP) → Respond to Webhook
Webhook → GoSMS.GE (Verify OTP) → IF (verified) → ...
```

1. Send OTP: returns a `hash` in the response
2. Store the `hash` and pass it to the Verify step along with the user's code

## Character Limits

| Encoding | Per SMS | Max Total | Max Segments |
|----------|---------|-----------|--------------|
| Latin (GSM-7) | 160 chars | 918 chars | 6 |
| Unicode (Georgian) | 70 chars | 402 chars | 6 |

## Releasing

Releases are published from GitHub Actions (`.github/workflows/release.yml`) with npm Trusted Publishing, so no npm token is needed and the package gets provenance:

1. Bump `version` in `package.json` (and `package-lock.json`) in a PR and merge it.
2. Tag the merge commit and push the tag: `git tag vX.Y.Z && git push origin vX.Y.Z`.

The workflow checks that the tag matches `package.json`, builds, runs the live smoke test against the packed package (one real request to the GoSMS.GE API with an invalid key; must print `PASS`, as the API answers errorCode 100), and only then publishes to npm and creates the GitHub release. You can run the same smoke test locally with `npm run smoke`.

## Links

- [GoSMS.GE](https://gosms.ge)
- [API Documentation](https://api.gosms.ge)
- [GitHub](https://github.com/gosms-ge/n8n-nodes-gosms)
- [npm](https://www.npmjs.com/package/n8n-nodes-gosms)

## License

MIT
