import { z } from "zod";

export const StreamerSchema = z.object({
	username: z.string(),
	avatar: z.string().url(),
	twitch_url: z.string().url().nullish(),
	url: z.string().url(),
	is_live: z.boolean(),
	is_community_streamer: z.boolean(),
});

export const StreamersResponseSchema = z.object({
	streamers: z.array(StreamerSchema),
});

export type Streamer = z.infer<typeof StreamerSchema>;
export type StreamersResponse = z.infer<typeof StreamersResponseSchema>;
