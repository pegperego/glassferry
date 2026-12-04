# Changelog

Notable changes of each release. The section of a version is also the text of its GitHub release (`.github/workflows/release.yml`).

## [0.7.0] - 2026-12-04

### Added

- Go to a path: click the empty part of the path bar, the "Vai a" button or ⇧⌘G (Ctrl+Shift+G), then type an absolute path, one relative to the folder shown or `~`; a file opens its folder with the cursor on it.
- Reconnecting opens the last folder you visited on that connection (the configured start folder, then the home, when it is gone); can be turned off per connection.
- Larger, consistent icons in the pane headers and the toolbar.

### Fixed

- Dropping files from the Finder on a remote pane: the drop position was halved on Retina screens, so most drops landed on the local pane and were ignored.

## [0.6.0] - 2026-11-09

### Added

- Windows support (Windows 10/11 with the system OpenSSH ≥ 8.4): installer for x64, SFTP-only sessions because Microsoft's OpenSSH has no connection sharing (shell commands are off, every feature uses its SFTP path), drives in the local pane, terminal in a new console. The installer is not signed yet: on first launch SmartScreen warns, choose "More info" → "Run anyway".
- A "Filtra…" field in every pane (⌘L / Ctrl+L): only the entries of the folder whose name contains the text, or matches `*` and `?`; the selection keeps only what is shown.
- Type to jump: letters typed in the list move to the first entry starting with them; the same letter again goes to the next one.
- A ".." row to go up with a double click, landing on the folder you came from.

### Fixed

- Shortcuts use Ctrl on Windows and Linux (they used the Windows/Super key), and the hints show Ctrl+… there.

## [0.5.0] - 2026-11-03

### Added

- Follow a file as it grows ("Segui (tail)" in the context menu), remote or local: the last 500 lines, then the new ones as they arrive, with a regular expression filter, pause, wrap and copy. Uses `tail -F` on servers with a shell (and locally), SFTP polling on SFTP-only accounts; truncated, rotated and deleted files are followed like `tail -F` does. The window blocks the rest of the app: closing it stops the tail, so none is left running.

## [0.4.0] - 2026-11-03

### Automatic updates

- The app checks GitHub for a new version at start and once a day (can be turned off in Impostazioni, or checked by hand with "Controlla ora" or the menu "Controlla aggiornamenti…"), shows the release notes and installs it after you confirm. Packages are verified with the project's signing key. Restarting is a separate step, with a warning when transfers are running.
- This is the first version with automatic updates: install it by hand (replace the app, connections and settings are kept); the next versions arrive by themselves.

### Server tools

- Search files by name below a folder (⌘F or ⌕ in a pane), with `*` and `?` patterns: `find` on the server, or a walk on SFTP-only accounts.
- Compress a selection to `.tar.gz` and extract `.tar.*`, `.tgz` and `.zip` archives into a new folder ("Comprimi in .tar.gz…", "Estrai qui"), on the server or locally.
- Edit conflicts show the differences between the server's version and yours ("Mostra le differenze"), also later from "File aperti".
- Choose the app that edits remote files, by extension (Impostazioni → "Modifica dei file remoti").

### Fixes

- "Apri nel terminale" with Ghostty opens a window in the running instance instead of starting a second one.

## [0.3.0] - 2026-10-29

First public release. The interface is in Italian for now.

### Highlights

- SFTP client that runs your system OpenSSH: `~/.ssh/config` works exactly as in the terminal (`Include`, `Match`, `ProxyJump`, agents such as 1Password). Nothing is installed on the server; SFTP-only accounts work too.
- Local pane and up to two remote panes, side by side or stacked; transfers, drag & drop, copies between servers.
- Connection manager with colored categories, protected connections that ask for the connection name before destructive operations, passwords in the system keychain.
- Edit remote files with your default app: every save is uploaded, conflicts are detected.
- Activity log with the exact command behind every operation.

### Reliability

- Edited files with changes not uploaded yet are never lost: on disconnect or exit they stay as "Non connesso" and are uploaded when you reconnect, also after a restart or a crash.
- Saves of edited files replace the remote file in one step (temporary file + posix-rename), so a dropped connection never leaves it truncated; files where that would change the owner, group or a symlink are written in place.
- Edit conflicts made by someone else within the same second are detected also on accounts without a shell.
- Interrupted transfers (cancelled, connection dropped, app closed) resume where they stopped.

### Everyday use

- Impostazioni (⌘,): the ssh binary to use, and the terminal (installed ones are detected).
- Open the system terminal in the folder of a pane (⌥⌘T or `>_`): locally, or with a new ssh connection to the pane's server.
- Bookmarks of folders, per connection and local (★, ⌘D), also in the ⌘K palette.
- Permissions, owner and group (chmod / chown / chgrp, also recursive), with the commands previewed; owner and group shown in the panes.
- Folder sizes on request (du on the server, or a walk).
- "Informazioni su Glassferry": version, license and the third-party components with their licenses.

### Install

macOS builds are signed ad-hoc but not notarized yet. On first launch macOS refuses to open the app: go to System Settings → Privacy & Security and click "Open Anyway", or run `xattr -dr com.apple.quarantine /Applications/Glassferry.app`.

Linux packages (AppImage, deb, rpm, for x64 and arm64) are built by CI but have not been tested on a real Linux desktop yet: reports are welcome.
