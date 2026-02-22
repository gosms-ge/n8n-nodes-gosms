import type { INodeProperties } from 'n8n-workflow';
import { checkBalanceFields } from './checkBalance';

const operations: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: {
		show: {
			resource: ['account'],
		},
	},
	options: [
		{
			name: 'Check Balance',
			value: 'checkBalance',
			description: 'Check the current SMS balance of your account',
			routing: {
				request: {
					method: 'POST',
					url: '/api/sms-balance',
				},
			},
			action: 'Check balance',
		},
	],
	default: 'checkBalance',
};

export const accountDescription: INodeProperties[] = [
	operations,
	...checkBalanceFields,
];
