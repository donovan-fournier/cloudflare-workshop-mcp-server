import { z } from "zod";

const GameRecordSchema = z.object({
	win: z.number(),
	loss: z.number(),
	draw: z.number(),
	time_per_move: z.number().optional(),
	timeout_percent: z.number().optional(),
});

const GameRatingSchema = z.object({
	rating: z.number(),
	date: z.number(),
	rd: z.number().optional(),
});

const GameBestRatingSchema = z.object({
	rating: z.number(),
	date: z.number(),
	game: z.string().url(),
});

const ChessGameStatsSchema = z.object({
	last: GameRatingSchema,
	best: GameBestRatingSchema.optional(),
	record: GameRecordSchema,
});

export const ChessStatsSchema = z.object({
	chess_daily: ChessGameStatsSchema.optional(),
	chess960_daily: ChessGameStatsSchema.optional(),
	chess_rapid: ChessGameStatsSchema.optional(),
	chess_bullet: ChessGameStatsSchema.optional(),
	chess_blitz: ChessGameStatsSchema.optional(),
	fide: z.number().nullish(),
	tactics: z
		.object({
			highest: z
				.object({
					rating: z.number(),
					date: z.number(),
				})
				.nullish(),
			lowest: z
				.object({
					rating: z.number(),
					date: z.number(),
				})
				.nullish(),
		})
		.nullish(),
	puzzle_rush: z
		.object({
			best: z
				.object({
					total_attempts: z.number(),
					score: z.number(),
				})
				.optional(),
		})
		.nullish(),
});

export type ChessStats = z.infer<typeof ChessStatsSchema>;
