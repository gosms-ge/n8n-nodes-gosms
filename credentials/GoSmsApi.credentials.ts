import type {
	IAuthenticate,
	ICredentialDataDecryptedObject,
	ICredentialTestRequest,
	IDataObject,
	IHttpRequestOptions,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

// Node globals, declared locally so the package doesn't need @types/node.
declare const require: (id: string) => unknown;
declare const process: { env: Record<string, string | undefined> };

/** Version of this package, read from its own package.json (no duplicated constant). */
function readPackageVersion(): string {
	// Compiled file lives in dist/credentials/, the source in credentials/.
	for (const path of ['../../package.json', '../package.json']) {
		try {
			const pkg = require(path) as { name?: string; version?: string };
			if (pkg.name === 'n8n-nodes-gosms' && pkg.version) return pkg.version;
		} catch {
			// try the next location
		}
	}
	return 'unknown';
}

/** n8n version, only when the runtime exposes it cleanly (official images set N8N_VERSION). */
function readN8nVersion(): string | undefined {
	const v = process.env.N8N_VERSION;
	return v && /^\d+\.\d+\.\d+[0-9A-Za-z.+-]*$/.test(v) ? v : undefined;
}

const n8nVersion = readN8nVersion();
export const USER_AGENT = `n8n-nodes-gosms/${readPackageVersion()} ${n8nVersion ? `n8n/${n8nVersion}` : 'n8n'}`;

export class GoSmsApi implements ICredentialType {
	name = 'goSmsApi';
	displayName = 'GoSMS.GE API';
	documentationUrl = 'https://gosms.ge';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'Your API key from https://gosms.ge',
		},
	];

	// Every request (including the credential test) gets the SDK User-Agent.
	// Most endpoints take the key as `api_key` in the JSON body. The public blacklist API
	// accepts it ONLY in the X-Api-Key header (a key in the query is rejected), so those
	// requests get the header and nothing in the body or query.
	authenticate: IAuthenticate = async (
		credentials: ICredentialDataDecryptedObject,
		requestOptions: IHttpRequestOptions,
	): Promise<IHttpRequestOptions> => {
		const apiKey = credentials.apiKey as string;
		const headers = { ...(requestOptions.headers ?? {}), 'User-Agent': USER_AGENT };
		if (isHeaderAuthUrl(requestOptions.url)) {
			return { ...requestOptions, headers: { ...headers, 'X-Api-Key': apiKey } };
		}
		const body =
			requestOptions.body && typeof requestOptions.body === 'object'
				? (requestOptions.body as IDataObject)
				: {};
		return { ...requestOptions, headers, body: { ...body, api_key: apiKey } };
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.gosms.ge',
			url: '/api/sms-balance',
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
		},
	};
}

/** Endpoints that take the API key in the X-Api-Key header instead of the body. */
function isHeaderAuthUrl(url: string | undefined): boolean {
	return /\/api\/public\/blacklist(?:[/?#]|$)/.test(url ?? '');
}
