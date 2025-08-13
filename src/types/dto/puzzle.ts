import { z } from "zod";

export const PuzzleSchema = z.object({
	title: z.string(),
	url: z.string().url(),
	publish_time: z.number().int(),
	fen: z.string(),
	pgn: z.string(),
	image: z.string().url(),
});

export type Puzzle = z.infer<typeof PuzzleSchema>;
