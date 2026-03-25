import { useState, useEffect, useCallback } from "react";
import "@/App.css";
import axios from "axios";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Toaster, toast } from "sonner";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import {
  Settings,
  Trash2,
  Terminal,
  Zap,
  Monitor,
  Keyboard,
  Wifi,
  Mouse,
  Gamepad2,
  Gauge,
  Play,
  X,
  Shield,
  User,
  Lock,
  LogOut,
  Check,
  Target,
  Move,
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Logo URL
const LOGO_URL = "https://customer-assets.emergentagent.com/job_mouse-auth-deploy/artifacts/9zp01mth_LOGO.png";

// Login Screen Component
const LoginScreen = ({ onLogin, logs, addLog }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      toast.error("Please enter username and password");
      addLog("error", "Username and password required");
      return;
    }

    setIsLoading(true);
    addLog("info", "Connecting to authentication server...");

    try {
      const response = await axios.post(`${API}/auth/login`, {
        username: username,
        password: password,
      });

      if (response.data.success) {
        addLog("success", "Authentication successful");
        addLog("success", `Welcome, ${response.data.username || username}!`);
        toast.success("Login successful!");
        onLogin(response.data);
      } else {
        addLog("error", response.data.message || "Authentication failed");
        toast.error(response.data.message || "Invalid credentials");
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Connection failed";
      addLog("error", errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container" data-testid="login-screen">
      <div className="flex flex-col items-center gap-6">
        <img 
          src={LOGO_URL} 
          alt="XTOM AI" 
          className="login-logo"
          style={{ 
            filter: 'brightness(1.1)',
            mixBlendMode: 'lighten'
          }}
          data-testid="login-logo"
        />
        <div className="text-center">
          <h1 className="login-title">XTOM AI AIMLOCK MOUSE</h1>
          <p className="text-sm text-stone-500 tracking-widest uppercase mt-2">PROFESSIONAL AIMLOCK v1.0</p>
        </div>
      </div>

      <form onSubmit={handleLogin} className="login-form">
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            className="input-field pl-10"
            data-testid="username-input"
            disabled={isLoading}
          />
        </div>

        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="input-field pl-10"
            data-testid="password-input"
            disabled={isLoading}
          />
        </div>

        <button
          type="submit"
          className="btn-primary w-full flex items-center justify-center gap-2 mt-2"
          disabled={isLoading}
          data-testid="login-button"
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-stone-900 border-t-transparent rounded-full animate-spin" />
              Authenticating...
            </>
          ) : (
            <>
              <Shield className="w-4 h-4" />
              Login
            </>
          )}
        </button>
      </form>

      <div className="w-full max-w-md">
        <div className="flex items-center gap-2 mb-3">
          <Terminal className="w-4 h-4 text-stone-500" />
          <span className="text-[10px] font-medium text-stone-500 uppercase tracking-wider">System Console</span>
        </div>
        <div className="log-console" data-testid="login-console">
          {logs.map((log, index) => (
            <div key={index} className={`log-line log-entry log-${log.type}`}>
              <span className="log-time">[{log.time}]</span>
              <span>{log.message}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Main Dashboard Component
const Dashboard = ({ session, onLogout, logs, addLog }) => {
  const [settings, setSettings] = useState({
    mouse_acceleration: 0,
    index_value: 0,
    zx_value: 54,
    yx_value: 23,
    dpi_value: 800,
    x_sensitivity: 1.0,
    y_sensitivity: 1.0,
    boost_fps_v1: false,
    boost_fps_v2: false,
    keyboard_optimizer: false,
    network_optimizer: false,
    mouse_optimizer: false,
    zero_input_lag: false,
    monitor_1ms: false,
    fullscreen_fix: false,
    gpu_tweaks: false,
    live_counter: false,
  });

  const [graphData] = useState([
    { x: 0, points: 10 },
    { x: 1, points: 25 },
    { x: 2, points: 55 },
    { x: 3, points: 45 },
    { x: 4, points: 30 },
  ]);

  const [isApplying, setIsApplying] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  // Load settings on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const response = await axios.get(
          `${API}/settings/${session.session_id}`
        );
        if (response.data) {
          setSettings((prev) => ({ ...prev, ...response.data }));
        }
      } catch (error) {
        console.error("Failed to load settings:", error);
      }
    };
    loadSettings();
  }, [session.session_id]);

  const updateSetting = useCallback(
    async (key, value) => {
      setSettings((prev) => ({ ...prev, [key]: value }));

      try {
        await axios.post(`${API}/settings/${session.session_id}`, {
          [key]: value,
        });
      } catch (error) {
        console.error("Failed to save setting:", error);
      }
    },
    [session.session_id]
  );

  const handleClearTemp = async () => {
    setIsClearing(true);
    addLog("info", "Clearing temporary files...");

    try {
      const response = await axios.post(
        `${API}/clear-temp/${session.session_id}`
      );
      if (response.data.success) {
        addLog(
          "success",
          `Cleared ${response.data.files_removed} files (${response.data.space_freed})`
        );
        toast.success("Temp files cleared!");
      }
    } catch (error) {
      addLog("error", "Failed to clear temp files");
      toast.error("Failed to clear temp files");
    } finally {
      setIsClearing(false);
    }
  };

  const handleApplySettings = async () => {
    setIsApplying(true);
    addLog("info", "Applying configuration...");

    try {
      const response = await axios.post(
        `${API}/apply-settings/${session.session_id}`
      );
      if (response.data.success) {
        addLog("success", "Configuration applied successfully");
        toast.success("Settings applied!");
      }
    } catch (error) {
      addLog("error", "Failed to apply settings");
      toast.error("Failed to apply settings");
    } finally {
      setIsApplying(false);
    }
  };

  const toggleOptions = [
    { key: "boost_fps_v1", label: "Boost FPS V1", icon: Zap },
    { key: "boost_fps_v2", label: "Boost FPS V2", icon: Zap },
    { key: "keyboard_optimizer", label: "Keyboard Optimizer", icon: Keyboard },
    { key: "network_optimizer", label: "Network Optimizer", icon: Wifi },
    { key: "mouse_optimizer", label: "Mouse Optimizer", icon: Mouse },
    { key: "zero_input_lag", label: "Zero Input Lag", icon: Gauge },
    { key: "monitor_1ms", label: "Monitor 1MS", icon: Monitor },
    { key: "fullscreen_fix", label: "Fullscreen Fix", icon: Monitor },
    { key: "gpu_tweaks", label: "GPU Tweaks", icon: Gamepad2 },
    { key: "live_counter", label: "Live Counter", icon: Play },
  ];

  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-5"
      data-testid="dashboard"
    >
      {/* Left Column */}
      <div className="lg:col-span-3 flex flex-col gap-4">
        {/* Clear Temp Panel */}
        <div className="panel" data-testid="clear-temp-panel">
          <div className="panel-header">
            <Trash2 className="w-4 h-4 text-stone-400" />
            <span className="panel-title">Clear Temp</span>
          </div>
          <p className="text-xs text-stone-500 mb-4">
            Remove temporary system files
          </p>
          <button
            onClick={handleClearTemp}
            disabled={isClearing}
            className="btn-secondary w-full flex items-center justify-center gap-2"
            data-testid="clear-temp-button"
          >
            {isClearing ? (
              <div className="w-4 h-4 border-2 border-stone-400 border-t-transparent rounded-full animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
            Clear Files
          </button>
        </div>

        {/* Command Prompt Panel */}
        <div className="panel flex-1" data-testid="command-prompt-panel">
          <div className="panel-header">
            <Terminal className="w-4 h-4 text-stone-400" />
            <span className="panel-title">System Log</span>
          </div>
          <div className="log-console" data-testid="command-console">
            {logs.map((log, index) => (
              <div key={index} className={`log-line log-entry log-${log.type}`}>
                <span className="log-time">[{log.time}]</span>
                <span>{log.message}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Optimization Panel */}
        <div className="panel" data-testid="optimization-panel">
          <div className="panel-header">
            <Settings className="w-4 h-4 text-stone-400" />
            <span className="panel-title">Optimizations</span>
          </div>
          <div className="space-y-0">
            {toggleOptions.slice(0, 5).map((option) => (
              <div key={option.key} className="toggle-item">
                <span className="toggle-label">{option.label}</span>
                <Switch
                  checked={settings[option.key]}
                  onCheckedChange={(checked) =>
                    updateSetting(option.key, checked)
                  }
                  data-testid={`toggle-${option.key}`}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Center Column */}
      <div className="lg:col-span-6 flex flex-col gap-4">
        {/* Home Panel with Mouse */}
        <div className="panel" data-testid="home-panel">
          <div className="panel-header">
            <Mouse className="w-4 h-4 text-stone-400" />
            <span className="panel-title">Mouse Control</span>
          </div>

          {/* Mouse Acceleration Slider */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-stone-400 font-medium uppercase tracking-wider">
                Acceleration
              </span>
              <span className="text-sm text-stone-100 font-mono">
                {settings.mouse_acceleration}%
              </span>
            </div>
            <Slider
              value={[settings.mouse_acceleration]}
              onValueChange={(value) =>
                updateSetting("mouse_acceleration", value[0])
              }
              max={100}
              step={1}
              className="w-full"
              data-testid="acceleration-slider"
            />
          </div>

          {/* Mouse Image */}
          <div className="mouse-container">
            <img
              src="https://images.unsplash.com/photo-1629429408209-1f912961dbd8?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NjZ8MHwxfHNlYXJjaHwzfHxnYW1pbmclMjBtb3VzZXxlbnwwfHx8fDE3NzQ0NjE4Njl8MA&ixlib=rb-4.1.0&q=85&w=400"
              alt="Gaming Mouse"
              className="mouse-image"
              data-testid="mouse-image"
            />
          </div>
        </div>

        {/* Graph Panel */}
        <div className="panel" data-testid="graph-panel">
          <div className="panel-header">
            <Gauge className="w-4 h-4 text-stone-400" />
            <span className="panel-title">Performance Graph</span>
          </div>
          <div className="graph-container">
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={graphData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255, 255, 255, 0.05)"
                  vertical={false}
                />
                <XAxis
                  dataKey="x"
                  stroke="#57534e"
                  tick={{ fill: "#57534e", fontSize: 10 }}
                  axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                />
                <YAxis
                  stroke="#57534e"
                  tick={{ fill: "#57534e", fontSize: 10 }}
                  axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                />
                <Line
                  type="monotone"
                  dataKey="points"
                  stroke="#fafaf9"
                  strokeWidth={2}
                  dot={{ fill: "#fafaf9", strokeWidth: 0, r: 3 }}
                  activeDot={{ r: 5, fill: "#fafaf9" }}
                  name="Points"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* DPI & Sensitivity Panel */}
        <div className="panel" data-testid="dpi-sensitivity-panel">
          <div className="panel-header">
            <Target className="w-4 h-4 text-stone-400" />
            <span className="panel-title">DPI & Sensitivity</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* DPI Setting */}
            <div className="bg-[#0d0d0d] rounded-lg p-4 border border-white/5">
              <div className="flex items-center gap-2 mb-3">
                <Target className="w-4 h-4 text-stone-500" />
                <span className="text-xs text-stone-400 font-medium uppercase tracking-wider">DPI</span>
              </div>
              <input
                type="number"
                value={settings.dpi_value}
                onChange={(e) => updateSetting("dpi_value", parseInt(e.target.value) || 0)}
                className="w-full bg-transparent border border-white/10 rounded px-3 py-2 text-xl font-mono text-stone-100 text-center focus:border-white/25 focus:outline-none transition-colors"
                data-testid="dpi-input"
                min="100"
                max="16000"
                step="100"
              />
              <div className="flex justify-between mt-2 text-[10px] text-stone-600">
                <span>100</span>
                <span>16000</span>
              </div>
            </div>

            {/* X Sensitivity */}
            <div className="bg-[#0d0d0d] rounded-lg p-4 border border-white/5">
              <div className="flex items-center gap-2 mb-3">
                <Move className="w-4 h-4 text-stone-500" />
                <span className="text-xs text-stone-400 font-medium uppercase tracking-wider">X Sens</span>
              </div>
              <input
                type="number"
                value={settings.x_sensitivity}
                onChange={(e) => updateSetting("x_sensitivity", parseFloat(e.target.value) || 0)}
                className="w-full bg-transparent border border-white/10 rounded px-3 py-2 text-xl font-mono text-stone-100 text-center focus:border-white/25 focus:outline-none transition-colors"
                data-testid="x-sensitivity-input"
                min="0.1"
                max="10"
                step="0.1"
              />
              <div className="mt-3">
                <Slider
                  value={[settings.x_sensitivity * 10]}
                  onValueChange={(value) => updateSetting("x_sensitivity", value[0] / 10)}
                  max={100}
                  step={1}
                  className="w-full"
                  data-testid="x-sensitivity-slider"
                />
              </div>
            </div>

            {/* Y Sensitivity */}
            <div className="bg-[#0d0d0d] rounded-lg p-4 border border-white/5">
              <div className="flex items-center gap-2 mb-3">
                <Move className="w-4 h-4 text-stone-500 rotate-90" />
                <span className="text-xs text-stone-400 font-medium uppercase tracking-wider">Y Sens</span>
              </div>
              <input
                type="number"
                value={settings.y_sensitivity}
                onChange={(e) => updateSetting("y_sensitivity", parseFloat(e.target.value) || 0)}
                className="w-full bg-transparent border border-white/10 rounded px-3 py-2 text-xl font-mono text-stone-100 text-center focus:border-white/25 focus:outline-none transition-colors"
                data-testid="y-sensitivity-input"
                min="0.1"
                max="10"
                step="0.1"
              />
              <div className="mt-3">
                <Slider
                  value={[settings.y_sensitivity * 10]}
                  onValueChange={(value) => updateSetting("y_sensitivity", value[0] / 10)}
                  max={100}
                  step={1}
                  className="w-full"
                  data-testid="y-sensitivity-slider"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column */}
      <div className="lg:col-span-3 flex flex-col gap-4">
        {/* Apply Settings Panel */}
        <div className="panel" data-testid="settings-apply-panel">
          <div className="panel-header">
            <Check className="w-4 h-4 text-stone-400" />
            <span className="panel-title">Apply Settings</span>
          </div>
          <p className="text-xs text-stone-500 mb-4">
            Apply configuration to all games
          </p>
          <button
            onClick={handleApplySettings}
            disabled={isApplying}
            className="btn-primary w-full flex items-center justify-center gap-2"
            data-testid="apply-button"
          >
            {isApplying ? (
              <div className="w-4 h-4 border-2 border-stone-900 border-t-transparent rounded-full animate-spin" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            Apply
          </button>
        </div>

        {/* More Optimizations */}
        <div className="panel" data-testid="more-optimizations-panel">
          <div className="panel-header">
            <Zap className="w-4 h-4 text-stone-400" />
            <span className="panel-title">More Options</span>
          </div>
          <div className="space-y-0">
            {toggleOptions.slice(5, 10).map((option) => (
              <div key={option.key} className="toggle-item">
                <span className="toggle-label">{option.label}</span>
                <Switch
                  checked={settings[option.key]}
                  onCheckedChange={(checked) =>
                    updateSetting(option.key, checked)
                  }
                  data-testid={`toggle-${option.key}`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Settings Panel */}
        <div className="panel" data-testid="settings-panel">
          <div className="panel-header">
            <Settings className="w-4 h-4 text-stone-400" />
            <span className="panel-title">Parameters</span>
          </div>

          <div className="space-y-2">
            <div className="settings-row">
              <input
                type="number"
                value={settings.index_value}
                onChange={(e) =>
                  updateSetting("index_value", parseInt(e.target.value) || 0)
                }
                className="settings-input flex-1"
                data-testid="index-input"
              />
              <span className="settings-label">INDEX</span>
            </div>

            <div className="settings-row">
              <input
                type="number"
                value={settings.zx_value}
                onChange={(e) =>
                  updateSetting("zx_value", parseInt(e.target.value) || 0)
                }
                className="settings-input flex-1"
                data-testid="zx-input"
              />
              <span className="settings-label">Z/X</span>
            </div>

            <div className="settings-row">
              <input
                type="number"
                value={settings.yx_value}
                onChange={(e) =>
                  updateSetting("yx_value", parseInt(e.target.value) || 0)
                }
                className="settings-input flex-1"
                data-testid="yx-input"
              />
              <span className="settings-label">Y/X</span>
            </div>
          </div>
        </div>

        {/* User Info Panel */}
        <div className="panel" data-testid="user-info-panel">
          <div className="panel-header">
            <div className="status-dot" />
            <span className="panel-title text-green-400">Connected</span>
          </div>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-stone-500">User</span>
              <span className="text-stone-200 font-medium">{session.username || "User"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-stone-500">Plan</span>
              <span className="text-green-400 font-medium">
                {session.subscription || "Premium"}
              </span>
            </div>
          </div>
          <div className="divider" />
          <button
            onClick={onLogout}
            className="btn-secondary w-full flex items-center justify-center gap-2"
            data-testid="logout-button"
          >
            <LogOut className="w-4 h-4" />
            Disconnect
          </button>
        </div>
      </div>
    </div>
  );
};

// Main App Component
function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [session, setSession] = useState(null);
  const [logs, setLogs] = useState([]);

  const addLog = useCallback((type, message) => {
    const now = new Date();
    const time = now.toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    setLogs((prev) => [...prev.slice(-50), { type, message, time }]);
  }, []);

  useEffect(() => {
    addLog("info", "XTOM AI AIMLOCK MOUSE v1.0");
    addLog("info", "Professional Aimlock initialized");
    addLog("info", "Awaiting authentication...");

    // Check for existing session
    const savedSession = localStorage.getItem("xtom_session");
    if (savedSession) {
      try {
        const parsed = JSON.parse(savedSession);
        axios
          .get(`${API}/auth/verify/${parsed.session_id}`)
          .then((response) => {
            if (response.data.valid) {
              setSession(parsed);
              setIsAuthenticated(true);
              addLog("success", "Session restored");
              addLog("info", `Connected as: ${parsed.username || "User"}`);
            } else {
              localStorage.removeItem("xtom_session");
            }
          })
          .catch(() => {
            localStorage.removeItem("xtom_session");
          });
      } catch {
        localStorage.removeItem("xtom_session");
      }
    }
  }, [addLog]);

  const handleLogin = (sessionData) => {
    setSession(sessionData);
    setIsAuthenticated(true);
    localStorage.setItem("xtom_session", JSON.stringify(sessionData));
    addLog("info", `Connected as: ${sessionData.username || "User"}`);
  };

  const handleLogout = () => {
    setSession(null);
    setIsAuthenticated(false);
    localStorage.removeItem("xtom_session");
    setLogs([]);
    addLog("info", "Session terminated");
    addLog("info", "Awaiting authentication...");
  };

  return (
    <div className="app-container">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#161616",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            color: "#fafaf9",
            fontSize: "12px",
          },
        }}
      />

      <div
        className="window-frame w-full max-w-6xl"
        data-testid="main-window"
      >
        {/* Window Header */}
        <div className="window-header">
          <div className="flex items-center gap-3">
            <img 
              src={LOGO_URL} 
              alt="XTOM" 
              className="h-5 w-auto"
              style={{ filter: 'brightness(1.1)', mixBlendMode: 'lighten' }}
            />
            <span className="window-title">
              XTOM AI AIMLOCK MOUSE
              <span className="window-subtitle">| PROFESSIONAL AIMLOCK</span>
            </span>
          </div>
          <div className="window-controls">
            <div
              className="window-control minimize"
              data-testid="minimize-btn"
            />
            <div
              className="window-control maximize"
              data-testid="maximize-btn"
            />
            <div className="window-control close" data-testid="close-btn" />
          </div>
        </div>

        {/* Window Content */}
        <div className="min-h-[620px]">
          {!isAuthenticated ? (
            <LoginScreen onLogin={handleLogin} logs={logs} addLog={addLog} />
          ) : (
            <Dashboard
              session={session}
              onLogout={handleLogout}
              logs={logs}
              addLog={addLog}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
