# Build Resources

This directory contains resources needed for building the application packages.

## Application Icons

Place the following icon files in this directory:

### macOS
- `icon.icns` - macOS application icon (1024x1024 PNG converted to ICNS format)
  - Use `iconutil` or online converter to create from PNG
  - Should include multiple resolutions: 16x16, 32x32, 128x128, 256x256, 512x512, 1024x1024

### Windows
- `icon.ico` - Windows application icon (256x256 PNG converted to ICO format)
  - Should include multiple resolutions: 16x16, 32x32, 48x48, 64x64, 128x128, 256x256

### Linux
- `icon.png` - Linux application icon (512x512 PNG)

## macOS Entitlements

The `entitlements.mac.plist` file is required for macOS code signing and notarization.

## Creating Icons

You can create icons from a single high-resolution PNG (1024x1024) using:

### macOS ICNS
```bash
# Create iconset directory
mkdir icon.iconset

# Generate different sizes
sips -z 16 16     icon-1024.png --out icon.iconset/icon_16x16.png
sips -z 32 32     icon-1024.png --out icon.iconset/icon_16x16@2x.png
sips -z 32 32     icon-1024.png --out icon.iconset/icon_32x32.png
sips -z 64 64     icon-1024.png --out icon.iconset/icon_32x32@2x.png
sips -z 128 128   icon-1024.png --out icon.iconset/icon_128x128.png
sips -z 256 256   icon-1024.png --out icon.iconset/icon_128x128@2x.png
sips -z 256 256   icon-1024.png --out icon.iconset/icon_256x256.png
sips -z 512 512   icon-1024.png --out icon.iconset/icon_256x256@2x.png
sips -z 512 512   icon-1024.png --out icon.iconset/icon_512x512.png
sips -z 1024 1024 icon-1024.png --out icon.iconset/icon_512x512@2x.png

# Convert to ICNS
iconutil -c icns icon.iconset
```

### Windows ICO
Use an online converter or ImageMagick:
```bash
convert icon-1024.png -define icon:auto-resize=256,128,64,48,32,16 icon.ico
```

### Linux PNG
Simply use the 512x512 PNG directly.
