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
  Minus,
  Square,
  Shield,
  Lock,
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Login Screen Component
const LoginScreen = ({ onLogin, logs, addLog }) => {
  const [licenseKey, setLicenseKey] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!licenseKey.trim()) {
      toast.error("Please enter a license key");
      addLog("error", "License key required");
      return;
    }

    setIsLoading(true);
    addLog("info", "Connecting to KeyAuth servers...");

    try {
      const response = await axios.post(`${API}/auth/login`, {
        license_key: licenseKey,
      });

      if (response.data.success) {
        addLog("success", "License validated successfully");
        addLog("success", `Welcome, ${response.data.username || "User"}!`);
        toast.success("Login successful!");
        onLogin(response.data);
      } else {
        addLog("error", response.data.message || "Authentication failed");
        toast.error(response.data.message || "Invalid license key");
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
      <div className="flex flex-col items-center gap-4">
        <Shield className="w-16 h-16 text-blue-500" />
        <h1 className="login-logo">XTOM MOUSE</h1>
        <p className="text-slate-400 text-sm font-mono tracking-wider">
          AIMBOT SOFTWARE v1.0
        </p>
      </div>

      <form onSubmit={handleLogin} className="login-form">
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={licenseKey}
            onChange={(e) => setLicenseKey(e.target.value)}
            placeholder="Enter License Key"
            className="input-field pl-10"
            data-testid="license-key-input"
            disabled={isLoading}
          />
        </div>

        <button
          type="submit"
          className="btn-primary w-full flex items-center justify-center gap-2"
          disabled={isLoading}
          data-testid="login-button"
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Connecting...
            </>
          ) : (
            <>
              <Zap className="w-4 h-4" />
              Connect
            </>
          )}
        </button>
      </form>

      <div className="w-full max-w-md">
        <div className="panel-header">
          <Terminal className="w-4 h-4 text-blue-400" />
          <span className="panel-title">Console</span>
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
    addLog("info", "Clearing temp files...");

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
    addLog("info", "Applying settings...");

    try {
      const response = await axios.post(
        `${API}/apply-settings/${session.session_id}`
      );
      if (response.data.success) {
        addLog("success", "Settings applied to system");
        toast.success("Settings applied successfully!");
      }
    } catch (error) {
      addLog("error", "Failed to apply settings");
      toast.error("Failed to apply settings");
    } finally {
      setIsApplying(false);
    }
  };

  const toggleOptions = [
    {
      key: "boost_fps_v1",
      label: "BOOST FPS V1",
      icon: Zap,
    },
    {
      key: "boost_fps_v2",
      label: "BOOST FPS V2",
      icon: Zap,
    },
    {
      key: "keyboard_optimizer",
      label: "Keyboard Optimizer",
      icon: Keyboard,
    },
    {
      key: "network_optimizer",
      label: "Network Optimizer",
      icon: Wifi,
    },
    {
      key: "mouse_optimizer",
      label: "Mouse Optimizer",
      icon: Mouse,
    },
    {
      key: "zero_input_lag",
      label: "0 Input Lag",
      icon: Gauge,
    },
    {
      key: "monitor_1ms",
      label: "Monitor 1MS",
      icon: Monitor,
    },
    {
      key: "fullscreen_fix",
      label: "Fullscreen Fix",
      icon: Monitor,
    },
    {
      key: "gpu_tweaks",
      label: "GPU Tweaks",
      icon: Gamepad2,
    },
    {
      key: "live_counter",
      label: "Live Counter",
      icon: Play,
    },
  ];

  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4"
      data-testid="dashboard"
    >
      {/* Left Column */}
      <div className="lg:col-span-3 flex flex-col gap-4">
        {/* Clear Temp Panel */}
        <div className="panel" data-testid="clear-temp-panel">
          <div className="panel-header">
            <Trash2 className="w-4 h-4 text-blue-400" />
            <span className="panel-title">Clear Temp:</span>
          </div>
          <p className="text-xs text-slate-400 mb-3 font-mono">
            Clear Temp files
          </p>
          <button
            onClick={handleClearTemp}
            disabled={isClearing}
            className="btn-secondary w-full flex items-center justify-center gap-2"
            data-testid="clear-temp-button"
          >
            {isClearing ? (
              <div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
            Clear
          </button>
        </div>

        {/* Command Prompt Panel */}
        <div className="panel flex-1" data-testid="command-prompt-panel">
          <div className="panel-header">
            <Terminal className="w-4 h-4 text-blue-400" />
            <span className="panel-title">Command Prompt</span>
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
            <Settings className="w-4 h-4 text-blue-400" />
            <span className="panel-title">Optimization</span>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            {toggleOptions.slice(0, 10).map((option) => (
              <div key={option.key} className="toggle-item">
                <span className="toggle-label text-[10px]">{option.label}</span>
                <Switch
                  checked={settings[option.key]}
                  onCheckedChange={(checked) =>
                    updateSetting(option.key, checked)
                  }
                  data-testid={`toggle-${option.key}`}
                  className="scale-75"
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
            <Settings className="w-4 h-4 text-blue-400" />
            <span className="panel-title">Home</span>
          </div>

          {/* Mouse Acceleration Slider */}
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Mouse className="w-4 h-4 text-blue-400" />
              <span className="text-xs text-slate-300 font-mono uppercase tracking-wider">
                Mouse Acceleration:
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
            <div className="text-center text-xs text-blue-400 font-mono mt-1">
              {settings.mouse_acceleration}%
            </div>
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
        <div className="panel graph-container" data-testid="graph-panel">
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={graphData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(30, 58, 138, 0.3)"
              />
              <XAxis
                dataKey="x"
                stroke="#64748B"
                tick={{ fill: "#64748B", fontSize: 10 }}
              />
              <YAxis
                stroke="#64748B"
                tick={{ fill: "#64748B", fontSize: 10 }}
              />
              <Line
                type="monotone"
                dataKey="points"
                stroke="#3B82F6"
                strokeWidth={2}
                dot={{ fill: "#60A5FA", strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: "#60A5FA" }}
                name="Points"
              />
            </LineChart>
          </ResponsiveContainer>
          <div className="flex justify-end mt-2">
            <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
              <div className="w-3 h-0.5 bg-blue-500" />
              Points
            </div>
          </div>
        </div>
      </div>

      {/* Right Column */}
      <div className="lg:col-span-3 flex flex-col gap-4">
        {/* Settings Apply Panel */}
        <div className="panel" data-testid="settings-apply-panel">
          <div className="panel-header">
            <Settings className="w-4 h-4 text-blue-400" />
            <span className="panel-title">Settings Apply:</span>
          </div>
          <p className="text-xs text-slate-400 mb-3 font-mono">
            Apply Settings in every game.
          </p>
          <button
            onClick={handleApplySettings}
            disabled={isApplying}
            className="btn-primary w-full flex items-center justify-center gap-2"
            data-testid="apply-button"
          >
            {isApplying ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            Apply
          </button>
        </div>

        {/* Settings Panel */}
        <div className="panel flex-1" data-testid="settings-panel">
          <div className="panel-header">
            <Settings className="w-4 h-4 text-blue-400" />
            <span className="panel-title">Settings</span>
          </div>

          <div className="space-y-3">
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
            <Shield className="w-4 h-4 text-green-400" />
            <span className="panel-title text-green-400">Connected</span>
          </div>
          <div className="space-y-2 text-xs font-mono">
            <div className="flex justify-between">
              <span className="text-slate-500">User:</span>
              <span className="text-blue-400">{session.username || "User"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Plan:</span>
              <span className="text-green-400">
                {session.subscription || "Premium"}
              </span>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="btn-secondary w-full mt-4 flex items-center justify-center gap-2 text-red-400 hover:text-red-300"
            data-testid="logout-button"
          >
            <X className="w-4 h-4" />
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
    addLog("info", "XTOM Mouse Aimbot v1.0");
    addLog("info", "Waiting for license key...");

    // Check for existing session
    const savedSession = localStorage.getItem("xtom_session");
    if (savedSession) {
      try {
        const parsed = JSON.parse(savedSession);
        // Verify session is still valid
        axios
          .get(`${API}/auth/verify/${parsed.session_id}`)
          .then((response) => {
            if (response.data.valid) {
              setSession(parsed);
              setIsAuthenticated(true);
              addLog("success", "Session restored");
              addLog("info", `Connected by: ${parsed.username || "User"}`);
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
    addLog("info", `Connected by: ${sessionData.username || "User"}`);
  };

  const handleLogout = () => {
    setSession(null);
    setIsAuthenticated(false);
    localStorage.removeItem("xtom_session");
    setLogs([]);
    addLog("info", "Disconnected from server");
    addLog("info", "Waiting for license key...");
  };

  return (
    <div className="app-container">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#12141D",
            border: "1px solid rgba(30, 58, 138, 0.5)",
            color: "#E2E8F0",
          },
        }}
      />

      <div
        className="window-frame w-full max-w-6xl"
        data-testid="main-window"
      >
        {/* Scanlines overlay */}
        <div className="scanlines" />

        {/* Window Header */}
        <div className="window-header">
          <div className="flex items-center gap-3">
            <Mouse className="w-5 h-5 text-blue-400" />
            <span className="window-title">XTOM MOUSE | Aimbot Software</span>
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
        <div className="min-h-[600px]">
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
