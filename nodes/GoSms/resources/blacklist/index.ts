import type { INodeProperties } from 'n8n-workflow';
import {
	buildAddRequest,
	buildCheckRequest,
	buildListRequest,
	buildRemoveRequest,
	MAX_LIST_LIMIT,
	paginateList,
} from './helpers';

// All blacklist endpoints authenticate with the X-Api-Key header only. The credential's
// authenticate() switches to that header for /api/public/blacklist URLs, so the key is
// never put in the body or query for these operations.

const operations: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: {
		show: {
			resource: ['blacklist'],
		},
	},
	options: [
		{
			name: 'Add',
			value: 'add',
			description: 'Add phone numbers to the blacklist (opt-out), max 1000 per request',
			routing: {
				request: {
					method: 'POST',
					url: '/api/public/blacklist',
				},
				send: {
					preSend: [buildAddRequest],
				},
				output: {
					postReceive: [{ type: 'rootProperty', properties: { property: 'results' } }],
				},
			},
			action: 'Add numbers to the blacklist',
		},
		{
			name: 'Check',
			value: 'check',
			description: 'Check whether phone numbers are blacklisted, max 1000 per request',
			routing: {
				request: {
					method: 'POST',
					url: '/api/public/blacklist/check',
				},
				send: {
					preSend: [buildCheckRequest],
				},
				output: {
					postReceive: [{ type: 'rootProperty', properties: { property: 'results' } }],
				},
			},
			action: 'Check blacklisted numbers',
		},
		{
			name: 'Get Many',
			value: 'list',
			description:
				'List blacklist entries, ordered by last update (with Updated Since, removed entries are included with deleted=true)',
			routing: {
				request: {
					method: 'GET',
					url: '/api/public/blacklist',
				},
				send: {
					preSend: [buildListRequest],
					paginate: true,
				},
				operations: {
					pagination: paginateList,
				},
			},
			action: 'Get many blacklist entries',
		},
		{
			name: 'Remove',
			value: 'remove',
			description: 'Remove phone numbers from the blacklist, max 100 per request',
			routing: {
				request: {
					method: 'DELETE',
					url: '/api/public/blacklist',
				},
				send: {
					preSend: [buildRemoveRequest],
				},
				output: {
					postReceive: [{ type: 'rootProperty', properties: { property: 'results' } }],
				},
			},
			action: 'Remove numbers from the blacklist',
		},
	],
	default: 'check',
};

const fields: INodeProperties[] = [
	{
		displayName:
			'Removing needs the blacklist delete permission on your API key, which only a GoSMS.GE admin can enable. Removing a number lets advertising SMS reach that person again. Limits: 100 numbers per request, 1000 per API key per day.',
		name: 'removeNotice',
		type: 'notice',
		default: '',
		displayOptions: {
			show: {
				resource: ['blacklist'],
				operation: ['remove'],
			},
		},
	},
	{
		displayName: 'Phone Numbers',
		name: 'numbers',
		type: 'string',
		typeOptions: {
			rows: 4,
		},
		required: true,
		default: '',
		placeholder: '995555111111, 995555222222',
		description:
			'Phone numbers separated by commas or new lines (max 1000; max 100 for Remove)',
		displayOptions: {
			show: {
				resource: ['blacklist'],
				operation: ['check', 'add', 'remove'],
			},
		},
	},
	{
		displayName: 'Destination Address',
		name: 'destinationAddr',
		type: 'string',
		default: '',
		placeholder: '91234',
		description:
			'Optional short code (the opt-out number). Leave empty to apply to the whole organization: for Check, any opt-out in the organization blocks the number.',
		displayOptions: {
			show: {
				resource: ['blacklist'],
				operation: ['check', 'add', 'remove'],
			},
		},
	},
	{
		displayName: 'Short Code',
		name: 'shortCodeFilter',
		type: 'options',
		default: 'all',
		description: 'Which entries to return by short code (Destination Address)',
		options: [
			{
				name: 'All Entries',
				value: 'all',
				description: 'Do not filter by short code',
			},
			{
				name: 'Only Entries Without Short Code',
				value: 'none',
				description: 'Organization-wide opt-outs only',
			},
			{
				name: 'Specific Short Code',
				value: 'specific',
				description: 'Only entries for one short code',
			},
		],
		displayOptions: {
			show: {
				resource: ['blacklist'],
				operation: ['list'],
			},
		},
	},
	{
		displayName: 'Destination Address',
		name: 'destinationAddr',
		type: 'string',
		required: true,
		default: '',
		placeholder: '91234',
		description: 'The short code to list entries for',
		displayOptions: {
			show: {
				resource: ['blacklist'],
				operation: ['list'],
				shortCodeFilter: ['specific'],
			},
		},
	},
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		description: 'Whether to return all results or only up to a given limit',
		displayOptions: {
			show: {
				resource: ['blacklist'],
				operation: ['list'],
			},
		},
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: {
			minValue: 1,
			maxValue: MAX_LIST_LIMIT,
		},
		default: 50,
		description: 'Max number of results to return',
		displayOptions: {
			show: {
				resource: ['blacklist'],
				operation: ['list'],
				returnAll: [false],
			},
		},
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: {
			show: {
				resource: ['blacklist'],
				operation: ['list'],
			},
		},
		options: [
			{
				displayName: 'Number Prefix',
				name: 'number',
				type: 'string',
				default: '',
				placeholder: '995555',
				description: 'Only entries whose phone number starts with this prefix',
			},
			{
				displayName: 'Updated Since',
				name: 'updatedSince',
				type: 'string',
				default: '',
				placeholder: '2026-12-01T00:00:00Z',
				description:
					'Only entries updated at or after this time. RFC 3339, or the updatedAt value of the last entry from a previous run (for incremental sync). When set, removed entries are also returned (deleted=true); without it only current entries are returned.',
			},
		],
	},
];

export const blacklistDescription: INodeProperties[] = [operations, ...fields];
