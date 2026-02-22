import type { INodeProperties } from 'n8n-workflow';

export const sendOtpFields: INodeProperties[] = [
	{
		displayName: 'Phone Number',
		name: 'phone',
		type: 'string',
		required: true,
		default: '',
		placeholder: '995555123456',
		description: 'Recipient phone number (e.g., 995555123456)',
		displayOptions: {
			show: {
				resource: ['otp'],
				operation: ['send'],
			},
		},
		routing: {
			send: {
				type: 'body',
				property: 'phone',
			},
		},
	},
];
