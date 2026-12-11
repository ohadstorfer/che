#!/bin/sh
# Reads the radar every morning at 9:30 on this Mac (launchd; if it sleeps then, when it wakes). Log: social/studio/data/daily.log
# Take it out: launchctl bootout gui/$(id -u)/app.posta.studio && rm ~/Library/LaunchAgents/app.posta.studio.plist
set -e
DIR=$(cd "$(dirname "$0")" && pwd); NODE=$(command -v node); PLIST=~/Library/LaunchAgents/app.posta.studio.plist
cat > "$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>app.posta.studio</string>
<key>ProgramArguments</key><array><string>/bin/zsh</string><string>-lic</string><string>export PATH=\$HOME/bin:\$PATH; cd '$DIR' &amp;&amp; exec '$NODE' --no-warnings daily.mjs</string></array>
<key>StartCalendarInterval</key><dict><key>Hour</key><integer>9</integer><key>Minute</key><integer>30</integer></dict>
<key>StandardOutPath</key><string>$DIR/data/daily.log</string><key>StandardErrorPath</key><string>$DIR/data/daily.log</string>
<key>ProcessType</key><string>Background</string>
</dict></plist>
EOF
plutil -lint "$PLIST"
launchctl bootout gui/$(id -u)/app.posta.studio 2>/dev/null || true
launchctl bootstrap gui/$(id -u) "$PLIST"
echo "Listo: todos los días a las 9:30."
