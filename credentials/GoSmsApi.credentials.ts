import type {
	IAuthenticate,
	ICredentialDataDecryptedObject,
	ICredentialTestRequest,
	IDataObject,
	IHttpRequestOptions,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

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

	// Most endpoints take the key as `api_key` in the JSON body. The public blacklist API
	// accepts it ONLY in the X-Api-Key header (a key in the query is rejected), so those
	// requests get the header and nothing in the body or query.
	authenticate: IAuthenticate = async (
		credentials: ICredentialDataDecryptedObject,
		requestOptions: IHttpRequestOptions,
	): Promise<IHttpRequestOptions> => {
		const apiKey = credentials.apiKey as string;
		if (isHeaderAuthUrl(requestOptions.url)) {
			return {
				...requestOptions,
				headers: { ...(requestOptions.headers ?? {}), 'X-Api-Key': apiKey },
			};
		}
		const body =
			requestOptions.body && typeof requestOptions.body === 'object'
				? (requestOptions.body as IDataObject)
				: {};
		return { ...requestOptions, body: { ...body, api_key: apiKey } };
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
