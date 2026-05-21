Add-Type -AssemblyName System.Drawing

function New-Canvas {
  param(
    [string] $Path,
    [string] $Start,
    [string] $End
  )
  $bitmap = New-Object Drawing.Bitmap 320, 240
  $graphics = [Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $rect = New-Object Drawing.Rectangle 0, 0, 320, 240
  $brush = New-Object Drawing.Drawing2D.LinearGradientBrush $rect, ([Drawing.ColorTranslator]::FromHtml($Start)), ([Drawing.ColorTranslator]::FromHtml($End)), 35
  $graphics.FillRectangle($brush, $rect)
  return @($bitmap, $graphics)
}

function Save-Canvas {
  param($Bitmap, $Graphics, [string] $Path)
  $Graphics.Dispose()
  $Bitmap.Save((Join-Path (Get-Location) $Path), [Drawing.Imaging.ImageFormat]::Png)
  $Bitmap.Dispose()
}

$canvas = New-Canvas "assets\phone.png" "#e1251b" "#ff8b3d"
$g = $canvas[1]
$g.FillEllipse((New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(45, 0, 0, 0))), 83, 187, 154, 18)
$g.FillRectangle((New-Object Drawing.SolidBrush ([Drawing.ColorTranslator]::FromHtml("#20242b"))), 108, 36, 104, 154)
$g.FillRectangle((New-Object Drawing.SolidBrush ([Drawing.ColorTranslator]::FromHtml("#f9fbff"))), 123, 53, 74, 116)
$g.FillEllipse((New-Object Drawing.SolidBrush ([Drawing.ColorTranslator]::FromHtml("#e1251b"))), 149, 174, 16, 16)
$g.FillRectangle((New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(245, 255, 255, 255))), 34, 28, 110, 28)
Save-Canvas $canvas[0] $canvas[1] "assets\phone.png"

$canvas = New-Canvas "assets\package.png" "#ffcf52" "#e1251b"
$g = $canvas[1]
$g.FillEllipse((New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(45, 0, 0, 0))), 70, 188, 180, 18)
$g.FillPolygon((New-Object Drawing.SolidBrush ([Drawing.ColorTranslator]::FromHtml("#fff1d6"))), [Drawing.Point[]]@((New-Object Drawing.Point 94, 82), (New-Object Drawing.Point 178, 46), (New-Object Drawing.Point 240, 84), (New-Object Drawing.Point 154, 122)))
$g.FillPolygon((New-Object Drawing.SolidBrush ([Drawing.ColorTranslator]::FromHtml("#f3b43f"))), [Drawing.Point[]]@((New-Object Drawing.Point 94, 82), (New-Object Drawing.Point 154, 122), (New-Object Drawing.Point 154, 190), (New-Object Drawing.Point 94, 150)))
$g.FillPolygon((New-Object Drawing.SolidBrush ([Drawing.ColorTranslator]::FromHtml("#d9443f"))), [Drawing.Point[]]@((New-Object Drawing.Point 154, 122), (New-Object Drawing.Point 240, 84), (New-Object Drawing.Point 240, 150), (New-Object Drawing.Point 154, 190)))
$g.FillRectangle((New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(245, 255, 255, 255))), 36, 28, 110, 28)
Save-Canvas $canvas[0] $canvas[1] "assets\package.png"

$canvas = New-Canvas "assets\headset.png" "#303640" "#e1251b"
$g = $canvas[1]
$g.FillEllipse((New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(50, 0, 0, 0))), 76, 188, 168, 18)
$g.FillEllipse((New-Object Drawing.SolidBrush ([Drawing.ColorTranslator]::FromHtml("#ffffff"))), 88, 42, 144, 144)
$g.FillEllipse((New-Object Drawing.SolidBrush ([Drawing.ColorTranslator]::FromHtml("#e1251b"))), 120, 72, 80, 80)
$g.FillRectangle((New-Object Drawing.SolidBrush ([Drawing.ColorTranslator]::FromHtml("#303640"))), 115, 154, 90, 18)
$g.FillRectangle((New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(245, 255, 255, 255))), 34, 28, 110, 28)
Save-Canvas $canvas[0] $canvas[1] "assets\headset.png"
