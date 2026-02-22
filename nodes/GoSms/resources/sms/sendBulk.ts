import type { INodeProperties } from 'n8n-workflow';

export const sendBulkFields: INodeProperties[] = [
	{
		displayName: 'Sender Name',
		name: 'from',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'GOSMS.GE',
		description: 'Sender name (must be registered and approved on GoSMS.GE)',
		displayOptions: {
			show: {
				resource: ['sms'],
				operation: ['sendBulk'],
			},
		},
		routing: {
			send: {
				type: 'body',
				property: 'from',
			},
		},
	},
	{
		displayName: 'Phone Numbers',
		name: 'to',
		type: 'string',
		required: true,
		default: '',
		placeholder: '995555111111, 995555222222',
		description: 'Comma-separated list of recipient phone numbers (max 1000)',
		displayOptions: {
			show: {
				resource: ['sms'],
				operation: ['sendBulk'],
			},
		},
		routing: {
			send: {
				type: 'body',
				property: 'to',
				value: '={{ $value.split(",").map(p => p.trim()).filter(p => p) }}',
			},
		},
	},
	{
		displayName: 'Message Text',
		name: 'text',
		type: 'string',
		typeOptions: {
			rows: 4,
		},
		required: true,
		default: '',
		description: 'SMS message text. Latin: max 918 chars (6 segments). Unicode: max 402 chars (6 segments).',
		displayOptions: {
			show: {
				resource: ['sms'],
				operation: ['sendBulk'],
			},
		},
		routing: {
			send: {
				type: 'body',
				property: 'text',
			},
		},
	},
	{
		displayName: 'Urgent',
		name: 'urgent',
		type: 'boolean',
		default: false,
		description: 'Whether to deliver even if the recipient has blocked messages (system messages only, not advertising)',
		displayOptions: {
			show: {
				resource: ['sms'],
				operation: ['sendBulk'],
			},
		},
		routing: {
			send: {
				type: 'body',
				property: 'urgent',
			},
		},
	},
	{
		displayName: 'No SMS Number',
		name: 'noSmsNumber',
		type: 'string',
		default: '',
		description: 'Phone number where recipients can send SMS to opt-out (for advertising campaigns)',
		displayOptions: {
			show: {
				resource: ['sms'],
				operation: ['sendBulk'],
			},
		},
		routing: {
			send: {
				type: 'body',
				property: 'noSmsNumber',
			},
		},
	},
];
