import ctypes
from ctypes import wintypes
import json
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import subprocess
import sys
import threading

PORT = 17580
BASE_DIR = Path(__file__).resolve().parent

user32 = ctypes.windll.user32

# ==================== WIN32 DESKTOP ICONS TOGGLE ====================
def find_shelldll_defview():
    progman = user32.FindWindowW("Progman", None)
    defview = user32.FindWindowExW(progman, None, "SHELLDLL_DefView", None)
    if defview:
        return defview

    found = []
    WNDENUMPROC = ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HWND, wintypes.LPARAM)

    def enum_cb(hwnd, lparam):
        dv = user32.FindWindowExW(hwnd, None, "SHELLDLL_DefView", None)
        if dv:
            found.append(dv)
            return False
        return True

    user32.EnumWindows(WNDENUMPROC(enum_cb), 0)
    return found[0] if found else None


def are_desktop_icons_visible():
    dv = find_shelldll_defview()
    if not dv:
        return True
    listview = user32.FindWindowExW(dv, None, "SysListView32", None)
    if not listview:
        return True
    return bool(user32.IsWindowVisible(listview))


def toggle_desktop_icons():
    dv = find_shelldll_defview()
    if not dv:
        return True
    # 0x0111 = WM_COMMAND, 0x7402 = Toggle Desktop Icons command ID
    user32.SendMessageW(dv, 0x0111, 0x7402, 0)
    return are_desktop_icons_visible()


# ==================== DESKTOP SHORTCUT SCANNER + ICON EXTRACTOR ====================
PS_SCAN_SCRIPT = r"""
$ErrorActionPreference = 'SilentlyContinue'
Add-Type -AssemblyName System.Drawing
$shell = New-Object -ComObject WScript.Shell

$paths = @(
  [Environment]::GetFolderPath('Desktop'),
  [Environment]::GetFolderPath('CommonDesktopDirectory')
)

$results = @()
foreach ($dir in $paths) {
  if (-not (Test-Path $dir)) { continue }
  Get-ChildItem -Path $dir -File | Where-Object { $_.Extension -in '.lnk', '.url', '.exe' } | ForEach-Object {
    $file = $_.FullName
    $name = $_.BaseName
    $iconSource = $file

    if ($_.Extension -eq '.lnk') {
      $sc = $shell.CreateShortcut($file)
      if ($sc.TargetPath -and (Test-Path $sc.TargetPath)) {
        $iconSource = $sc.TargetPath
      }
    }

    $b64 = ""
    try {
      $ico = [System.Drawing.Icon]::ExtractAssociatedIcon($iconSource)
      if (-not $ico) { $ico = [System.Drawing.Icon]::ExtractAssociatedIcon($file) }
      if ($ico) {
        $bmp = $ico.ToBitmap()
        $ms = New-Object System.IO.MemoryStream
        $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
        $b64 = "data:image/png;base64," + [Convert]::ToBase64String($ms.ToArray())
        $ms.Dispose()
        $bmp.Dispose()
        $ico.Dispose()
      }
    } catch {}

    $cat = 'Games'
    $low = $name.ToLower()
    if ($low -match 'chrome|edge|firefox|brave|opera|coccoc|browser') { $cat = 'Web' }
    elseif ($low -match 'zalo|discord|telegram|skype|messenger|teams|viber') { $cat = 'Chat' }
    elseif ($low -match 'word|excel|powerpoint|code|visual studio|unikey|evkey|office|notepad|git|docker|postman') { $cat = 'Office' }

    $results += [PSCustomObject]@{
      name = $name
      path = $file
      category = $cat
      icon = $b64
    }
  }
}

$results | ConvertTo-Json -Depth 3 -Compress
"""

PS_PICK_FILE_SCRIPT = r"""
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
$dlg = New-Object System.Windows.Forms.OpenFileDialog
$dlg.Title = "Chon Game hoac Ung dung (.exe, .lnk, .url)"
$dlg.Filter = "Applications & Shortcuts (*.exe;*.lnk;*.url)|*.exe;*.lnk;*.url|All Files (*.*)|*.*"
if ($dlg.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) {
  $file = $dlg.FileName
  $name = [System.IO.Path]::GetFileNameWithoutExtension($file)
  $b64 = ""
  try {
    $ico = [System.Drawing.Icon]::ExtractAssociatedIcon($file)
    if ($ico) {
      $bmp = $ico.ToBitmap()
      $ms = New-Object System.IO.MemoryStream
      $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
      $b64 = "data:image/png;base64," + [Convert]::ToBase64String($ms.ToArray())
      $ms.Dispose()
      $bmp.Dispose()
      $ico.Dispose()
    }
  } catch {}
  [PSCustomObject]@{ ok = $true; path = $file; name = $name; icon = $b64 } | ConvertTo-Json -Compress
} else {
  [PSCustomObject]@{ ok = $false } | ConvertTo-Json -Compress
}
"""


def run_powershell_json(script_text):
    proc = subprocess.run(
        ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", script_text],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace"
    )
    out = (proc.stdout or "").strip()
    if not out:
        return []
    data = json.loads(out)
    return data


# ==================== HTTP REQUEST HANDLER ====================
class GameMenuHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def log_message(self, format, *args):
        pass

    def _send_json(self, obj, code=200):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/api/status":
            self._send_json({
                "ok": True,
                "desktopIconsVisible": are_desktop_icons_visible()
            })
            return
        super().do_GET()

    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length).decode("utf-8") if length > 0 else "{}"
        try:
            payload = json.loads(raw) if raw else {}
        except Exception:
            payload = {}

        if self.path == "/api/launch":
            target = (payload.get("path") or "").strip()
            if not target:
                self._send_json({"ok": False, "error": "Chưa cấu hình đường dẫn"}, 400)
                return
            try:
                os.startfile(target)
                self._send_json({"ok": True})
            except Exception as e:
                self._send_json({"ok": False, "error": str(e)})
            return

        if self.path == "/api/open-location":
            target = (payload.get("path") or "").strip()
            if target and os.path.exists(target):
                subprocess.Popen(["explorer.exe", f"/select,{target}"])
                self._send_json({"ok": True})
            else:
                self._send_json({"ok": False, "error": "Không tìm thấy đường dẫn trên ổ đĩa"})
            return

        if self.path == "/api/toggle-desktop-icons":
            visible = toggle_desktop_icons()
            self._send_json({"ok": True, "visible": visible})
            return

        if self.path == "/api/scan-desktop":
            try:
                items = run_powershell_json(PS_SCAN_SCRIPT)
                if isinstance(items, dict):
                    items = [items]
                self._send_json({"ok": True, "items": items})
            except Exception as e:
                self._send_json({"ok": False, "error": str(e)})
            return

        if self.path == "/api/pick-file":
            try:
                res = run_powershell_json(PS_PICK_FILE_SCRIPT)
                self._send_json(res if isinstance(res, dict) else {"ok": False})
            except Exception as e:
                self._send_json({"ok": False, "error": str(e)})
            return

        self._send_json({"ok": False, "error": "Not found"}, 404)


def open_app_window(url):
    # Try opening in standalone App window mode (Edge or Chrome) without address bar
    candidates = [
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    ]
    for exe in candidates:
        if os.path.exists(exe):
            subprocess.Popen([exe, f"--app={url}", "--window-size=1280,820"])
            return
    os.startfile(url)


def main():
    url = f"http://127.0.0.1:{PORT}"
    server = ThreadingHTTPServer(("127.0.0.1", PORT), GameMenuHandler)
    print(f"[GameMenu] Running at {url}")
    if "--no-browser" not in sys.argv:
        threading.Timer(0.4, open_app_window, args=(url,)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.server_close()


if __name__ == "__main__":
    main()
