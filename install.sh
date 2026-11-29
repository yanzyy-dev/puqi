#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
REPO_URL="${AM_PREMIUM_REPO:-https://github.com/USERNAME/alight-motion-premium.git}"
APP_DIR="$HOME/.local/share/alight-motion-premium"
TMP_DIR="$(mktemp -d)"
cleanup(){ rm -rf "$TMP_DIR"; }
trap cleanup EXIT
clear || true
printf '\033[96mALIGHT MOTION PREMIUM // TERMUX INSTALLER\033[0m\n'
printf '[1/4] Checking packages...\n'
pkg update -y
pkg install -y git python
printf '[2/4] Downloading repository...\n'
if [[ "$REPO_URL" == *"USERNAME"* ]]; then
  echo 'Set AM_PREMIUM_REPO to your actual GitHub repository URL.'
  exit 1
fi
git clone --depth 1 "$REPO_URL" "$TMP_DIR/repo"
printf '[3/4] Installing client...\n'
mkdir -p "$(dirname "$APP_DIR")"
rm -rf "$APP_DIR"
cp -R "$TMP_DIR/repo/termux" "$APP_DIR"
chmod 700 "$APP_DIR"
chmod 700 "$APP_DIR/alight_motion_premium.py"
printf '[4/4] Cleaning temporary installer files...\n'
cleanup
trap - EXIT
printf '\033[92mInstallation complete.\033[0m\n'
printf 'Run: python %s/alight_motion_premium.py\n' "$APP_DIR"
printf 'Set API: export AM_PREMIUM_API=https://YOUR-EDGEONE-DOMAIN/api\n'
