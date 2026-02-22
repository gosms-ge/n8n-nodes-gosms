import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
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

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			body: {
				api_key: '={{$credentials.apiKey}}',
			},
		},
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
