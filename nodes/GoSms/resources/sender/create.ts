import type { INodeProperties } from 'n8n-workflow';

export const createFields: INodeProperties[] = [
	{
		displayName: 'Sender Name',
		name: 'name',
		type: 'string',
		required: true,
		default: '',
		description: 'Sender name to register (requires approval before use)',
		displayOptions: {
			show: {
				resource: ['sender'],
				operation: ['create'],
			},
		},
		routing: {
			send: {
				type: 'body',
				property: 'name',
			},
		},
	},
];
