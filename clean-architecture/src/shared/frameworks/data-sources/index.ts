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
				return NetworkDataSource.request("DELETE", createEndpoint(endpoint), payload);
			},
			async get(endpoint, payload) {
				return NetworkDataSource.request("GET", createEndpoint(endpoint), payload);
			},
			async post(endpoint, payload) {
				return NetworkDataSource.request("POST", createEndpoint(endpoint), payload);
			},
			async put(endpoint, payload) {
				return NetworkDataSource.request("PUT", createEndpoint(endpoint), payload);
			},
		};
	}

	private static async request(
		method: "DELETE" | "GET" | "POST" | "PUT",
		url: string,
		options: {
			body?: Record<string, unknown>;
			token?: string;
		} = {},
	): Promise<Result<unknown>> {
		const createError = (message: string, errorOptions?: ErrorOptions) => {
			return new DomainError(
				"unavailable",
				[`An error occurred while fetching \`${url}\`.`, message].join("\n"),
				errorOptions,
			);
		};

		try {
			const response = await fetch(url, {
				...(options.body && { body: NetworkDataSource.serializeRecord(options.body) }),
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

			if (response.status === 204 || response.status === 205) {
				return success(undefined);
			}

			const output: unknown = await response.json();

			return success(output);
		} catch (error) {
			return failure(
				createError(
					`Unable to fetch due to a rejected promise. More details: \`${String(error)}\`.`,
					{ cause: error },
				),
			);
		}
	}

	private static serializeRecord(input: Record<string, unknown>) {
		return JSON.stringify(input);
	}

	protected abstract toDto(input: unknown): Result<DataSourceDto>;
}
