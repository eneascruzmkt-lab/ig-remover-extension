# IG Remover

Chrome extension to bulk unfollow Instagram users.

## Install

1. Download or clone this repo
2. Go to `chrome://extensions/`
3. Enable **Developer mode**
4. Click **Load unpacked** and select this folder
5. Create an `icon.png` (48x48) in the folder

## Usage

1. Open Instagram profile in a **separate Chrome window** (Ctrl+N)
2. The IG Remover panel appears in the top-right corner
3. Paste usernames (one per line, no @) and click **Iniciar Unfollow (lista)**
4. Or click **Remover TODOS** to unfollow everyone

## Features

- Scrolls the Following list and unfollows matching users
- Random delay between actions (configurable)
- History saved in localStorage (survives page reload)
- Auto-reload and resume when the list ends but users remain
- Export/clear history
- Already-removed users are skipped automatically
