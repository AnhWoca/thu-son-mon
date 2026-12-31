# Máy chủ nhỏ để chạy game và trang quản lý ngay trên máy tính Windows. Chỉ dùng thứ có sẵn trong Windows, không cần cài thêm.
# chay-game.bat và chay-web.bat gọi tệp này. Chỉ máy này mở được, máy khác trong mạng không vào được.
param([ValidateSet('game', 'web')][string]$Mo = 'game', [switch]$KhongMo)
$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch { }
$Goc = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$Sep = [IO.Path]::DirectorySeparatorChar
$Cong = 8765 # hai trang phải chung một cổng thì số lưu ở trang quản lý mới sang được game
$Dau = 'thu-son-mon'
$Nha = "http://localhost:$Cong/"
$Trang = @{ game = $Nha + 'game/'; web = $Nha + 'game/#quan-ly' }[$Mo]
$Loai = @{ '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.mjs' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'; '.webmanifest' = 'application/manifest+json'; '.webp' = 'image/webp'; '.png' = 'image/png'; '.jpg' = 'image/jpeg'; '.svg' = 'image/svg+xml'
  '.mp3' = 'audio/mpeg'; '.ogg' = 'audio/ogg'; '.m4a' = 'audio/mp4'; '.wav' = 'audio/wav'; '.woff2' = 'font/woff2' }

function Mo-Trang { if (-not $KhongMo) { Start-Process $Trang } }
function Dang-Chay {
  try { $q = [Net.WebRequest]::Create($Nha + '_dau'); $q.Timeout = 1500; $q.Proxy = $null; $r = $q.GetResponse(); $d = (New-Object IO.StreamReader($r.GetResponseStream())).ReadToEnd(); $r.Close(); return $d -eq $Dau } catch { return $false }
}

if (Dang-Chay) { Mo-Trang; exit 0 } # cửa sổ kia đang chạy rồi thì chỉ mở thêm trang

$May = New-Object Net.HttpListener
$May.Prefixes.Add($Nha)
try { $May.Start() } catch {
  Write-Host "Không mở được cổng $Cong, có thể một chương trình khác đang dùng. Chụp màn hình này gửi Claude."
  Write-Host $_.Exception.Message
  exit 1
}
Write-Host ''
Write-Host '  Thủ Sơn Môn đang chạy trên máy này.'
Write-Host ''
Write-Host "  Game:           ${Nha}game/"
Write-Host "  Trang quản lý:  ${Nha}game/#quan-ly"
Write-Host ''
Write-Host '  Để yên cửa sổ này trong lúc dùng. Đóng cửa sổ là tắt.'
Mo-Trang

while ($May.IsListening) {
  $c = $May.GetContext(); $p = $c.Response
  try {
    $duong = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath)
    $p.Headers.Add('Cache-Control', 'no-cache')
    if ($duong -eq '/_dau') { $b = [Text.Encoding]::ASCII.GetBytes($Dau); $p.ContentType = 'text/plain' }
    elseif ($duong -eq '/') { $b = $null; $p.Redirect($Nha + 'game/') }
    else {
      if ($duong.EndsWith('/')) { $duong += 'index.html' }
      $tep = [IO.Path]::GetFullPath((Join-Path $Goc $duong.TrimStart('/')))
      # Chỉ đưa ra hai thư mục game và quan-ly. sw.js thì giấu đi, để sửa tệp xong mở lại là thấy ngay, không bị bản cũ nhớ trong trình duyệt.
      $duoc = $tep.StartsWith($Goc.TrimEnd($Sep) + $Sep + 'game' + $Sep) -or $tep.StartsWith($Goc.TrimEnd($Sep) + $Sep + 'quan-ly' + $Sep)
      if ($duoc -and $duong -ne '/game/sw.js' -and [IO.File]::Exists($tep)) {
        $b = [IO.File]::ReadAllBytes($tep); $l = $Loai[[IO.Path]::GetExtension($tep).ToLowerInvariant()]
        $p.ContentType = $(if ($l) { $l } else { 'application/octet-stream' })
      } else { $b = $null; $p.StatusCode = 404 }
    }
    if ($b) { $p.ContentLength64 = $b.Length; if ($c.Request.HttpMethod -ne 'HEAD') { $p.OutputStream.Write($b, 0, $b.Length) } }
  } catch { } # trình duyệt bỏ giữa chừng thì thôi, phục vụ tiếp yêu cầu sau
  try { $p.Close() } catch { }
}
