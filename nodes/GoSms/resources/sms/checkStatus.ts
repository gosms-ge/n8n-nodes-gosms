import type { INodeProperties } from 'n8n-workflow';

export const checkStatusFields: INodeProperties[] = [
	{
		displayName: 'Message ID',
		name: 'messageId',
		type: 'number',
		required: true,
		default: 0,
		description: 'The message ID returned from the Send SMS response',
		displayOptions: {
			show: {
				resource: ['sms'],
				operation: ['checkStatus'],
			},
		},
		routing: {
			send: {
				type: 'body',
				property: 'messageId',
			},
		},
	},
];
