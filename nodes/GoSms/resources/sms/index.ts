import type { INodeProperties } from 'n8n-workflow';
import { sendFields } from './send';
import { sendBulkFields } from './sendBulk';
import { checkStatusFields } from './checkStatus';

const operations: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: {
		show: {
			resource: ['sms'],
		},
	},
	options: [
		{
			name: 'Send',
			value: 'send',
			description: 'Send an SMS message to a single recipient',
			routing: {
				request: {
					method: 'POST',
					url: '/api/sendsms',
				},
			},
			action: 'Send SMS',
		},
		{
			name: 'Send Bulk',
			value: 'sendBulk',
			description: 'Send an SMS message to multiple recipients (max 1000)',
			routing: {
				request: {
					method: 'POST',
					url: '/api/sendbulk',
				},
			},
			action: 'Send bulk SMS',
		},
		{
			name: 'Check Status',
			value: 'checkStatus',
			description: 'Check the delivery status of a sent message',
			routing: {
				request: {
					method: 'POST',
					url: '/api/checksms',
				},
			},
			action: 'Check message status',
		},
	],
	default: 'send',
};

export const smsDescription: INodeProperties[] = [
	operations,
	...sendFields,
	...sendBulkFields,
	...checkStatusFields,
];
