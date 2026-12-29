# Sidebar with a little taste

Small changes to the sidebar and settings of [Pi Roam](https://pi.dev).

![The sidebar with Pinned, the projects, Chats and Archived as sections](docs/screenshot.png)

- The sidebar is a list of **sections**, each a name and a line: Pinned, every project, Chats (the sessions in no
  project) and Archived. All of them fold, and stay as you left them.
  With [Projects](https://github.com/damtzi/pi-roam-projects) each project can have its own icon.
- **Inbox** is a row at the top of the sidebar instead of an icon at the bottom; the collapsed sidebar keeps the icon.
- The sign of a **working agent** holds still: only its light goes round.
- The sidebar **slides** open and closed, unless the device asks for less motion.
- **⌘B** (Ctrl+B elsewhere) shows and hides the sidebar, also while typing a message.
- **⌘,** (Ctrl+, elsewhere) opens Global settings. Change either key under Your settings → Keyboard shortcuts.
- **mcp.json settings** list the servers in This device's `~/.config/pi/mcp.json`: name and program or address only,
  never keys or other arguments.

## Install

On your Pi's **Plugins** page choose **Add plugin** and enter the line below, or run it in a terminal:

```sh
pi-roam plugin install git:github.com/damtzi/pi-roam-sidebar-with-a-little-taste
```

Turn it off on the Plugins page at any time.

## Compatibility

Made on Pi Roam 1.10 and tested on 1.11 and 1.12. The headings, Inbox, the slide and the server list rely on names inside Pi's pages, which are no stable API: were one to change, that part looks as Pi draws it.

## Development

```sh
npm install --ignore-scripts
npm run check
npm test
```

## Goes well with

- [Ink Meridian](https://github.com/damtzi/pi-roam-ink-meridian): a dark theme with an inset chat panel and Paper Mono
- [Themes](https://github.com/damtzi/pi-roam-themes): pick between Pi's own look and installed themes
- [Projects](https://github.com/damtzi/pi-roam-projects): a page to manage your projects, with icons of your own
- [To do](https://github.com/damtzi/pi-roam-todo): a to-do list that starts sessions
- [Usage](https://github.com/damtzi/pi-roam-usage): how much of your Claude and ChatGPT plans is used
- [About Pi Roam](https://github.com/damtzi/pi-roam-about): your version of Pi Roam, and whether there is a newer one

## License

[MIT](LICENSE)
