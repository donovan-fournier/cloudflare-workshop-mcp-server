import { z } from "zod";

export const PlayerSchema = z.object({
	avatar: z.string().url().optional(),
	country: z.string().url(),
	followers: z.number(),
	is_streamer: z.boolean(),
	joined: z.number(),
	last_online: z.number(),
	league: z.string().optional(),
	location: z.string(),
	name: z.string(),
	player_id: z.number(),
	status: z.string(),
	streaming_platforms: z.array(z.string()),
	url: z.string().url(),
	username: z.string(),
	verified: z.boolean(),
});

export type Player = z.infer<typeof PlayerSchema>;
