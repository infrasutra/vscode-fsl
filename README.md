# Flux Schema Language — VS Code Extension

[![VS Code Marketplace](https://img.shields.io/visual-studio-marketplace/v/fluxcms.vscode-fsl)](https://marketplace.visualstudio.com/items?itemName=fluxcms.vscode-fsl)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)

Language support for [Flux Schema Language (FSL)](https://github.com/infrasutra/fsl) in Visual Studio Code.

## Features

- **Syntax Highlighting** — Full TextMate grammar for `.fsl` files
- **LSP Integration** — Real-time diagnostics, completion, hover, go-to-definition
- **Snippets** — Quick scaffolding for types, enums, and common patterns
- **Document Symbols** — Outline view of types and fields

## Installation

### From VS Code Marketplace

1. Open VS Code
2. Go to Extensions (`Ctrl+Shift+X` / `Cmd+Shift+X`)
3. Search for "Flux Schema Language"
4. Click Install

### Prerequisites

The extension requires the `fsl` CLI for LSP features:

```bash
go install github.com/infrasutra/fsl/cmd/fsl@latest
```

Or download from [FSL Releases](https://github.com/infrasutra/fsl/releases).

## Configuration

| Setting | Default | Description |
|---------|---------|-------------|
| `fsl.serverPath` | `fsl` | Path to the `fsl` CLI executable |
| `fsl.trace.server` | `off` | Traces communication with the language server |

## Commands

| Command | Description |
|---------|-------------|
| `FSL: Restart Server` | Restart the language server |
| `FSL: Validate Workspace` | Validate all `.fsl` files in the workspace |

## Screenshots

### Syntax Highlighting

Types, enums, decorators, and built-in types are highlighted with distinct colors.

### Completion

Get suggestions for types, decorators, and field types as you type.

### Diagnostics

See errors and warnings in real-time as you edit your schema.

## Development

```bash
git clone https://github.com/infrasutra/vscode-fsl.git
cd vscode-fsl
npm install
npm run compile
```

Press `F5` in VS Code to launch the Extension Development Host.

## Related Projects

- [fsl](https://github.com/infrasutra/fsl) — FSL parser, LSP, and SDK codegen
- [nvim-fsl](https://github.com/infrasutra/nvim-fsl) — Neovim extension
- [Flux CMS](https://github.com/infrasutra/fluxcms) — Schema-first headless CMS

## License

Apache License 2.0 — see [LICENSE](LICENSE).
