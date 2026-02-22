import type { INodeProperties } from 'n8n-workflow';

export const verifyOtpFields: INodeProperties[] = [
	{
		displayName: 'Phone Number',
		name: 'phone',
		type: 'string',
		required: true,
		default: '',
		placeholder: '995555123456',
		description: 'Phone number that received the OTP',
		displayOptions: {
			show: {
				resource: ['otp'],
				operation: ['verify'],
			},
		},
		routing: {
			send: {
				type: 'body',
				property: 'phone',
			},
		},
	},
	{
		displayName: 'Hash',
		name: 'hash',
		type: 'string',
		required: true,
		default: '',
		description: 'Hash returned from the Send OTP response',
		displayOptions: {
			show: {
				resource: ['otp'],
				operation: ['verify'],
			},
		},
		routing: {
			send: {
				type: 'body',
				property: 'hash',
			},
		},
	},
	{
		displayName: 'Code',
		name: 'code',
		type: 'string',
		required: true,
		default: '',
		placeholder: '1234',
		description: 'OTP code entered by the user',
		displayOptions: {
			show: {
				resource: ['otp'],
				operation: ['verify'],
			},
		},
		routing: {
			send: {
				type: 'body',
				property: 'code',
			},
		},
	},
];
