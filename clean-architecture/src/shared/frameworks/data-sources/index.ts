import type { DataSourceBoundary } from "../../adapters";
import type { Result } from "../../entities";
import { failure, success } from "../../entities";

type NetworkClient<NetworkDto> = {
	delete: (endpoint: `/${string}`, payload?: { token?: string }) => Promise<Result<NetworkDto>>;
	get: <Output = NetworkDto>(
		endpoint: `/${string}`,
		payload?: { token?: string },
	) => Promise<Result<Output>>;
	post: (
		endpoint: `/${string}`,
		payload: { body: Record<string, unknown>; token?: string },
	) => Promise<Result<NetworkDto>>;
	put: (
		endpoint: `/${string}`,
		payload: { body: Record<string, unknown>; token?: string },
	) => Promise<Result<NetworkDto>>;
};

/**
 * Base class of the data sources reaching a network API: subclasses call `super` with the base URL
 * and implement the `DataSourceBoundary` of their DTO through the protected `client`, mapping the
 * network DTO with `toDto`.
 */
export abstract class NetworkDataSource<
	DataSourceDto,
	NetworkDto,
> implements DataSourceBoundary<DataSourceDto> {
	protected readonly client: NetworkClient<NetworkDto>;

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

	public abstract create(payload: Partial<DataSourceDto>): Promise<Result<DataSourceDto>>;

	public abstract delete(id: number | string): Promise<Result<boolean>>;

	public abstract read(id: number | string): Promise<Result<DataSourceDto>>;

	public abstract readMany(): Promise<Result<DataSourceDto[]>>;

	public abstract toDto(input: NetworkDto): DataSourceDto;
}

const request = async <Output>(
	method: "DELETE" | "GET" | "POST" | "PUT",
	url: string,
	options: {
		body?: Record<string, unknown>;
		token?: string;
	} = {},
) => {
	const createError = (message: string) => {
		return new Error([`An error occurred while fetching \`${url}\`.`, message].join("\n"));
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

		const output = (await response.json()) as Output;

		return success(output);
	} catch (error) {
		return failure(
			createError(
				`Unable to fetch due to a rejected promise. More details: \`${String(error)}\`.`,
			),
		);
	}
};

const serializeRecord = (input: Record<string, unknown>) => {
	return JSON.stringify(input);
};
