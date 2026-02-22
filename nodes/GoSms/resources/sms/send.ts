import type { INodeProperties } from 'n8n-workflow';

export const sendFields: INodeProperties[] = [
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
				operation: ['send'],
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
		displayName: 'Phone Number',
		name: 'to',
		type: 'string',
		required: true,
		default: '',
		placeholder: '995555123456',
		description: 'Recipient phone number (e.g., 995555123456 or 555123456)',
		displayOptions: {
			show: {
				resource: ['sms'],
				operation: ['send'],
			},
		},
		routing: {
			send: {
				type: 'body',
				property: 'to',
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
				operation: ['send'],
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
				operation: ['send'],
			},
		},
		routing: {
			send: {
				type: 'body',
				property: 'urgent',
			},
		},
	},
];
