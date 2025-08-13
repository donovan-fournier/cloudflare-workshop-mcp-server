import {
	type ChessStats,
	ChessStatsSchema,
	type Player,
	PlayerSchema,
	type Puzzle,
	PuzzleSchema,
	type Streamer,
	StreamersResponseSchema,
} from "../types";

export class ChessService {
	private baseUrl = "https://api.chess.com/pub/";
	private readonly contact: string;

	constructor(env: Cloudflare.Env) {
		this.contact = env.CHESS_COM_CONTACT;
	}

	private async makeChessComRequest(endpoint: string): Promise<any> {
		const url = `${this.baseUrl}${endpoint}`;
		const response = await fetch(url, {
			headers: {
				"User-Agent": this.contact,
			},
		});

		if (!response.ok) {
			throw new Error(
				`Chess.com API error: ${response.status} ${response.statusText} on ${url}`,
			);
		}

		return response.json();
	}

	async getTitledPlayerIds(
		abb:
			| "GM"
			| "WGM"
			| "IM"
			| "WIM"
			| "FM"
			| "WFM"
			| "NM"
			| "WNM"
			| "CM"
			| "WCM",
	): Promise<string[]> {
		try {
			const response: { players: string[] } = await this.makeChessComRequest(
				`titled/${abb}`,
			);
			return response.players;
		} catch (error) {
			throw new Error(
				`Failed to get titled player IDs: ${
					error instanceof Error ? error.message : "Unknown error"
				}`,
			);
		}
	}

	async getTodayPuzzle(): Promise<Puzzle> {
		try {
			return PuzzleSchema.parse(await this.makeChessComRequest(`puzzle`));
		} catch (error) {
			throw new Error(
				`Failed to get today puzzle: ${
					error instanceof Error ? error.message : "Unknown error"
				}`,
			);
		}
	}

	async getStreamers(): Promise<Streamer[]> {
		try {
			const response = StreamersResponseSchema.parse(
				await this.makeChessComRequest(`streamers`),
			);
			return response.streamers.filter((s) => s.is_live);
		} catch (error) {
			throw new Error(
				`Failed to get streamers: ${
					error instanceof Error ? error.message : "Unknown error"
				}`,
			);
		}
	}

	async getPlayerInfoById(playerId: string): Promise<Player | null> {
		try {
			return PlayerSchema.parse(
				await this.makeChessComRequest(`player/${playerId}`),
			);
		} catch (error) {
			console.error("Cannot get player by ID:", error);
			return null;
		}
	}

	async getPlayerStatById(playerId: string): Promise<ChessStats | null> {
		try {
			return ChessStatsSchema.parse(
				await this.makeChessComRequest(`player/${playerId}/stats`),
			);
		} catch (error) {
			console.error("Cannot get player stats by ID:", error);
			return null;
		}
	}
}
