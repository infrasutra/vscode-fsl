import * as path from 'path';
import * as vscode from 'vscode';
import {
  LanguageClient,
  LanguageClientOptions,
  ServerOptions,
  TransportKind,
} from 'vscode-languageclient/node';

let client: LanguageClient;

export function activate(context: vscode.ExtensionContext) {
  const config = vscode.workspace.getConfiguration('fsl');
  const serverPath = config.get<string>('serverPath', 'fsl');

  const serverOptions: ServerOptions = {
    run: {
      command: serverPath,
      args: ['lsp', '--stdio'],
      transport: TransportKind.stdio,
    },
    debug: {
      command: serverPath,
      args: ['lsp', '--stdio'],
      transport: TransportKind.stdio,
    },
  };

  const clientOptions: LanguageClientOptions = {
    documentSelector: [{ scheme: 'file', language: 'fsl' }],
    synchronize: {
      fileEvents: vscode.workspace.createFileSystemWatcher('**/*.fsl'),
    },
    outputChannelName: 'FSL Language Server',
  };

  client = new LanguageClient(
    'fsl',
    'FSL Language Server',
    serverOptions,
    clientOptions
  );

  client.start();

  context.subscriptions.push(
    vscode.commands.registerCommand('fsl.restartServer', async () => {
      await client.stop();
      await client.start();
      vscode.window.showInformationMessage('FSL Language Server restarted');
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('fsl.validateWorkspace', async () => {
      const terminal = vscode.window.createTerminal('FSL Validate');
      terminal.show();
      terminal.sendText('fsl validate ./');
    })
  );
}

export function deactivate(): Thenable<void> | undefined {
  if (!client) {
    return undefined;
  }
  return client.stop();
}
