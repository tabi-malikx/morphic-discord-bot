<p align="center"><img src="./assets/banner.svg" alt="Morphic" width="100%" /></p>

# Morphic

**Discord Moderation & Community Bot · Discord project**

Morphic is the Discord bot built for the Anamorphic Studios community server. It handles moderation and day-to-day community features with slash commands, buttons and embeds. It is a Discord project, separate from Muhammad Tayyab's games and web apps — see the full [project portfolio](https://github.com/tabi-malikx).

> This repository publishes the Morphic source, sanitized: the real bot token, server/channel/role IDs and warning data are not included. Configure your own values in `.env` (see `.env.example`).

## Features

**Moderation slash commands** (`commands/`):

| Command | What it does |
| --- | --- |
| `/warn` | Warn a member and record it |
| `/warnings` | View a member's warnings |
| `/removewarn` | Remove a warning by number |
| `/timeout` | Time a member out for a number of minutes |
| `/kick` | Kick a member |
| `/ban` | Ban a member |
| `/clear` | Bulk-delete messages |
| `/rolepanel` | Post the self-role panel |
| `/ticketpanel` | Post the support ticket panel |

Moderation actions are logged to a moderation-logs channel.

**Community features** (`index.js`):

- Welcome embed when a member joins, plus member join/leave logging
- Self-role buttons (Coding, 3D Art, Animation, Game Design, Audio)
- Support ticket system with ticket categories and a support role
- Bot/member log channels

Warnings are stored in `warnings.json` (starts empty; the file in this repo contains no real data).

## Tech stack

- Node.js 18 or newer (CommonJS; required by discord.js v14)
- [discord.js](https://discord.js.org/) v14
- dotenv for configuration

## Setup

1. Create an application in the [Discord Developer Portal](https://discord.com/developers/applications), add a bot, and enable the **Server Members** privileged intent (used for the welcome and join/leave logging). The **Message Content** intent is not needed — the bot works through slash commands and buttons and never reads message text.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env` and fill in your bot token, client ID, guild ID, and your own channel/role IDs (enable Developer Mode in Discord, then right-click a channel/role → Copy ID). Never commit `.env`.
4. Register the slash commands to your server, then start the bot:

   ```bash
   npm run deploy
   npm start
   ```

## Related project

Guildwarden, the multi-server successor built around Morphic's feature set, lives in [guildwarden](https://github.com/tabi-malikx/guildwarden).
