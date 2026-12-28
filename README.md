English | [日本語](README.ja.md)

# OmikujiBot

![OmikujiBot](assets/OmikujiBot_logo.webp)

OmikujiBot is software for building and providing applications that run in "OneComme", an app for streamers.
The shared OmikujiBot engine consists of various components, including the Generator, Console, and Plugin, as well as shared features, and each distribution package differs in purpose and functionality. Some packages run on the Generator alone without requiring the Plugin, while others use the Plugin and a server to provide features such as the Console.

## Components

### Generator : Display and generation features (`src/generator`)

Loads configuration data and processes events such as comments and timers. It runs lotteries and various other processes according to trigger conditions, and generates messages and other content to display on the stream screen. The Generator can be used without the Plugin.

[Details: Generator](development/architecture/Generator.md)

### Editor : Configuration editor (`src/editor`)

Creates and edits, through a GUI, the configuration data used by the Generator. You can configure omikuji, events, triggers, characters, UI, and more.

[Details: Editor](development/architecture/Editor.md)

### UI : Stream screen UI (`src/ui`)

Provides UI components displayed on the stream screen, such as comment bubbles, rankings, and counters. They are organized into role-based folders (`bot/`, `comment/`, `counter/`, `game/`, `user/`). Layouts are defined in `src/layout`.

[Details: UI](development/architecture/UI.md)

### Manager : Data manager (`src/manager`)

Manages, via the server API, the configuration files and stream data used by the Editor, Generator, and Console.

[Details: Manager](development/architecture/Manager.md)

### Games : Game scripts (`src/games`)

Game and tool scripts executed by the Generator. They return the results of their execution as steps.

[Details: Games](development/architecture/Games.md)

### Plugin : OneComme plugin (`src/plugin`)

A OneComme plugin dedicated to OmikujiBot. It records users who comment and per-stream activity, and serves the server API used by the Generator, Editor, and Console.

[Details: Plugin](development/architecture/Plugin.md)

### Console : Operation and management environment (`src/console`)

A general-purpose web app for operating and managing user management, viewing Generator information, games, and more from a browser. Using it requires the Plugin and a server.

[Details: Console](development/architecture/Console.md)

### Server : Server processing (`server`)

Provides API processing shared by the OneComme plugin and the development Express server. During development, it starts the Express API server and the Vite development server.

[Details: Server](development/architecture/Server.md)

### Packages : Distribution packages (`packages`)

Defines the configuration, entry points, and build targets for each product. It combines the Generator, Editor, Console, and other components according to the product, and builds them with Vite.

[Details: Packages](development/architecture/Packages.md)

## Directory Structure

| Directory      | Contents                                                 |
| -------------- | -------------------------------------------------------- |
| `src/`         | Application source code                                  |
| `packages/`    | Distribution package definitions and entry points        |
| `tools/`       | Development tools for building, checks, and more         |
| `docs/`        | Templates for user documentation                         |
| `development/` | Developer documentation (architecture, conventions)      |
| `assets/`      | Logo, entry HTML, and styles                             |
| `server/`      | Shared API processing and the development Express server |

### Inside `src`

| Directory    | Contents                                                                            |
| ------------ | ----------------------------------------------------------------------------------- |
| `generator/` | BOT initialization, event processing, and state management                          |
| `editor/`    | Configuration editor                                                                |
| `engine/`    | Processing foundation for omikuji lotteries, step execution, placeholders, and more |
| `games/`     | Game and tool scripts                                                               |
| `ui/`        | Stream screen UI and editing screens for each UI                                    |
| `layout/`    | Screen layouts that combine multiple UIs                                            |
| `plugin/`    | OneComme plugin                                                                     |
| `manager/`   | Data management screens and API client                                              |
| `console/`   | Console                                                                             |
| `register/`  | Registration and startup of UIs, games, and Console views                           |
| `sdk/`       | Connection to OneComme, comment subscription, and posting                           |
| `common/`    | Processing shared by multiple features                                              |
| `maps/`      | Definition maps for UI displays, choices, and more                                  |
| `i18n/`      | Internationalization                                                                |
| `types/`     | Zod schemas and type definitions                                                    |

For developer details, see the [architecture documentation](development/architecture/README.md).

## Setup

Node.js is required.

```bash
git clone https://github.com/Pintocuru/OmikujiBotV3.git
cd OmikujiBotV3
npm install
npm run dev
```

`npm run dev` starts the development API server (port 3001) and the Vite dev server. Open the editor at the URL that Vite prints.

| Command         | Description                                                      |
| --------------- | ---------------------------------------------------------------- |
| `npm run check` | Type, dependency, test, and lint checks (lint fixes are applied) |
| `npm run test`  | Run tests                                                        |
| `npm run build` | Build the packages selected in `packages/index.ts`               |

The `products/` submodule contains add-on products for the author. The main application can be developed and built without it.

## Distribution and Related Repositories

- [OmikujiBot Plugin V3 (BOOTH)](https://pintocuru.booth.pm/items/9259437)
- [OmikujiBotV3-Docs (documentation)](https://github.com/Pintocuru/OmikujiBotV3-Docs)

## License

- Source code: [Apache License 2.0](LICENSE)
- Bundled audio and images: [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) (images are AI-generated or original)
- Parts derived from OneComme: [MIT License](src/plugin/LICENSE-MIT)
- StrawberryChocolate preset: CC BY 4.0
  (attribution: Pintocuru(せすじピンとしてます))
