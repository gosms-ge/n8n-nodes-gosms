#!/usr/bin/env node
/*
 * Live smoke test: one real request to the production GoSMS.GE API with a deliberately
 * invalid key, made by the BUILT node package exactly the way n8n's declarative routing
 * would, and expecting the API's errorCode 100 error to come back.
 *
 * Usage: node scripts/smoke.js [package-root]
 *   package-root defaults to this repo (uses its dist/). In CI it points at the packed
 *   tarball installed into an empty project, or at the latest version from npm.
 *
 * Proves: the node's base URL + operation URL, HTTP method, JSON body, the credential's
 * authenticate (api_key / headers) and the API's error shape all line up end-to-end.
 * Does NOT prove: that n8n itself loads the package, renders the UI, or runs its own
 * routing engine; this harness re-implements the small part of that engine the Check
 * Balance operation uses (requestDefaults + operation routing + credential authenticate).
 *
 * No real key or secret is used, nothing is sent, no other endpoint is called.
 */
'use strict';

const path = require('path');

const API_KEY = 'invalid-smoke-test-key';
const EXPECTED_ERROR_CODE = 100;
const ATTEMPTS = 3;
const RETRY_DELAY_MS = 10_000;

const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));

function load(rel) {
	return require(path.join(root, rel));
}

/** Resolves `={{$credentials.apiKey}}`-style values the way n8n's expression engine would for these simple cases. */
function resolveExpression(value, credentials) {
	if (typeof value !== 'string' || !value.startsWith('=')) return value;
	const m = value.match(/^=\{\{\s*\$credentials\.(\w+)\s*\}\}$/);
	if (!m) throw new Error(`smoke harness cannot evaluate expression ${value}`);
	return credentials[m[1]];
}

/** Applies a credential's authenticate exactly as n8n does: a function is called, a generic object is merged. */
async function authenticate(credentialType, credentials, requestOptions) {
	const auth = credentialType.authenticate;
	if (typeof auth === 'function') return auth(credentials, requestOptions);
	if (auth && auth.type === 'generic') {
		const out = { ...requestOptions };
		for (const target of ['body', 'headers', 'qs']) {
			const props = auth.properties[target];
			if (!props) continue;
			const resolved = {};
			for (const [k, v] of Object.entries(props)) resolved[k] = resolveExpression(v, credentials);
			out[target] = { ...(out[target] || {}), ...resolved };
		}
		if (auth.properties.auth) throw new Error('smoke harness does not support generic basic auth');
		return out;
	}
	if (auth) throw new Error(`unsupported authenticate shape: ${JSON.stringify(auth)}`);
	return requestOptions;
}

/** Builds request options for Account > Check Balance from the node description (not hard-coded). */
function buildBalanceRequest(description) {
	const opProp = description.properties.find(
		(p) =>
			p.name === 'operation' &&
			p.displayOptions &&
			p.displayOptions.show &&
			(p.displayOptions.show.resource || []).includes('account'),
	);
	if (!opProp) throw new Error('node has no Account operation');
	const op = opProp.options.find((o) => o.value === 'checkBalance');
	if (!op || !op.routing || !op.routing.request) throw new Error('node has no Check Balance routing');
	const defaults = description.requestDefaults || {};
	return {
		qs: {},
		body: {},
		...defaults,
		headers: { ...(defaults.headers || {}) },
		...op.routing.request,
	};
}

/** Minimal stand-in for n8n's httpRequest: JSON in/out, non-2xx becomes an error carrying the response. */
async function httpRequest(options) {
	const url = buildUrl(options.baseURL, options.url);
	for (const [k, v] of Object.entries(options.qs || {})) if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
	const headers = { ...(options.headers || {}) };
	if (!Object.keys(headers).some((h) => h.toLowerCase() === 'user-agent')) headers['User-Agent'] = 'n8n';
	const method = (options.method || 'GET').toUpperCase();
	const hasBody = options.body && Object.keys(options.body).length > 0 && method !== 'GET';
	const res = await fetch(url, {
		method,
		headers,
		body: hasBody ? JSON.stringify(options.body) : undefined,
		signal: AbortSignal.timeout(30_000),
	});
	const text = await res.text();
	let body;
	try {
		body = text ? JSON.parse(text) : undefined;
	} catch {
		body = text;
	}
	if (!res.ok) {
		const err = new Error(`HTTP ${res.status}`);
		err.httpCode = res.status;
		err.responseBody = body;
		err.url = url.toString();
		throw err;
	}
	return { statusCode: res.status, body, url: url.toString() };
}

/** Joins baseURL and url the way axios (used by n8n) does: plain concatenation unless url is absolute. */
function buildUrl(baseURL, url) {
	if (/^[a-z][a-z\d+.-]*:\/\//i.test(url) || !baseURL) return new URL(url);
	return new URL(`${baseURL.replace(/\/+$/, '')}/${url.replace(/^\/+/, '')}`);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
	const pkg = load('package.json');
	console.log(`smoke: ${pkg.name}@${pkg.version} from ${root}`);
	const { GoSmsApi } = load('dist/credentials/GoSmsApi.credentials.js');
	const { GoSms } = load('dist/nodes/GoSms/GoSms.node.js');

	const credentialType = new GoSmsApi();
	const base = buildBalanceRequest(new GoSms().description);
	const options = await authenticate(credentialType, { apiKey: API_KEY }, base);
	console.log(`smoke: ${options.method} ${buildUrl(options.baseURL, options.url).toString()}`);

	for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
		try {
			const res = await httpRequest(options);
			console.error(`FAIL: request succeeded (HTTP ${res.statusCode}) with an invalid key: ${JSON.stringify(res.body)}`);
			return 1;
		} catch (err) {
			const retryable = err.httpCode === undefined || err.httpCode >= 500;
			if (err.httpCode === undefined) console.error(`attempt ${attempt}: network error: ${err.cause ? err.cause.message || err.cause.code : err.message}`);
			else console.error(`attempt ${attempt}: HTTP ${err.httpCode} from ${err.url}: ${JSON.stringify(err.responseBody)}`);

			if (!retryable) {
				const code = err.responseBody && typeof err.responseBody === 'object' ? err.responseBody.errorCode : undefined;
				if (code === EXPECTED_ERROR_CODE) {
					console.log(`PASS: API returned errorCode ${code} (${err.responseBody.message}) as an n8n error (HTTP ${err.httpCode})`);
					return 0;
				}
				console.error(`FAIL: expected an error with errorCode ${EXPECTED_ERROR_CODE}, got HTTP ${err.httpCode} errorCode ${code}`);
				return 1;
			}
			if (attempt < ATTEMPTS) await sleep(RETRY_DELAY_MS);
		}
	}
	console.error(`FAIL: no usable response after ${ATTEMPTS} attempts`);
	return 1;
}

main().then(
	(code) => process.exit(code),
	(err) => {
		console.error('FAIL:', err && err.stack ? err.stack : err);
		process.exit(1);
	},
);
