import type { INodeType, INodeTypeDescription } from 'n8n-workflow';

import { smsDescription } from './resources/sms';
import { otpDescription } from './resources/otp';
import { senderDescription } from './resources/sender';
import { accountDescription } from './resources/account';
import { blacklistDescription } from './resources/blacklist';

export class GoSms implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'GoSMS.GE',
		name: 'goSms',
		icon: 'file:gosms.svg',
		group: ['output'],
		version: 1,
		subtitle: '={{$parameter["operation"] + " " + $parameter["resource"]}}',
		description: 'Send SMS, manage OTP, check balance, and manage the opt-out blacklist using the GoSMS.GE gateway',
		defaults: {
			name: 'GoSMS.GE',
		},
		usableAsTool: true,
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'goSmsApi',
				required: true,
			},
		],
		requestDefaults: {
			baseURL: 'https://api.gosms.ge',
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'SMS',
						value: 'sms',
					},
					{
						name: 'OTP',
						value: 'otp',
					},
					{
						name: 'Sender',
						value: 'sender',
					},
					{
						name: 'Account',
						value: 'account',
					},
					{
						name: 'Blacklist',
						value: 'blacklist',
					},
				],
				default: 'sms',
			},
			...smsDescription,
			...otpDescription,
			...senderDescription,
			...accountDescription,
			...blacklistDescription,
		],
	};
}
