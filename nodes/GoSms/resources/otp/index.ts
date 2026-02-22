import type { INodeProperties } from 'n8n-workflow';
import { sendOtpFields } from './send';
import { verifyOtpFields } from './verify';

const operations: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: {
		show: {
			resource: ['otp'],
		},
	},
	options: [
		{
			name: 'Send',
			value: 'send',
			description: 'Send an OTP (One-Time Password) SMS',
			routing: {
				request: {
					method: 'POST',
					url: '/api/otp/send',
				},
			},
			action: 'Send OTP',
		},
		{
			name: 'Verify',
			value: 'verify',
			description: 'Verify an OTP code',
			routing: {
				request: {
					method: 'POST',
					url: '/api/otp/verify',
				},
			},
			action: 'Verify OTP',
		},
	],
	default: 'send',
};

export const otpDescription: INodeProperties[] = [
	operations,
	...sendOtpFields,
	...verifyOtpFields,
];
