import type {
	DeclarativeRestApiSettings,
	IDataObject,
	IExecutePaginationFunctions,
	IExecuteSingleFunctions,
	IHttpRequestOptions,
	INodeExecutionData,
} from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';

export const MAX_CHECK_NUMBERS = 1000;
export const MAX_ADD_ENTRIES = 1000;
export const MAX_REMOVE_ENTRIES = 100;
export const MAX_LIST_LIMIT = 500;

/**
 * Splits a comma/newline separated string (or an array coming from an expression)
 * into a clean list of phone numbers.
 */
export function parseNumbers(value: unknown): string[] {
	const parts = Array.isArray(value) ? value.map((v) => String(v)) : String(value ?? '').split(/[,\r\n]+/);
	return parts.map((p) => p.trim()).filter((p) => p !== '');
}

function getNumbers(this: IExecuteSingleFunctions, max: number): string[] {
	const numbers = parseNumbers(this.getNodeParameter('numbers'));
	if (numbers.length === 0) {
		throw new NodeOperationError(this.getNode(), 'Enter at least one phone number', {
			itemIndex: this.getItemIndex(),
		});
	}
	if (numbers.length > max) {
		throw new NodeOperationError(
			this.getNode(),
			`Too many phone numbers: ${numbers.length} (max ${max} per request)`,
			{ itemIndex: this.getItemIndex() },
		);
	}
	return numbers;
}

function getDestinationAddr(this: IExecuteSingleFunctions): string | undefined {
	const value = String(this.getNodeParameter('destinationAddr', '') ?? '').trim();
	return value === '' ? undefined : value;
}

/** POST /api/public/blacklist/check */
export async function buildCheckRequest(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	const body: IDataObject = { numbers: getNumbers.call(this, MAX_CHECK_NUMBERS) };
	const destinationAddr = getDestinationAddr.call(this);
	if (destinationAddr !== undefined) body.destinationAddr = destinationAddr;
	requestOptions.body = body;
	return requestOptions;
}

function buildEntries(this: IExecuteSingleFunctions, max: number): IDataObject[] {
	const destinationAddr = getDestinationAddr.call(this);
	return getNumbers.call(this, max).map((number) =>
		destinationAddr === undefined ? { number } : { number, destinationAddr },
	);
}

/** POST /api/public/blacklist */
export async function buildAddRequest(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	requestOptions.body = { entries: buildEntries.call(this, MAX_ADD_ENTRIES) };
	return requestOptions;
}

/** DELETE /api/public/blacklist (JSON body on a DELETE) */
export async function buildRemoveRequest(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	requestOptions.body = { entries: buildEntries.call(this, MAX_REMOVE_ENTRIES) };
	return requestOptions;
}

/** GET /api/public/blacklist — builds the query string (cursor is added by the paginator). */
export async function buildListRequest(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	const qs: IDataObject = {};

	// Tri-state: param omitted = all entries; present but empty = only entries without a short code.
	const shortCodeFilter = this.getNodeParameter('shortCodeFilter', 'all') as string;
	if (shortCodeFilter === 'none') {
		qs.destinationAddr = '';
	} else if (shortCodeFilter === 'specific') {
		const destinationAddr = getDestinationAddr.call(this);
		if (destinationAddr === undefined) {
			throw new NodeOperationError(this.getNode(), 'Enter the short code (Destination Address)', {
				itemIndex: this.getItemIndex(),
			});
		}
		qs.destinationAddr = destinationAddr;
	}

	const filters = this.getNodeParameter('filters', {}) as IDataObject;
	const numberPrefix = String(filters.number ?? '').trim();
	if (numberPrefix !== '') qs.number = numberPrefix;
	const updatedSince = String(filters.updatedSince ?? '').trim();
	if (updatedSince !== '') qs.updatedSince = updatedSince;

	const returnAll = this.getNodeParameter('returnAll', false) as boolean;
	if (returnAll) {
		qs.limit = MAX_LIST_LIMIT;
	} else {
		const limit = Number(this.getNodeParameter('limit', 50));
		if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIST_LIMIT) {
			throw new NodeOperationError(this.getNode(), `Limit must be between 1 and ${MAX_LIST_LIMIT}`, {
				itemIndex: this.getItemIndex(),
			});
		}
		qs.limit = limit;
	}

	requestOptions.qs = qs;
	delete requestOptions.body;
	return requestOptions;
}

/**
 * Cursor pagination for the list feed: emits one item per blacklist entry and, when
 * "Return All" is on, follows `nextCursor` until the API returns an empty one.
 */
export async function paginateList(
	this: IExecutePaginationFunctions,
	requestData: DeclarativeRestApiSettings.ResultOptions,
): Promise<INodeExecutionData[]> {
	const returnAll = this.getNodeParameter('returnAll', false) as boolean;
	const results: INodeExecutionData[] = [];
	let cursor = '';

	do {
		const qs: IDataObject = { ...(requestData.options.qs ?? {}) };
		if (cursor !== '') qs.cursor = cursor;
		else delete qs.cursor;

		const pages = await this.makeRoutingRequest({
			...requestData,
			options: { ...requestData.options, qs },
		});
		const body = (pages[0]?.json ?? {}) as IDataObject;
		const items = Array.isArray(body.items) ? (body.items as IDataObject[]) : [];
		results.push(...items.map((json) => ({ json })));

		const next = typeof body.nextCursor === 'string' ? body.nextCursor : '';
		if (next !== '' && next === cursor) break; // defensive: never loop on the same cursor
		cursor = next;
	} while (returnAll && cursor !== '');

	return results;
}
