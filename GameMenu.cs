using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Win32;

namespace GameMenuLauncher
{
    static class Program
    {
        public const int PORT = 17580;
        private static TcpListener _listener;
        private static NotifyIcon _trayIcon;
        private static MenuItem _trayStartupItem;
        private static bool _running = true;

        [STAThread]
        static void Main(string[] args)
        {
            bool createdNew;
            using (Mutex mutex = new Mutex(true, "Global\\GcafeGameMenuLauncherMutex", out createdNew))
            {
                if (!createdNew)
                {
                    OpenAppWindow("http://127.0.0.1:" + PORT);
                    return;
                }

                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);

                // Load saved settings (Startup app + Desktop Icons hidden/visible state)
                SettingsManager.Init();

                StartHttpServer();

                _trayIcon = new NotifyIcon();
                _trayIcon.Icon = ExtractOwnIcon();
                _trayIcon.Text = "GameMenu Launcher (127.0.0.1:" + PORT + ")";
                _trayIcon.Visible = true;

                ContextMenu trayMenu = new ContextMenu();
                trayMenu.MenuItems.Add("Mở GameMenu", (s, e) => OpenAppWindow("http://127.0.0.1:" + PORT));
                trayMenu.MenuItems.Add("Ẩn / Hiện Icon Desktop", (s, e) =>
                {
                    bool visible = Win32Desktop.ToggleDesktopIcons();
                    SettingsManager.SaveDesktopIconsState(visible);
                });

                _trayStartupItem = new MenuItem("Khởi động cùng Windows");
                _trayStartupItem.Checked = SettingsManager.AutoStart;
                _trayStartupItem.Click += (s, e) =>
                {
                    bool next = !SettingsManager.AutoStart;
                    SettingsManager.SetAutoStart(next);
                    UpdateTrayStartupCheck();
                };
                trayMenu.MenuItems.Add(_trayStartupItem);

                trayMenu.MenuItems.Add("-");
                trayMenu.MenuItems.Add("Thoát GameMenu", (s, e) => ExitApp());
                _trayIcon.ContextMenu = trayMenu;
                _trayIcon.DoubleClick += (s, e) => OpenAppWindow("http://127.0.0.1:" + PORT);

                if (Array.IndexOf(args, "--no-browser") < 0)
                {
                    OpenAppWindow("http://127.0.0.1:" + PORT);
                }

                Application.Run();
            }
        }

        public static void UpdateTrayStartupCheck()
        {
            try
            {
                if (_trayStartupItem != null)
                {
                    _trayStartupItem.Checked = SettingsManager.AutoStart;
                }
            }
            catch { }
        }

        private static Icon ExtractOwnIcon()
        {
            try
            {
                string exePath = Assembly.GetExecutingAssembly().Location;
                Icon ico = Icon.ExtractAssociatedIcon(exePath);
                if (ico != null) return ico;
            }
            catch { }
            return SystemIcons.Application;
        }

        private static void ExitApp()
        {
            _running = false;
            try { if (_trayIcon != null) _trayIcon.Visible = false; } catch { }
            try { if (_listener != null) _listener.Stop(); } catch { }
            Application.Exit();
            Environment.Exit(0);
        }

        public static void OpenAppWindow(string url)
        {
            string[] browsers = new string[]
            {
                @"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
                @"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
                @"C:\Program Files\Google\Chrome\Application\chrome.exe",
                @"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
            };

            foreach (string exe in browsers)
            {
                if (File.Exists(exe))
                {
                    try
                    {
                        Process.Start(new ProcessStartInfo
                        {
                            FileName = exe,
                            Arguments = "--app=" + url + " --window-size=1280,820",
                            UseShellExecute = false
                        });
                        return;
                    }
                    catch { }
                }
            }

            try
            {
                Process.Start(new ProcessStartInfo
                {
                    FileName = url,
                    UseShellExecute = true
                });
            }
            catch { }
        }

        private static void StartHttpServer()
        {
            Thread serverThread = new Thread(() =>
            {
                try
                {
                    _listener = new TcpListener(IPAddress.Loopback, PORT);
                    _listener.Start();
                    while (_running)
                    {
                        try
                        {
                            TcpClient client = _listener.AcceptTcpClient();
                            ThreadPool.QueueUserWorkItem(HandleClient, client);
                        }
                        catch
                        {
                            if (!_running) break;
                        }
                    }
                }
                catch (Exception ex)
                {
                    MessageBox.Show("Không thể khởi động cổng " + PORT + ": " + ex.Message, "GameMenu Error");
                }
            });
            serverThread.IsBackground = true;
            serverThread.Start();
        }

        private static void HandleClient(object obj)
        {
            using (TcpClient client = (TcpClient)obj)
            using (NetworkStream stream = client.GetStream())
            {
                try
                {
                    client.ReceiveTimeout = 5000;
                    client.SendTimeout = 5000;

                    List<byte> headerBytes = new List<byte>();
                    int b;
                    while ((b = stream.ReadByte()) != -1)
                    {
                        headerBytes.Add((byte)b);
                        int count = headerBytes.Count;
                        if (count >= 4 &&
                            headerBytes[count - 4] == '\r' &&
                            headerBytes[count - 3] == '\n' &&
                            headerBytes[count - 2] == '\r' &&
                            headerBytes[count - 1] == '\n')
                        {
                            break;
                        }
                        if (count > 16384) break;
                    }

                    if (headerBytes.Count == 0) return;

                    string headerStr = Encoding.UTF8.GetString(headerBytes.ToArray());
                    string[] lines = headerStr.Split(new string[] { "\r\n" }, StringSplitOptions.None);
                    if (lines.Length == 0) return;

                    string[] reqLine = lines[0].Split(' ');
                    if (reqLine.Length < 2) return;

                    string method = reqLine[0].ToUpperInvariant();
                    string rawPath = reqLine[1].Split('?')[0];

                    int contentLength = 0;
                    foreach (string line in lines)
                    {
                        if (line.StartsWith("Content-Length:", StringComparison.OrdinalIgnoreCase))
                        {
                            int.TryParse(line.Substring(15).Trim(), out contentLength);
                        }
                    }

                    string bodyStr = "";
                    if (contentLength > 0)
                    {
                        byte[] bodyBuf = new byte[contentLength];
                        int readTotal = 0;
                        while (readTotal < contentLength)
                        {
                            int r = stream.Read(bodyBuf, readTotal, contentLength - readTotal);
                            if (r <= 0) break;
                            readTotal += r;
                        }
                        bodyStr = Encoding.UTF8.GetString(bodyBuf, 0, readTotal);
                    }

                    RouteRequest(stream, method, rawPath, bodyStr);
                }
                catch { }
            }
        }

        private static void RouteRequest(NetworkStream stream, string method, string path, string body)
        {
            JavaScriptSerializer json = new JavaScriptSerializer { MaxJsonLength = int.MaxValue };

            if (method == "GET")
            {
                if (path == "/api/status")
                {
                    SendJson(stream, json.Serialize(new
                    {
                        ok = true,
                        desktopIconsVisible = Win32Desktop.AreDesktopIconsVisible(),
                        autoStart = SettingsManager.AutoStart
                    }));
                    return;
                }

                if (path == "/" || path == "/index.html")
                {
                    SendStaticResource(stream, "index.html", "text/html; charset=utf-8");
                    return;
                }
                if (path == "/style.css")
                {
                    SendStaticResource(stream, "style.css", "text/css; charset=utf-8");
                    return;
                }
                if (path == "/app.js")
                {
                    SendStaticResource(stream, "app.js", "application/javascript; charset=utf-8");
                    return;
                }

                SendResponse(stream, "404 Not Found", "text/plain", Encoding.UTF8.GetBytes("Not found"));
                return;
            }

            if (method == "POST")
            {
                Dictionary<string, object> payload = new Dictionary<string, object>();
                try
                {
                    if (!string.IsNullOrEmpty(body))
                    {
                        payload = json.Deserialize<Dictionary<string, object>>(body) ?? new Dictionary<string, object>();
                    }
                }
                catch { }

                if (path == "/api/launch")
                {
                    string target = payload.ContainsKey("path") && payload["path"] != null ? payload["path"].ToString().Trim() : "";
                    if (string.IsNullOrEmpty(target))
                    {
                        SendJson(stream, json.Serialize(new { ok = false, error = "Chưa cấu hình đường dẫn" }));
                        return;
                    }
                    try
                    {
                        Process.Start(new ProcessStartInfo
                        {
                            FileName = target,
                            UseShellExecute = true
                        });
                        SendJson(stream, json.Serialize(new { ok = true }));
                    }
                    catch (Exception ex)
                    {
                        SendJson(stream, json.Serialize(new { ok = false, error = ex.Message }));
                    }
                    return;
                }

                if (path == "/api/open-location")
                {
                    string target = payload.ContainsKey("path") && payload["path"] != null ? payload["path"].ToString().Trim() : "";
                    if (!string.IsNullOrEmpty(target) && (File.Exists(target) || Directory.Exists(target)))
                    {
                        Process.Start("explorer.exe", "/select,\"" + target + "\"");
                        SendJson(stream, json.Serialize(new { ok = true }));
                    }
                    else
                    {
                        SendJson(stream, json.Serialize(new { ok = false, error = "Không tìm thấy đường dẫn trên ổ đĩa" }));
                    }
                    return;
                }

                if (path == "/api/toggle-desktop-icons")
                {
                    bool visible = Win32Desktop.ToggleDesktopIcons();
                    SettingsManager.SaveDesktopIconsState(visible);
                    SendJson(stream, json.Serialize(new { ok = true, visible = visible }));
                    return;
                }

                if (path == "/api/set-startup")
                {
                    bool enabled = true;
                    if (payload.ContainsKey("enabled") && payload["enabled"] != null)
                    {
                        bool.TryParse(payload["enabled"].ToString(), out enabled);
                    }
                    SettingsManager.SetAutoStart(enabled);
                    UpdateTrayStartupCheck();
                    SendJson(stream, json.Serialize(new { ok = true, autoStart = SettingsManager.AutoStart }));
                    return;
                }

                if (path == "/api/scan-desktop")
                {
                    try
                    {
                        var items = DesktopScanner.ScanDesktopShortcuts();
                        SendJson(stream, json.Serialize(new { ok = true, items = items }));
                    }
                    catch (Exception ex)
                    {
                        SendJson(stream, json.Serialize(new { ok = false, error = ex.Message }));
                    }
                    return;
                }

                if (path == "/api/pick-file")
                {
                    object resultObj = new { ok = false };
                    Thread staThread = new Thread(() =>
                    {
                        try
                        {
                            using (OpenFileDialog dlg = new OpenFileDialog())
                            {
                                dlg.Title = "Chọn Game hoặc Ứng dụng (.exe, .lnk, .url)";
                                dlg.Filter = "Applications & Shortcuts (*.exe;*.lnk;*.url)|*.exe;*.lnk;*.url|All Files (*.*)|*.*";
                                if (dlg.ShowDialog() == DialogResult.OK)
                                {
                                    string file = dlg.FileName;
                                    string name = Path.GetFileNameWithoutExtension(file);
                                    string b64 = DesktopScanner.ResolveAndExtractHdIcon(file);
                                    resultObj = new { ok = true, path = file, name = name, icon = b64 };
                                }
                            }
                        }
                        catch { }
                    });
                    staThread.SetApartmentState(ApartmentState.STA);
                    staThread.Start();
                    staThread.Join();

                    SendJson(stream, json.Serialize(resultObj));
                    return;
                }
            }

            SendResponse(stream, "404 Not Found", "text/plain", Encoding.UTF8.GetBytes("Not found"));
        }

        private static void SendStaticResource(NetworkStream stream, string resourceName, string contentType)
        {
            byte[] bytes = null;
            using (Stream resStream = Assembly.GetExecutingAssembly().GetManifestResourceStream(resourceName))
            {
                if (resStream != null)
                {
                    using (MemoryStream ms = new MemoryStream())
                    {
                        resStream.CopyTo(ms);
                        bytes = ms.ToArray();
                    }
                }
            }

            if (bytes == null)
            {
                string baseDir = AppDomain.CurrentDomain.BaseDirectory;
                string localFile = Path.Combine(baseDir, resourceName);
                if (File.Exists(localFile))
                {
                    bytes = File.ReadAllBytes(localFile);
                }
            }

            if (bytes != null)
            {
                SendResponse(stream, "200 OK", contentType, bytes);
            }
            else
            {
                SendResponse(stream, "404 Not Found", "text/plain", Encoding.UTF8.GetBytes("Missing resource: " + resourceName));
            }
        }

        private static void SendJson(NetworkStream stream, string jsonStr)
        {
            byte[] data = Encoding.UTF8.GetBytes(jsonStr);
            SendResponse(stream, "200 OK", "application/json; charset=utf-8", data);
        }

        private static void SendResponse(NetworkStream stream, string status, string contentType, byte[] body)
        {
            string headers =
                "HTTP/1.1 " + status + "\r\n" +
                "Content-Type: " + contentType + "\r\n" +
                "Content-Length: " + body.Length + "\r\n" +
                "Cache-Control: no-cache\r\n" +
                "Connection: close\r\n\r\n";
            byte[] headerBytes = Encoding.UTF8.GetBytes(headers);
            stream.Write(headerBytes, 0, headerBytes.Length);
            stream.Write(body, 0, body.Length);
            stream.Flush();
        }
    }

    // ==================== PERSISTENT SETTINGS & WINDOWS STARTUP ====================
    static class SettingsManager
    {
        private const string RUN_REG_KEY = @"Software\Microsoft\Windows\CurrentVersion\Run";
        private const string APP_REG_NAME = "GameMenuLauncher";

        public static bool AutoStart = true;
        public static bool HasSavedIconState = false;
        public static bool SavedDesktopIconsVisible = true;

        private static string GetConfigFilePath()
        {
            string dir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "GameMenuLauncher");
            if (!Directory.Exists(dir)) Directory.CreateDirectory(dir);
            return Path.Combine(dir, "settings.json");
        }

        public static void Init()
        {
            Load();
            ApplyStartupRegistry(AutoStart);

            if (HasSavedIconState)
            {
                Win32Desktop.SetDesktopIconsVisible(SavedDesktopIconsVisible);
                // Re-verify after 2.5 seconds in case Windows Explorer just started up on boot
                ThreadPool.QueueUserWorkItem(_ =>
                {
                    Thread.Sleep(2500);
                    if (HasSavedIconState)
                    {
                        Win32Desktop.SetDesktopIconsVisible(SavedDesktopIconsVisible);
                    }
                });
            }
        }

        public static void Load()
        {
            try
            {
                string file = GetConfigFilePath();
                if (!File.Exists(file)) return;

                string raw = File.ReadAllText(file, Encoding.UTF8);
                JavaScriptSerializer json = new JavaScriptSerializer();
                var dict = json.Deserialize<Dictionary<string, object>>(raw);
                if (dict == null) return;

                if (dict.ContainsKey("autoStart") && dict["autoStart"] != null)
                {
                    bool.TryParse(dict["autoStart"].ToString(), out AutoStart);
                }
                if (dict.ContainsKey("hasSavedIconState") && dict["hasSavedIconState"] != null)
                {
                    bool.TryParse(dict["hasSavedIconState"].ToString(), out HasSavedIconState);
                }
                if (dict.ContainsKey("desktopIconsVisible") && dict["desktopIconsVisible"] != null)
                {
                    bool.TryParse(dict["desktopIconsVisible"].ToString(), out SavedDesktopIconsVisible);
                }
            }
            catch { }
        }

        public static void Save()
        {
            try
            {
                JavaScriptSerializer json = new JavaScriptSerializer();
                string raw = json.Serialize(new
                {
                    autoStart = AutoStart,
                    hasSavedIconState = HasSavedIconState,
                    desktopIconsVisible = SavedDesktopIconsVisible
                });
                File.WriteAllText(GetConfigFilePath(), raw, Encoding.UTF8);
            }
            catch { }
        }

        public static void SetAutoStart(bool enabled)
        {
            AutoStart = enabled;
            ApplyStartupRegistry(enabled);
            Save();
        }

        public static void SaveDesktopIconsState(bool visible)
        {
            HasSavedIconState = true;
            SavedDesktopIconsVisible = visible;
            Save();
        }

        public static void ApplyStartupRegistry(bool enabled)
        {
            try
            {
                using (RegistryKey key = Registry.CurrentUser.OpenSubKey(RUN_REG_KEY, true))
                {
                    if (key == null) return;
                    if (enabled)
                    {
                        string exePath = Assembly.GetExecutingAssembly().Location;
                        key.SetValue(APP_REG_NAME, "\"" + exePath + "\"");
                    }
                    else
                    {
                        key.DeleteValue(APP_REG_NAME, false);
                    }
                }
            }
            catch { }
        }
    }

    static class Win32Desktop
    {
        private delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);

        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        private static extern IntPtr FindWindowW(string lpClassName, string lpWindowName);

        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        private static extern IntPtr FindWindowExW(IntPtr hwndParent, IntPtr hwndChildAfter, string lpszClass, string lpszWindow);

        [DllImport("user32.dll")]
        private static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);

        [DllImport("user32.dll")]
        private static extern bool IsWindowVisible(IntPtr hWnd);

        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        private static extern IntPtr SendMessageW(IntPtr hWnd, uint Msg, IntPtr wParam, IntPtr lParam);

        public static IntPtr FindShellDllDefView()
        {
            IntPtr progman = FindWindowW("Progman", null);
            IntPtr defView = FindWindowExW(progman, IntPtr.Zero, "SHELLDLL_DefView", null);
            if (defView != IntPtr.Zero) return defView;

            IntPtr found = IntPtr.Zero;
            EnumWindows((hWnd, lParam) =>
            {
                IntPtr dv = FindWindowExW(hWnd, IntPtr.Zero, "SHELLDLL_DefView", null);
                if (dv != IntPtr.Zero)
                {
                    found = dv;
                    return false;
                }
                return true;
            }, IntPtr.Zero);

            return found;
        }

        public static bool AreDesktopIconsVisible()
        {
            IntPtr dv = FindShellDllDefView();
            if (dv == IntPtr.Zero) return true;
            IntPtr listView = FindWindowExW(dv, IntPtr.Zero, "SysListView32", null);
            if (listView == IntPtr.Zero) return true;
            return IsWindowVisible(listView);
        }

        public static bool ToggleDesktopIcons()
        {
            IntPtr dv = FindShellDllDefView();
            if (dv == IntPtr.Zero) return true;
            SendMessageW(dv, 0x0111, new IntPtr(0x7402), IntPtr.Zero);
            bool nowVisible = AreDesktopIconsVisible();
            UpdateExplorerHideIconsRegistry(!nowVisible);
            return nowVisible;
        }

        public static void SetDesktopIconsVisible(bool shouldBeVisible)
        {
            IntPtr dv = FindShellDllDefView();
            if (dv == IntPtr.Zero) return;
            bool currentlyVisible = AreDesktopIconsVisible();
            if (currentlyVisible != shouldBeVisible)
            {
                SendMessageW(dv, 0x0111, new IntPtr(0x7402), IntPtr.Zero);
            }
            UpdateExplorerHideIconsRegistry(!shouldBeVisible);
        }

        private static void UpdateExplorerHideIconsRegistry(bool hide)
        {
            try
            {
                using (RegistryKey key = Registry.CurrentUser.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Explorer\Advanced", true))
                {
                    if (key != null)
                    {
                        key.SetValue("HideIcons", hide ? 1 : 0, RegistryValueKind.DWord);
                    }
                }
            }
            catch { }
        }
    }

    static class DesktopScanner
    {
        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        private static extern uint PrivateExtractIconsW(
            string lpszFile,
            int nIconIndex,
            int cxIcon,
            int cyIcon,
            IntPtr[] phicon,
            uint[] piconid,
            uint nIcons,
            uint flags
        );

        [DllImport("user32.dll")]
        private static extern bool DestroyIcon(IntPtr hIcon);

        public static List<Dictionary<string, string>> ScanDesktopShortcuts()
        {
            List<Dictionary<string, string>> results = new List<Dictionary<string, string>>();
            string[] dirs = new string[]
            {
                Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory),
                Environment.GetFolderPath(Environment.SpecialFolder.CommonDesktopDirectory)
            };

            object wshShell = null;
            Type wshType = null;
            try
            {
                wshType = Type.GetTypeFromProgID("WScript.Shell");
                if (wshType != null) wshShell = Activator.CreateInstance(wshType);
            }
            catch { }

            HashSet<string> seenNames = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

            foreach (string dir in dirs)
            {
                if (string.IsNullOrEmpty(dir) || !Directory.Exists(dir)) continue;

                foreach (string file in Directory.GetFiles(dir))
                {
                    string ext = Path.GetExtension(file).ToLowerInvariant();
                    if (ext != ".lnk" && ext != ".url" && ext != ".exe") continue;

                    string name = Path.GetFileNameWithoutExtension(file);
                    if (name.Equals("GameMenu", StringComparison.OrdinalIgnoreCase)) continue;
                    if (seenNames.Contains(name)) continue;
                    seenNames.Add(name);

                    string b64 = ResolveAndExtractHdIcon(file, wshShell, wshType);
                    string cat = ClassifyCategory(name);

                    var item = new Dictionary<string, string>();
                    item["name"] = name;
                    item["path"] = file;
                    item["category"] = cat;
                    item["icon"] = b64;
                    results.Add(item);
                }
            }

            return results;
        }

        public static string ResolveAndExtractHdIcon(string file, object wshShell = null, Type wshType = null)
        {
            string ext = Path.GetExtension(file).ToLowerInvariant();
            string iconFile = "";
            int iconIndex = 0;

            if (ext == ".url")
            {
                try
                {
                    foreach (string line in File.ReadAllLines(file))
                    {
                        if (line.StartsWith("IconFile=", StringComparison.OrdinalIgnoreCase))
                        {
                            iconFile = Environment.ExpandEnvironmentVariables(line.Substring(9).Trim().Trim('"'));
                        }
                        else if (line.StartsWith("IconIndex=", StringComparison.OrdinalIgnoreCase))
                        {
                            int.TryParse(line.Substring(10).Trim(), out iconIndex);
                        }
                    }
                }
                catch { }
            }
            else if (ext == ".lnk")
            {
                if (wshShell == null)
                {
                    try
                    {
                        wshType = Type.GetTypeFromProgID("WScript.Shell");
                        if (wshType != null) wshShell = Activator.CreateInstance(wshType);
                    }
                    catch { }
                }

                string targetPath = "";
                string iconLoc = "";

                if (wshShell != null && wshType != null)
                {
                    try
                    {
                        object sc = wshType.InvokeMember("CreateShortcut", BindingFlags.InvokeMethod, null, wshShell, new object[] { file });
                        if (sc != null)
                        {
                            object tObj = sc.GetType().InvokeMember("TargetPath", BindingFlags.GetProperty, null, sc, null);
                            if (tObj != null) targetPath = Environment.ExpandEnvironmentVariables(tObj.ToString().Trim());

                            object iObj = sc.GetType().InvokeMember("IconLocation", BindingFlags.GetProperty, null, sc, null);
                            if (iObj != null) iconLoc = Environment.ExpandEnvironmentVariables(iObj.ToString().Trim());
                        }
                    }
                    catch { }
                }

                if (!string.IsNullOrEmpty(iconLoc) && !iconLoc.StartsWith(","))
                {
                    string parsedPath = iconLoc;
                    int commaIdx = iconLoc.LastIndexOf(',');
                    if (commaIdx > 0)
                    {
                        parsedPath = iconLoc.Substring(0, commaIdx).Trim().Trim('"');
                        int.TryParse(iconLoc.Substring(commaIdx + 1).Trim(), out iconIndex);
                    }
                    parsedPath = parsedPath.Replace('/', '\\');
                    if (File.Exists(parsedPath))
                    {
                        iconFile = parsedPath;
                    }
                }

                if (string.IsNullOrEmpty(iconFile) && !string.IsNullOrEmpty(targetPath) && File.Exists(targetPath))
                {
                    iconFile = targetPath;
                    iconIndex = 0;
                }

                if (string.IsNullOrEmpty(iconFile))
                {
                    iconFile = FindIconPathInLnkBytes(file);
                    iconIndex = 0;
                }
            }
            else if (ext == ".exe" || ext == ".ico")
            {
                iconFile = file;
            }

            if (!string.IsNullOrEmpty(iconFile) && File.Exists(iconFile))
            {
                string hd = ExtractHdIconBase64(iconFile, iconIndex);
                if (!string.IsNullOrEmpty(hd)) return hd;
            }

            return ExtractHdIconBase64(file, 0);
        }

        private static string FindIconPathInLnkBytes(string lnkFile)
        {
            try
            {
                byte[] bytes = File.ReadAllBytes(lnkFile);
                string[] decodedViews = new string[]
                {
                    Encoding.ASCII.GetString(bytes),
                    Encoding.Unicode.GetString(bytes, 0, bytes.Length - (bytes.Length % 2)),
                    bytes.Length > 2 ? Encoding.Unicode.GetString(bytes, 1, bytes.Length - 1 - ((bytes.Length - 1) % 2)) : ""
                };

                string bestExe = "";
                Regex rx = new Regex(@"([a-zA-Z]:|%SystemDrive%)[\\/][^\x00-\x1F""<>|?*]+?\.(ico|exe)", RegexOptions.IgnoreCase);

                foreach (string view in decodedViews)
                {
                    foreach (Match m in rx.Matches(view))
                    {
                        string candidate = Environment.ExpandEnvironmentVariables(m.Value).Replace('/', '\\');
                        if (File.Exists(candidate))
                        {
                            if (candidate.EndsWith(".ico", StringComparison.OrdinalIgnoreCase))
                            {
                                return candidate;
                            }
                            if (string.IsNullOrEmpty(bestExe))
                            {
                                bestExe = candidate;
                            }
                        }
                    }
                }
                return bestExe;
            }
            catch
            {
                return "";
            }
        }

        public static string ExtractHdIconBase64(string path, int iconIndex)
        {
            if (string.IsNullOrEmpty(path) || !File.Exists(path)) return "";

            try
            {
                IntPtr[] hIcons = new IntPtr[1];
                uint[] ids = new uint[1];
                uint count = PrivateExtractIconsW(path, iconIndex, 128, 128, hIcons, ids, 1, 0);
                if (count > 0 && hIcons[0] != IntPtr.Zero)
                {
                    try
                    {
                        using (Icon ico = (Icon)Icon.FromHandle(hIcons[0]).Clone())
                        using (Bitmap bmp = ico.ToBitmap())
                        using (MemoryStream ms = new MemoryStream())
                        {
                            bmp.Save(ms, ImageFormat.Png);
                            return "data:image/png;base64," + Convert.ToBase64String(ms.ToArray());
                        }
                    }
                    finally
                    {
                        DestroyIcon(hIcons[0]);
                    }
                }
            }
            catch { }

            if (path.EndsWith(".ico", StringComparison.OrdinalIgnoreCase))
            {
                try
                {
                    using (FileStream fs = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite))
                    using (Icon ico = new Icon(fs, new Size(128, 128)))
                    using (Bitmap bmp = ico.ToBitmap())
                    using (MemoryStream ms = new MemoryStream())
                    {
                        bmp.Save(ms, ImageFormat.Png);
                        return "data:image/png;base64," + Convert.ToBase64String(ms.ToArray());
                    }
                }
                catch { }
            }

            try
            {
                using (Icon ico = Icon.ExtractAssociatedIcon(path))
                {
                    if (ico == null) return "";
                    using (Bitmap bmp = ico.ToBitmap())
                    using (MemoryStream ms = new MemoryStream())
                    {
                        bmp.Save(ms, ImageFormat.Png);
                        return "data:image/png;base64," + Convert.ToBase64String(ms.ToArray());
                    }
                }
            }
            catch
            {
                return "";
            }
        }

        private static string ClassifyCategory(string name)
        {
            string low = (name ?? "").ToLowerInvariant();
            if (Regex.IsMatch(low, "chrome|edge|firefox|brave|opera|coccoc|browser")) return "Web";
            if (Regex.IsMatch(low, "zalo|discord|telegram|skype|messenger|teams|viber|lark")) return "Chat";
            if (Regex.IsMatch(low, "word|excel|powerpoint|code|visual studio|rider|intellij|studio64|unikey|evkey|office|notepad|git|docker|postman|cpu-z|niubi|ultraviewer|safe exam|parakeet|trae|cursor|antigravity|unity hub|obs")) return "Office";
            return "Games";
        }
    }
}
