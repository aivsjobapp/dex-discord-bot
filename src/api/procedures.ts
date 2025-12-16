import { db } from "@/api/db";
import { env } from "@/lib/env";
import { Client, GatewayIntentBits, TextChannel } from "discord.js";
import crypto from "crypto";

// Discord bot instance (singleton)
let discordClient: Client | null = null;
let isConnecting = false;

// Encryption key (in production, use a secure key management system)
const ENCRYPTION_KEY = env.DISCORD_ENCRYPTION_KEY || "ada-bot-key-32-chars-long!!!!!";
const ALGORITHM = "aes-256-cbc";

function encrypt(text: string): string {
  const iv = crypto.randomBytes(16);
  const key = Buffer.from(ENCRYPTION_KEY.padEnd(32, "!").slice(0, 32));
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  return iv.toString("hex") + ":" + encrypted;
}

function decrypt(text: string): string {
  const parts = text.split(":");
  const iv = Buffer.from(parts[0], "hex");
  const encryptedText = parts[1];
  const key = Buffer.from(ENCRYPTION_KEY.padEnd(32, "!").slice(0, 32));
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  let decrypted = decipher.update(encryptedText, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}

async function initializeDiscordBot() {
  if (isConnecting || discordClient?.isReady()) {
    return;
  }

  isConnecting = true;

  try {
    const config = await db.botConfig.findUnique({ where: { id: "default" } });

    if (!config?.botToken || !config.enabled) {
      isConnecting = false;
      return;
    }

    const token = decrypt(config.botToken);

    if (discordClient) {
      discordClient.destroy();
    }

    discordClient = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
      ],
    });

    discordClient.on("ready", () => {
      console.log(`✅ Ada Discord Bot is online as ${discordClient?.user?.tag}`);
    });

    discordClient.on("guildMemberAdd", async (member) => {
      try {
        const config = await db.botConfig.findUnique({ where: { id: "default" } });

        if (!config?.enabled || !config.channelId) {
          return;
        }

        const channel = await discordClient?.channels.fetch(config.channelId);

        if (channel && channel.isTextBased()) {
          const message = config.messageTemplate.replace("@{username}", `<@${member.id}>`);
          await (channel as TextChannel).send(message);

          // Log the welcome
          await db.welcomeLog.create({
            data: {
              username: member.user.username,
              userId: member.id,
              channelId: config.channelId,
            },
          });
        }
      } catch (error) {
        console.error("Error welcoming member:", error);
      }
    });

    await discordClient.login(token);
  } catch (error) {
    console.error("Failed to initialize Discord bot:", error);
    discordClient = null;
  } finally {
    isConnecting = false;
  }
}

// Start bot on server startup
initializeDiscordBot();

export async function health() {
  return {
    status: "ok",
    timestamp: new Date().toISOString(),
    db: await db.$queryRaw`SELECT 1 as result`
      .then(() => "connected")
      .catch(() => "disconnected"),
    env: env.VITE_NODE_ENV,
  };
}

// Get bot configuration
export async function getBotConfig() {
  let config = await db.botConfig.findUnique({ where: { id: "default" } });

  if (!config) {
    config = await db.botConfig.create({
      data: {
        id: "default",
        messageTemplate: "Welcome @{username}! 👋 We're glad you're here at Adaptive. Check out #rules to get started!",
        enabled: true,
      },
    });
  }

  // Don't return the actual token, just indicate if it exists
  return {
    ...config,
    botToken: config.botToken ? "***CONFIGURED***" : null,
    hasToken: !!config.botToken,
  };
}

// Update bot configuration
export async function updateBotConfig(data: {
  botToken?: string;
  serverId?: string;
  channelId?: string;
  messageTemplate?: string;
  enabled?: boolean;
}) {
  const updateData: any = { ...data };

  // Encrypt token if provided
  if (data.botToken && data.botToken !== "***CONFIGURED***") {
    updateData.botToken = encrypt(data.botToken);
    // Restart bot with new token
    setTimeout(() => initializeDiscordBot(), 100);
  }

  const config = await db.botConfig.upsert({
    where: { id: "default" },
    update: updateData,
    create: {
      id: "default",
      ...updateData,
    },
  });

  // Restart bot if enabled status changed
  if (data.enabled !== undefined) {
    if (data.enabled) {
      setTimeout(() => initializeDiscordBot(), 100);
    } else if (discordClient) {
      discordClient.destroy();
      discordClient = null;
    }
  }

  return {
    ...config,
    botToken: config.botToken ? "***CONFIGURED***" : null,
    hasToken: !!config.botToken,
  };
}

// Test bot connection
export async function testBotConnection() {
  const config = await db.botConfig.findUnique({ where: { id: "default" } });

  if (!config?.botToken) {
    throw new Error("Bot token not configured");
  }

  try {
    const token = decrypt(config.botToken);
    const testClient = new Client({
      intents: [GatewayIntentBits.Guilds],
    });

    await testClient.login(token);
    const botUser = testClient.user;
    await testClient.destroy();

    return {
      success: true,
      botUsername: botUser?.username || "Unknown",
      botId: botUser?.id || "Unknown",
    };
  } catch (error: any) {
    throw new Error(`Connection failed: ${error.message}`);
  }
}

// Send test welcome message
export async function sendTestWelcome() {
  const config = await db.botConfig.findUnique({ where: { id: "default" } });

  if (!config?.botToken || !config.channelId) {
    throw new Error("Bot token and channel must be configured");
  }

  if (!discordClient?.isReady()) {
    await initializeDiscordBot();
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }

  if (!discordClient?.isReady()) {
    throw new Error("Bot is not connected. Check your configuration.");
  }

  try {
    const channel = await discordClient.channels.fetch(config.channelId);

    if (!channel || !channel.isTextBased()) {
      throw new Error("Invalid channel or channel not found");
    }

    const testMessage = config.messageTemplate.replace("@{username}", "**Test User**");
    await (channel as TextChannel).send(`🧪 **Test Message**\n\n${testMessage}`);

    return { success: true, message: "Test message sent successfully!" };
  } catch (error: any) {
    throw new Error(`Failed to send test message: ${error.message}`);
  }
}

// Get bot status
export async function getBotStatus() {
  const isOnline = discordClient?.isReady() || false;
  const config = await db.botConfig.findUnique({ where: { id: "default" } });

  return {
    online: isOnline && !!config?.enabled,
    username: discordClient?.user?.username || null,
    discriminator: discordClient?.user?.discriminator || null,
  };
}

// Get welcome statistics
export async function getWelcomeStats() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [todayCount, weekCount, monthCount] = await Promise.all([
    db.welcomeLog.count({ where: { timestamp: { gte: today } } }),
    db.welcomeLog.count({ where: { timestamp: { gte: weekAgo } } }),
    db.welcomeLog.count({ where: { timestamp: { gte: monthAgo } } }),
  ]);

  return {
    today: todayCount,
    week: weekCount,
    month: monthCount,
  };
}

// Get recent welcome messages
export async function getRecentWelcomes(limit = 10) {
  return await db.welcomeLog.findMany({
    take: limit,
    orderBy: { timestamp: "desc" },
  });
}
