import type { INodeProperties } from 'n8n-workflow';
import { createFields } from './create';

const operations: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: {
		show: {
			resource: ['sender'],
		},
	},
	options: [
		{
			name: 'Create',
			value: 'create',
			description: 'Register a new sender name',
			routing: {
				request: {
					method: 'POST',
					url: '/api/sender',
				},
			},
			action: 'Create sender name',
		},
	],
	default: 'create',
};

export const senderDescription: INodeProperties[] = [
	operations,
	...createFields,
];
