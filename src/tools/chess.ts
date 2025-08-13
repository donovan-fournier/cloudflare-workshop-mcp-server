import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { ChessService } from "../services/chess-service";
import { env } from "cloudflare:workers";

export function registerChessTools(server: McpServer) {
	const chessService = new ChessService(env);
	server.tool(
		"get_today_puzzle",
		"Get the chess.com daily puzzle",
		{},
		async () => {
			try {
				const puzzle = await chessService.getTodayPuzzle();
				return {
					content: [
						{
							type: "text",
							text: `🧩 Today's Puzzle: ${puzzle.title}\n\nURL: ${puzzle.url}\nFEN: ${puzzle.fen}\nPGN: ${puzzle.pgn}\nPublished: ${new Date(puzzle.publish_time * 1000).toLocaleString()}\n\nImage: ${puzzle.image}`,
						},
					],
				};
			} catch (error) {
				return {
					content: [
						{
							type: "text",
							text: `❌ Error while getting today's puzzle: ${
								error instanceof Error ? error.message : "Unknown error"
							}`,
						},
					],
				};
			}
		},
	);

	server.tool(
		"get_live_streamers",
		"Get a list of currently live chess streamers",
		{},
		async () => {
			try {
				const streamers = await chessService.getStreamers();
				if (streamers.length === 0) {
					return {
						content: [
							{
								type: "text",
								text: "No chess streamers are currently live.",
							},
						],
					};
				}

				const streamersList = streamers
					.map(
						(s) =>
							`👤 ${s.username}${s.is_community_streamer ? " (Community)" : ""}\n` +
							`Twitch: ${s.twitch_url || "N/A"}\n` +
							`Chess.com: ${s.url}\n`,
					)
					.join("\n");

				return {
					content: [
						{
							type: "text",
							text: `🎥 Live Chess Streamers (${streamers.length}):\n\n${streamersList}`,
						},
					],
				};
			} catch (error) {
				return {
					content: [
						{
							type: "text",
							text: `❌ Error while getting live streamers: ${
								error instanceof Error ? error.message : "Unknown error"
							}`,
						},
					],
				};
			}
		},
	);

	server.tool(
		"get_player_info",
		"Get detailed information about a chess.com player by username. Defaults to current world champion Magnus Carlsen if no username provided.",
		{
			username: z
				.string()
				.default("MagnusCarlsen")
				.describe("Chess.com username of the player"),
		},
		async ({ username }) => {
			try {
				const player = await chessService.getPlayerInfoById(username);
				if (!player) {
					return {
						content: [
							{
								type: "text",
								text: `Player "${username}" not found.`,
							},
						],
					};
				}

				return {
					content: [
						{
							type: "text",
							text:
								`👤 ${player.name} (${player.username})\n\n` +
								`Status: ${player.status}${player.verified ? " ✓" : ""}\n` +
								`Location: ${player.location}\n` +
								`Country: ${player.country}\n` +
								`Followers: ${player.followers}\n` +
								`Joined: ${new Date(player.joined * 1000).toLocaleDateString()}\n` +
								`Last Online: ${new Date(player.last_online * 1000).toLocaleString()}\n` +
								`Streamer: ${player.is_streamer ? "Yes" : "No"}\n` +
								`Profile: ${player.url}`,
						},
					],
				};
			} catch (error) {
				return {
					content: [
						{
							type: "text",
							text: `❌ Error while getting player info: ${
								error instanceof Error ? error.message : "Unknown error"
							}`,
						},
					],
				};
			}
		},
	);

	server.tool(
		"get_player_stats",
		"Get chess statistics for a player by username (including chess.com rating and FIDE if available). Defaults to current world champion Magnus Carlsen if no username provided.",
		{
			username: z
				.string()
				.default("MagnusCarlsen")
				.describe("Chess.com username of the player"),
		},
		async ({ username }) => {
			try {
				const stats = await chessService.getPlayerStatById(username);
				if (!stats) {
					return {
						content: [
							{
								type: "text",
								text: `Stats for player "${username}" not found.`,
							},
						],
					};
				}

				let statsText = `📊 Chess Stats for ${username}:\n\n`;

				if (stats.fide) {
					statsText += `FIDE Rating: ${stats.fide}\n\n`;
				}

				if (stats.chess_rapid) {
					statsText += `Rapid: ${stats.chess_rapid.last.rating} (W: ${stats.chess_rapid.record.win}, L: ${stats.chess_rapid.record.loss}, D: ${stats.chess_rapid.record.draw})\n`;
				}

				if (stats.chess_blitz) {
					statsText += `Blitz: ${stats.chess_blitz.last.rating} (W: ${stats.chess_blitz.record.win}, L: ${stats.chess_blitz.record.loss}, D: ${stats.chess_blitz.record.draw})\n`;
				}

				if (stats.chess_bullet) {
					statsText += `Bullet: ${stats.chess_bullet.last.rating} (W: ${stats.chess_bullet.record.win}, L: ${stats.chess_bullet.record.loss}, D: ${stats.chess_bullet.record.draw})\n`;
				}

				if (stats.chess_daily) {
					statsText += `Daily: ${stats.chess_daily.last.rating} (W: ${stats.chess_daily.record.win}, L: ${stats.chess_daily.record.loss}, D: ${stats.chess_daily.record.draw})\n`;
				}

				if (stats.tactics?.highest) {
					statsText += `\nTactics Rating: ${stats.tactics.highest.rating} (highest)`;
				}

				if (stats.puzzle_rush?.best) {
					statsText += `\nPuzzle Rush: ${stats.puzzle_rush.best.score} (best score from ${stats.puzzle_rush.best.total_attempts} attempts)`;
				}

				return {
					content: [
						{
							type: "text",
							text: statsText,
						},
					],
				};
			} catch (error) {
				return {
					content: [
						{
							type: "text",
							text: `❌ Error while getting player stats: ${
								error instanceof Error ? error.message : "Unknown error"
							}`,
						},
					],
				};
			}
		},
	);

	server.tool(
		"get_titled_players",
		"Get a list of chess players username by title abbreviation",
		{
			title: z
				.enum(["GM", "WGM", "IM", "WIM", "FM", "WFM", "NM", "WNM", "CM", "WCM"])
				.describe(
					"Chess title abbreviation (e.g., GM, WGM, IM, WIM, FM, WFM, NM, WNM, CM, WCM)",
				),
		},
		async ({ title }) => {
			try {
				const players = await chessService.getTitledPlayerIds(title);
				return {
					content: [
						{
							type: "text",
							text: `👑 ${title} Players (${players.length}):\n\n${players.join("\n")}`,
						},
					],
				};
			} catch (error) {
				return {
					content: [
						{
							type: "text",
							text: `❌ Error while getting titled players: ${
								error instanceof Error ? error.message : "Unknown error"
							}`,
						},
					],
				};
			}
		},
	);
}
