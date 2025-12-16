# Ada Discord Bot - App Structure

## 📁 Project Structure

```
ada-discord-bot/
├── src/
│   ├── api/                    # Backend API
│   │   ├── procedures.ts       # RPC endpoints (Discord bot logic)
│   │   ├── db.ts              # Prisma database client
│   │   ├── index.ts           # API exports
│   │   └── server.ts          # Hono server
│   ├── components/
│   │   └── ui/                # shadcn/ui components
│   ├── lib/
│   │   ├── client.ts          # Frontend RPC client
│   │   ├── env.ts             # Environment variables
│   │   └── utils.ts           # Utility functions
│   ├── App.tsx                # Main React component
│   ├── index.css              # Global styles + theme
│   └── main.tsx               # React entry point
├── migrations/                 # Prisma database migrations
├── schema.prisma              # Database schema
├── package.json               # Dependencies
├── SETUP.md                   # User setup guide
└── APP_STRUCTURE.md          # This file

```

## 🔧 Backend (src/api/procedures.ts)

### Discord Bot Functions

**Core Bot Logic:**
- `initializeDiscordBot()` - Initializes Discord.js client, listens for GUILD_MEMBER_ADD events
- Bot auto-starts on server startup
- Singleton pattern (one bot instance)

**Encryption:**
- `encrypt(text)` - AES-256-CBC encryption for bot token
- `decrypt(text)` - Decrypts stored token
- Uses `DISCORD_ENCRYPTION_KEY` from environment (falls back to default for dev)

### RPC Endpoints (exported functions)

1. **getBotConfig()** - Get current bot configuration
   - Returns config with `hasToken` boolean (never exposes actual token)

2. **updateBotConfig(data)** - Update bot configuration
   - Encrypts token if provided
   - Restarts bot if token or enabled status changes

3. **testBotConnection()** - Test if bot token is valid
   - Creates temporary Discord client
   - Returns bot username and ID on success

4. **sendTestWelcome()** - Send test message to configured channel
   - Uses current message template
   - Prefixes with "🧪 Test Message"

5. **getBotStatus()** - Get bot online/offline status
   - Returns username, discriminator, online status

6. **getWelcomeStats()** - Get welcome statistics
   - Returns counts for today, this week, this month

7. **getRecentWelcomes(limit)** - Get recent welcome log entries
   - Default limit: 10
   - Ordered by timestamp descending

## 🎨 Frontend (src/App.tsx)

### Component Structure

**3 Main Tabs:**
1. **Dashboard** - Bot status, stats, recent welcomes
2. **Settings** - Configure welcome message, channel, enable/disable
3. **Configuration** - Bot token, server ID, setup instructions

### State Management

**React Query Queries:**
- `statusQuery` - Bot online/offline status (refetch every 5s)
- `configQuery` - Bot configuration
- `statsQuery` - Welcome statistics (refetch every 30s)
- `welcomesQuery` - Recent welcome messages (refetch every 10s)

**React Query Mutations:**
- `updateConfigMutation` - Save config changes
- `testConnectionMutation` - Test bot connection
- `sendTestMutation` - Send test welcome message

**Local State (useState):**
- Form fields: botToken, serverId, channelId, messageTemplate, enabled
- UI state: showInstructions

## 🗄️ Database Schema (schema.prisma)

### BotConfig Table
```prisma
model BotConfig {
  id              String   @id @default("default")
  botToken        String?  // Encrypted
  serverId        String?
  channelId       String?
  messageTemplate String   @default("Welcome @{username}! 👋 ...")
  enabled         Boolean  @default(true)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}
```
- **Singleton pattern**: Always uses id="default"
- **Encrypted storage**: botToken is AES-256 encrypted

### WelcomeLog Table
```prisma
model WelcomeLog {
  id        String   @id @default(cuid())
  username  String
  userId    String
  channelId String
  timestamp DateTime @default(now())
}
```
- **Audit trail**: Every welcome message is logged
- **Used for statistics**: Counts and recent welcomes

## 🎯 Discord.js Event Flow

1. **Server Startup** → `initializeDiscordBot()` called
2. **Bot Login** → Connects to Discord with decrypted token
3. **Event Listener** → Listens for `guildMemberAdd` event
4. **New Member Joins** → Event fires with member data
5. **Send Welcome** → Bot sends message to configured channel
6. **Log Entry** → Creates WelcomeLog record in database

## 🔐 Security Features

1. **Token Encryption**: Bot tokens never stored in plain text
2. **No Token Exposure**: API returns `***CONFIGURED***` instead of actual token
3. **Input Validation**: All IDs validated before use
4. **Error Handling**: Try-catch blocks prevent crashes

## 🎨 Design System

**Colors:**
- Background: `#0a0a0a` (very dark)
- Purple accent: `#7c3aed` (primary brand color)
- Cyan accent: `cyan-500` (used in stats cards)
- Status indicators: Green (online), Red (offline)

**Typography:**
- System font stack
- Font weights: 400 (normal), 500 (medium), 600 (semibold), 700 (bold)

**Components:**
- shadcn/ui for all UI components
- Dark theme by default (system preference detection)
- Responsive design (mobile-first)

## 🔄 Data Flow

### Dashboard Tab
```
User opens Dashboard
  → Queries fetch: status, stats, recent welcomes
  → Display in cards/list
  → Auto-refresh every 5-30s
```

### Settings Tab
```
User opens Settings
  → Load config from getBotConfig()
  → User edits form
  → Click "Save Settings"
  → updateBotConfig() mutation
  → Config saved, bot restarts if needed
  → Success message shown
```

### Configuration Tab
```
User enters bot token
  → Click "Save Configuration"
  → Token encrypted on backend
  → Bot restarts with new token
  → Click "Test Connection"
  → testBotConnection() attempts login
  → Shows bot username/ID or error
```

### New Member Joins Discord
```
Member joins server
  → Discord fires GUILD_MEMBER_ADD event
  → Bot event handler triggered
  → Check if enabled && channelId exists
  → Replace @{username} with mention
  → Send message to channel
  → Create WelcomeLog entry
  → Dashboard updates on next refetch
```

## 🚀 Deployment Notes

**Environment Variables Required:**
- `PORT` - API server port (auto-assigned)
- `DB_FILE_NAME` - SQLite database path
- `DISCORD_ENCRYPTION_KEY` - Secret key for encrypting bot tokens

**Production Checklist:**
1. Set strong `DISCORD_ENCRYPTION_KEY` (32+ chars)
2. Enable SERVER MEMBERS INTENT in Discord Developer Portal
3. Bot must be in the Discord server
4. Bot needs "Send Messages" and "View Channels" permissions

## 📊 Performance Considerations

- **Bot runs server-side**: Single instance, not per-user
- **Singleton pattern**: One Discord.js client for all users
- **Auto-reconnect**: Discord.js handles reconnection
- **Database**: SQLite (sufficient for welcome bot use case)
- **Query optimization**: Indexed timestamps for log queries

## 🐛 Debugging

**Check bot status:**
```bash
# View API logs
tail -f api-dev.log

# Check Discord connection
# Look for: "✅ Ada Discord Bot is online as..."
```

**Common issues:**
1. Bot offline → Check token, SERVER MEMBERS INTENT
2. Not welcoming → Check enabled=true, channelId set
3. Can't send messages → Check bot permissions in Discord

## 📝 Future Enhancements

Ideas for expansion:
- Multiple servers support
- Custom embed messages
- Role auto-assignment
- DM welcome messages
- Goodbye messages
- Analytics dashboard
- Webhook integration
