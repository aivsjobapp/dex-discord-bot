import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { client } from "@/lib/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { 
  Activity, 
  Settings, 
  Wrench, 
  Users, 
  Calendar, 
  MessageSquare,
  CheckCircle2,
  XCircle,
  Send,
  Shield,
  Info,
  ExternalLink
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

function App() {
  const queryClient = useQueryClient();
  const [botToken, setBotToken] = useState("");
  const [serverId, setServerId] = useState("");
  const [channelId, setChannelId] = useState("");
  const [messageTemplate, setMessageTemplate] = useState("");
  const [enabled, setEnabled] = useState(true);
  const [showInstructions, setShowInstructions] = useState(false);

  // Queries
  const statusQuery = useQuery({
    queryKey: ["botStatus"],
    queryFn: () => client.getBotStatus(),
    refetchInterval: 5000,
  });

  const configQuery = useQuery({
    queryKey: ["botConfig"],
    queryFn: () => client.getBotConfig(),
  });

  const statsQuery = useQuery({
    queryKey: ["welcomeStats"],
    queryFn: () => client.getWelcomeStats(),
    refetchInterval: 30000,
  });

  const welcomesQuery = useQuery({
    queryKey: ["recentWelcomes"],
    queryFn: () => client.getRecentWelcomes(10),
    refetchInterval: 10000,
  });

  // Mutations
  const updateConfigMutation = useMutation({
    mutationFn: (data: any) => client.updateBotConfig(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["botConfig"] });
      queryClient.invalidateQueries({ queryKey: ["botStatus"] });
    },
  });

  const testConnectionMutation = useMutation({
    mutationFn: () => client.testBotConnection(),
  });

  const sendTestMutation = useMutation({
    mutationFn: () => client.sendTestWelcome(),
  });

  // Initialize form when config loads
  useState(() => {
    if (configQuery.data && !messageTemplate) {
      setMessageTemplate(configQuery.data.messageTemplate);
      setChannelId(configQuery.data.channelId || "");
      setServerId(configQuery.data.serverId || "");
      setEnabled(configQuery.data.enabled);
    }
  });

  const handleSaveSettings = () => {
    updateConfigMutation.mutate({
      messageTemplate,
      channelId: channelId || undefined,
      enabled,
    });
  };

  const handleSaveConfig = () => {
    updateConfigMutation.mutate({
      botToken: botToken || undefined,
      serverId: serverId || undefined,
    });
  };

  const handleTestConnection = () => {
    testConnectionMutation.mutate();
  };

  const handleSendTest = () => {
    sendTestMutation.mutate();
  };

  const isOnline = statusQuery.data?.online || false;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/40 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7c3aed] to-[#a855f7] flex items-center justify-center">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Ada Discord Bot</h1>
                <p className="text-sm text-white/60">Welcome Bot Admin Panel</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isOnline ? "bg-green-500" : "bg-red-500"} animate-pulse`} />
              <span className="text-sm font-medium">{isOnline ? "Online" : "Offline"}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="bg-white/5 border border-white/10">
            <TabsTrigger value="dashboard" className="data-[state=active]:bg-[#7c3aed]">
              <Activity className="w-4 h-4 mr-2" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-[#7c3aed]">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </TabsTrigger>
            <TabsTrigger value="config" className="data-[state=active]:bg-[#7c3aed]">
              <Wrench className="w-4 h-4 mr-2" />
              Configuration
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            {/* Bot Status Card */}
            <Card className="bg-white/5 border-white/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {isOnline ? (
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-500" />
                  )}
                  Bot Status
                </CardTitle>
                <CardDescription>
                  {isOnline 
                    ? `Ada is online as ${statusQuery.data?.username || "Unknown"}`
                    : "Bot is offline. Check your configuration."}
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="bg-gradient-to-br from-[#7c3aed]/20 to-[#7c3aed]/5 border-[#7c3aed]/30">
                <CardHeader className="pb-3">
                  <CardDescription className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Today
                  </CardDescription>
                  <CardTitle className="text-3xl">{statsQuery.data?.today || 0}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-white/60">Members welcomed today</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-cyan-500/20 to-cyan-500/5 border-cyan-500/30">
                <CardHeader className="pb-3">
                  <CardDescription className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    This Week
                  </CardDescription>
                  <CardTitle className="text-3xl">{statsQuery.data?.week || 0}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-white/60">Members welcomed this week</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-pink-500/20 to-pink-500/5 border-pink-500/30">
                <CardHeader className="pb-3">
                  <CardDescription className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" />
                    This Month
                  </CardDescription>
                  <CardTitle className="text-3xl">{statsQuery.data?.month || 0}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-white/60">Members welcomed this month</p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Welcomes */}
            <Card className="bg-white/5 border-white/10">
              <CardHeader>
                <CardTitle>Recent Welcome Messages</CardTitle>
                <CardDescription>Last 10 members welcomed to the server</CardDescription>
              </CardHeader>
              <CardContent>
                {welcomesQuery.data && welcomesQuery.data.length > 0 ? (
                  <div className="space-y-3">
                    {welcomesQuery.data.map((welcome: any) => (
                      <div 
                        key={welcome.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7c3aed] to-[#a855f7] flex items-center justify-center">
                            <Users className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-medium">{welcome.username}</p>
                            <p className="text-sm text-white/60">User ID: {welcome.userId}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-white/60">
                            {new Date(welcome.timestamp).toLocaleDateString()}
                          </p>
                          <p className="text-xs text-white/40">
                            {new Date(welcome.timestamp).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-white/60">
                    <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>No welcome messages yet</p>
                    <p className="text-sm text-white/40 mt-1">
                      Welcome messages will appear here when new members join
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card className="bg-white/5 border-white/10">
              <CardHeader>
                <CardTitle>Welcome Message Settings</CardTitle>
                <CardDescription>
                  Customize the welcome message sent to new members
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Enable/Disable Toggle */}
                <div className="flex items-center justify-between p-4 rounded-lg bg-white/5 border border-white/10">
                  <div className="space-y-1">
                    <Label>Enable Auto-Welcome</Label>
                    <p className="text-sm text-white/60">
                      Automatically welcome new members when they join
                    </p>
                  </div>
                  <Switch
                    checked={enabled}
                    onCheckedChange={setEnabled}
                  />
                </div>

                {/* Channel Selector */}
                <div className="space-y-2">
                  <Label htmlFor="channel">Welcome Channel</Label>
                  <Input
                    id="channel"
                    placeholder="Enter channel ID (e.g., 123456789012345678)"
                    value={channelId}
                    onChange={(e) => setChannelId(e.target.value)}
                    className="bg-white/5 border-white/10 focus:border-[#7c3aed]"
                  />
                  <p className="text-xs text-white/40">
                    Right-click on a channel in Discord and select "Copy Channel ID"
                  </p>
                </div>

                {/* Message Template */}
                <div className="space-y-2">
                  <Label htmlFor="message">Welcome Message Template</Label>
                  <Textarea
                    id="message"
                    placeholder="Enter your welcome message..."
                    value={messageTemplate}
                    onChange={(e) => setMessageTemplate(e.target.value)}
                    className="bg-white/5 border-white/10 focus:border-[#7c3aed] min-h-[120px]"
                  />
                  <p className="text-xs text-white/40">
                    Use @&#123;username&#125; to mention the new member
                  </p>
                </div>

                {/* Preview */}
                <div className="space-y-2">
                  <Label>Message Preview</Label>
                  <div className="p-4 rounded-lg bg-[#2b2d31] border border-white/10">
                    <p className="text-sm">
                      {messageTemplate.replace("@{username}", "@NewUser")}
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={handleSaveSettings}
                    disabled={updateConfigMutation.isPending}
                    className="bg-[#7c3aed] hover:bg-[#6d28d9]"
                  >
                    {updateConfigMutation.isPending ? "Saving..." : "Save Settings"}
                  </Button>
                  <Button
                    onClick={handleSendTest}
                    disabled={sendTestMutation.isPending || !isOnline}
                    variant="outline"
                    className="border-white/10"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    {sendTestMutation.isPending ? "Sending..." : "Send Test Message"}
                  </Button>
                </div>

                {sendTestMutation.isSuccess && (
                  <Alert className="bg-green-500/10 border-green-500/30">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <AlertTitle>Success!</AlertTitle>
                    <AlertDescription>Test message sent successfully</AlertDescription>
                  </Alert>
                )}

                {sendTestMutation.isError && (
                  <Alert className="bg-red-500/10 border-red-500/30">
                    <XCircle className="h-4 w-4 text-red-500" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>
                      {(sendTestMutation.error as any)?.message || "Failed to send test message"}
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Configuration Tab */}
          <TabsContent value="config" className="space-y-6">
            {/* Instructions Alert */}
            <Alert className="bg-[#7c3aed]/10 border-[#7c3aed]/30">
              <Info className="h-4 w-4 text-[#7c3aed]" />
              <AlertTitle>Setup Instructions</AlertTitle>
              <AlertDescription className="space-y-2">
                <p>To use Ada Discord Bot, you need to create a Discord bot and get your bot token:</p>
                <Button
                  variant="link"
                  className="h-auto p-0 text-[#7c3aed]"
                  onClick={() => setShowInstructions(!showInstructions)}
                >
                  {showInstructions ? "Hide" : "Show"} detailed instructions
                </Button>
              </AlertDescription>
            </Alert>

            {showInstructions && (
              <Card className="bg-white/5 border-white/10">
                <CardHeader>
                  <CardTitle>How to Create a Discord Bot</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div className="space-y-2">
                    <h4 className="font-semibold text-[#7c3aed]">Step 1: Create a Discord Application</h4>
                    <ol className="list-decimal list-inside space-y-1 text-white/80 pl-4">
                      <li>Go to <a href="https://discord.com/developers/applications" target="_blank" rel="noopener noreferrer" className="text-[#7c3aed] hover:underline inline-flex items-center gap-1">Discord Developer Portal<ExternalLink className="w-3 h-3" /></a></li>
                      <li>Click "New Application" and give it a name (e.g., "Ada Welcome Bot")</li>
                      <li>Go to the "Bot" section in the left sidebar</li>
                      <li>Click "Add Bot" and confirm</li>
                    </ol>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-semibold text-[#7c3aed]">Step 2: Get Your Bot Token</h4>
                    <ol className="list-decimal list-inside space-y-1 text-white/80 pl-4">
                      <li>In the Bot section, click "Reset Token"</li>
                      <li>Copy the token (you'll need this below)</li>
                      <li><strong>Important:</strong> Never share your bot token publicly!</li>
                    </ol>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-semibold text-[#7c3aed]">Step 3: Enable Required Intents</h4>
                    <ol className="list-decimal list-inside space-y-1 text-white/80 pl-4">
                      <li>Scroll down to "Privileged Gateway Intents"</li>
                      <li>Enable <strong>"SERVER MEMBERS INTENT"</strong> (required to detect new members)</li>
                      <li>Save changes</li>
                    </ol>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-semibold text-[#7c3aed]">Step 4: Invite Bot to Your Server</h4>
                    <ol className="list-decimal list-inside space-y-1 text-white/80 pl-4">
                      <li>Go to "OAuth2" → "URL Generator"</li>
                      <li>Select scope: <strong>bot</strong></li>
                      <li>Select permissions: <strong>Send Messages, View Channels</strong></li>
                      <li>Copy the generated URL and open it in your browser</li>
                      <li>Select your server and authorize the bot</li>
                    </ol>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-semibold text-[#7c3aed]">Step 5: Get Server & Channel IDs</h4>
                    <ol className="list-decimal list-inside space-y-1 text-white/80 pl-4">
                      <li>Enable Developer Mode in Discord (Settings → Advanced → Developer Mode)</li>
                      <li>Right-click your server icon and "Copy Server ID"</li>
                      <li>Right-click the welcome channel and "Copy Channel ID"</li>
                    </ol>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card className="bg-white/5 border-white/10">
              <CardHeader>
                <CardTitle>Bot Configuration</CardTitle>
                <CardDescription>
                  Enter your Discord bot credentials
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Bot Token */}
                <div className="space-y-2">
                  <Label htmlFor="token">Discord Bot Token</Label>
                  <Input
                    id="token"
                    type="password"
                    placeholder={configQuery.data?.hasToken ? "***CONFIGURED***" : "Enter your bot token"}
                    value={botToken}
                    onChange={(e) => setBotToken(e.target.value)}
                    className="bg-white/5 border-white/10 focus:border-[#7c3aed] font-mono"
                  />
                  <p className="text-xs text-white/40">
                    {configQuery.data?.hasToken 
                      ? "Token is configured. Leave empty to keep current token."
                      : "Get this from Discord Developer Portal → Bot section"}
                  </p>
                </div>

                {/* Server ID */}
                <div className="space-y-2">
                  <Label htmlFor="server">Discord Server ID</Label>
                  <Input
                    id="server"
                    placeholder={configQuery.data?.serverId || "Enter your server ID"}
                    value={serverId}
                    onChange={(e) => setServerId(e.target.value)}
                    className="bg-white/5 border-white/10 focus:border-[#7c3aed] font-mono"
                  />
                  <p className="text-xs text-white/40">
                    Right-click your server icon and select "Copy Server ID"
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={handleSaveConfig}
                    disabled={updateConfigMutation.isPending}
                    className="bg-[#7c3aed] hover:bg-[#6d28d9]"
                  >
                    {updateConfigMutation.isPending ? "Saving..." : "Save Configuration"}
                  </Button>
                  <Button
                    onClick={handleTestConnection}
                    disabled={testConnectionMutation.isPending || !configQuery.data?.hasToken}
                    variant="outline"
                    className="border-white/10"
                  >
                    {testConnectionMutation.isPending ? "Testing..." : "Test Connection"}
                  </Button>
                </div>

                {updateConfigMutation.isSuccess && (
                  <Alert className="bg-green-500/10 border-green-500/30">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <AlertTitle>Success!</AlertTitle>
                    <AlertDescription>Configuration saved successfully. Bot will restart.</AlertDescription>
                  </Alert>
                )}

                {testConnectionMutation.isSuccess && (
                  <Alert className="bg-green-500/10 border-green-500/30">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <AlertTitle>Connection Successful!</AlertTitle>
                    <AlertDescription>
                      Connected as {testConnectionMutation.data?.botUsername} (ID: {testConnectionMutation.data?.botId})
                    </AlertDescription>
                  </Alert>
                )}

                {testConnectionMutation.isError && (
                  <Alert className="bg-red-500/10 border-red-500/30">
                    <XCircle className="h-4 w-4 text-red-500" />
                    <AlertTitle>Connection Failed</AlertTitle>
                    <AlertDescription>
                      {(testConnectionMutation.error as any)?.message || "Failed to connect to Discord"}
                    </AlertDescription>
                  </Alert>
                )}

                {updateConfigMutation.isError && (
                  <Alert className="bg-red-500/10 border-red-500/30">
                    <XCircle className="h-4 w-4 text-red-500" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>
                      {(updateConfigMutation.error as any)?.message || "Failed to save configuration"}
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default App;
