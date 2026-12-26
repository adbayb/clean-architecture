import type { Result } from "../../entities";
import { DomainError, failure, success } from "../../entities";

type NetworkClient = {
	delete: (endpoint: `/${string}`, payload?: { token?: string }) => Promise<Result<unknown>>;
	get: (endpoint: `/${string}`, payload?: { token?: string }) => Promise<Result<unknown>>;
	post: (
		endpoint: `/${string}`,
		payload: { body: Record<string, unknown>; token?: string },
	) => Promise<Result<unknown>>;
	put: (
		endpoint: `/${string}`,
		payload: { body: Record<string, unknown>; token?: string },
	) => Promise<Result<unknown>>;
};

/**
 * Base class of the data sources reaching a network API: subclasses call `super` with the base URL
 * and implement the data source boundary of their entity slice through the protected `client`. A
 * response is untrusted, hence `unknown`: `toDto` validates it before mapping it.
 */
export abstract class NetworkDataSource<DataSourceDto> {
	protected readonly client: NetworkClient;

	public constructor(baseUrl: `https://${string}/`) {
		const createEndpoint = (endpoint: `/${string}`) => {
			return [baseUrl.replaceAll(/\/$/gu, ""), endpoint.replaceAll(/^\//gu, "")].join("/");
		};

		this.client = {
			async delete(endpoint, payload) {
				return request("DELETE", createEndpoint(endpoint), payload);
			},
			async get(endpoint, payload) {
				return request("GET", createEndpoint(endpoint), payload);
			},
			async post(endpoint, payload) {
				return request("POST", createEndpoint(endpoint), payload);
			},
			async put(endpoint, payload) {
				return request("PUT", createEndpoint(endpoint), payload);
			},
		};
	}

	protected abstract toDto(input: unknown): Result<DataSourceDto>;
}

const request = async (
	method: "DELETE" | "GET" | "POST" | "PUT",
	url: string,
	options: {
		body?: Record<string, unknown>;
		token?: string;
	} = {},
): Promise<Result<unknown>> => {
	const createError = (message: string, errorOptions?: ErrorOptions) => {
		return new DomainError(
			"unavailable",
			[`An error occurred while fetching \`${url}\`.`, message].join("\n"),
			errorOptions,
		);
	};

	try {
		const response = await fetch(url, {
			...(options.body && { body: serializeRecord(options.body) }),
			headers: {
				"Content-Type": "application/json",
				...(options.token && {
					Authorization: `Bearer ${options.token}`,
				}),
			},
			method,
		});

		if (!response.ok) {
			return failure(
				createError(
					`Received a non-successful code \`${response.status}\` from the server with the following message \`${response.statusText}\`.`,
				),
			);
		}

		// A successful response can have no body, such as a 204 after a deletion.
		const body = await response.text();
		const output: unknown = body === "" ? undefined : JSON.parse(body);

		return success(output);
	} catch (error) {
		return failure(
			createError(
				`Unable to fetch due to a rejected promise. More details: \`${String(error)}\`.`,
				{ cause: error },
			),
		);
	}
};

const serializeRecord = (input: Record<string, unknown>) => {
	return JSON.stringify(input);
};
