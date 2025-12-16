# Ada Discord Bot - Setup Guide

## 🤖 What is Ada?

Ada is an automated Discord welcome bot that greets new members when they join your Discord server. This app provides a clean, dark-themed admin panel to configure and monitor the bot.

## ✨ Features

- **Dashboard**: Real-time bot status, welcome statistics (today/week/month), and recent welcome messages
- **Settings**: Customize welcome message template, select channel, enable/disable auto-welcome
- **Configuration**: Secure bot token storage (encrypted), test connection, setup instructions
- **Beautiful UI**: Dark theme (#0a0a0a) with purple accents (#7c3aed), responsive design

## 🚀 Quick Start

### 1. Create a Discord Bot

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application" and name it (e.g., "Ada Welcome Bot")
3. Go to "Bot" section → Click "Add Bot"
4. Click "Reset Token" and **copy your bot token** (save it somewhere safe!)
5. **Important**: Scroll to "Privileged Gateway Intents" and enable **"SERVER MEMBERS INTENT"**
6. Save changes

### 2. Invite Bot to Your Server

1. Go to "OAuth2" → "URL Generator"
2. Select scope: **bot**
3. Select permissions: **Send Messages** and **View Channels**
4. Copy the generated URL and open it in your browser
5. Select your server and authorize

### 3. Get Required IDs

Enable Developer Mode in Discord:
- Settings → Advanced → Developer Mode (turn on)

Get your IDs:
- **Server ID**: Right-click your server icon → "Copy Server ID"
- **Channel ID**: Right-click the welcome channel → "Copy Channel ID"

### 4. Configure Ada in the Admin Panel

1. Open the app in your browser: `https://ada-discord-bot-[your-user-id].ac1.dev`
2. Go to **Configuration** tab
3. Enter your **Bot Token** and **Server ID**
4. Click "Save Configuration"
5. Click "Test Connection" to verify

### 5. Set Up Welcome Messages

1. Go to **Settings** tab
2. Enter your **Channel ID** (where welcome messages will be sent)
3. Customize the **Welcome Message Template**
   - Use `@{username}` to mention the new member
   - Example: "Welcome @{username}! 👋 We're glad you're here at Adaptive!"
4. Make sure "Enable Auto-Welcome" is turned ON
5. Click "Save Settings"
6. Click "Send Test Message" to test

### 6. Monitor Activity

1. Go to **Dashboard** tab
2. Check bot status (should show green "Online")
3. View welcome statistics
4. See recent welcome messages with timestamps

## 🔒 Security

- Bot tokens are **encrypted** before being stored in the database
- Tokens are never exposed in the UI (shown as `***CONFIGURED***`)
- Uses AES-256-CBC encryption algorithm

## 🎨 Design

- **Dark theme**: #0a0a0a background
- **Purple accents**: #7c3aed (matches Martina's preference)
- **Responsive**: Works on mobile and desktop
- **Clean UI**: Professional admin dashboard aesthetic

## 📊 Database Schema

### BotConfig
- `id`: "default" (singleton)
- `botToken`: Encrypted Discord bot token
- `serverId`: Discord server/guild ID
- `channelId`: Channel ID for welcome messages
- `messageTemplate`: Welcome message with @{username} placeholder
- `enabled`: Auto-welcome on/off

### WelcomeLog
- `id`: Unique log entry ID
- `username`: Discord username
- `userId`: Discord user ID
- `channelId`: Channel where message was sent
- `timestamp`: When the welcome message was sent

## 🛠️ Tech Stack

- **Frontend**: React, TypeScript, TailwindCSS, shadcn/ui
- **Backend**: Hono, Prisma ORM, SQLite
- **Discord**: discord.js library
- **Encryption**: Node.js crypto module

## 📝 Customization

### Message Template Variables
- `@{username}` - Mentions the new member (@NewUser)

### Default Message
```
Welcome @{username}! 👋 We're glad you're here at Adaptive. Check out #rules to get started!
```

### Channel Options
You can use any text channel in your server. Common choices:
- #welcome
- #general
- #introductions

## ❓ Troubleshooting

### Bot shows "Offline"
- Check if bot token is configured correctly
- Verify "SERVER MEMBERS INTENT" is enabled in Discord Developer Portal
- Click "Test Connection" in Configuration tab to diagnose

### Test message not sending
- Make sure channel ID is correct
- Verify bot has permission to send messages in that channel
- Check bot is online (green indicator in header)

### Bot not welcoming new members
- Ensure "Enable Auto-Welcome" is turned ON in Settings
- Verify channel ID is set correctly
- Check bot has "View Channels" and "Send Messages" permissions

## 🎯 Features Roadmap

Potential future enhancements:
- [ ] Multiple welcome channels
- [ ] Custom embed messages with images
- [ ] Role assignment on join
- [ ] Welcome DM messages
- [ ] Scheduled messages
- [ ] Member analytics

## 💜 Built by Martina

Created for the Adaptive Discord server with love and AI assistance from Ada (Claude Sonnet 4).
