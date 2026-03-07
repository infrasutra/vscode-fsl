import * as vscode from 'vscode';
import {
  LanguageClient,
  LanguageClientOptions,
  ServerOptions,
  TransportKind,
} from 'vscode-languageclient/node';

let client: LanguageClient | undefined;
let statusBarItem: vscode.StatusBarItem;

function setStatus(state: 'loading' | 'running' | 'error') {
  const icons = { loading: 'loading~spin', running: 'check', error: 'error' } as const;
  const tooltips = {
    loading: 'FSL Language Server starting...',
    running: 'FSL Language Server running',
    error: 'FSL Language Server failed to start',
  } as const;
  statusBarItem.text = `$(${icons[state]}) FSL`;
  statusBarItem.tooltip = tooltips[state];
}

function getServerPath(): string {
  return vscode.workspace.getConfiguration('fsl').get<string>('serverPath', 'fsl');
}

function createClient(serverPath: string, clientOptions: LanguageClientOptions): LanguageClient {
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

  return new LanguageClient(
    'fsl',
    'FSL Language Server',
    serverOptions,
    clientOptions
  );
}

async function startClient(
  serverPath: string,
  clientOptions: LanguageClientOptions
): Promise<boolean> {
  const nextClient = createClient(serverPath, clientOptions);
  setStatus('loading');
  try {
    await nextClient.start();
    client = nextClient;
    setStatus('running');
    return true;
  } catch (err) {
    setStatus('error');
    const message = err instanceof Error ? err.message : String(err);
    if (message.includes('ENOENT') || message.includes('spawn')) {
      const action = await vscode.window.showErrorMessage(
        `FSL language server binary "${serverPath}" not found. Install it or configure "fsl.serverPath".`,
        'Install Instructions',
        'Open Settings'
      );
      if (action === 'Install Instructions') {
        vscode.env.openExternal(vscode.Uri.parse('https://github.com/infrasutra/fsl/releases'));
      } else if (action === 'Open Settings') {
        vscode.commands.executeCommand('workbench.action.openSettings', 'fsl.serverPath');
      }
    } else {
      vscode.window.showErrorMessage(`FSL Language Server failed to start: ${message}`);
    }
    return false;
  }
}

async function restartClient(clientOptions: LanguageClientOptions): Promise<boolean> {
  const previousClient = client;
  client = undefined;

  if (previousClient) {
    try {
      await previousClient.stop();
    } catch {
      // Start a fresh client anyway so the command can recover from partial startup failures.
    }
  }

  return startClient(getServerPath(), clientOptions);
}

export async function activate(context: vscode.ExtensionContext) {
  statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
  statusBarItem.command = 'fsl.restartServer';
  statusBarItem.show();
  context.subscriptions.push(statusBarItem);

  const clientOptions: LanguageClientOptions = {
    documentSelector: [{ scheme: 'file', language: 'fsl' }],
    synchronize: {
      fileEvents: vscode.workspace.createFileSystemWatcher('**/*.fsl'),
    },
    outputChannelName: 'FSL Language Server',
  };

  await startClient(getServerPath(), clientOptions);

  context.subscriptions.push(
    vscode.commands.registerCommand('fsl.restartServer', async () => {
      if (await restartClient(clientOptions)) {
        vscode.window.showInformationMessage('FSL Language Server restarted');
      }
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('fsl.validateWorkspace', async () => {
      const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
      if (!workspaceFolder) {
        vscode.window.showWarningMessage('No workspace folder open');
        return;
      }

      if (!client) {
        vscode.window.showErrorMessage(
          'FSL Language Server is not running. Please install the fsl binary or configure "fsl.serverPath".'
        );
        return;
      }

      const task = new vscode.Task(
        { type: 'fsl', task: 'validateWorkspace' },
        workspaceFolder,
        'Validate Workspace',
        'FSL',
        new vscode.ProcessExecution(
          getServerPath(),
          ['validate', workspaceFolder.uri.fsPath],
          { cwd: workspaceFolder.uri.fsPath }
        )
      );
      task.presentationOptions = {
        clear: true,
        focus: true,
        panel: vscode.TaskPanelKind.Dedicated,
        reveal: vscode.TaskRevealKind.Always,
        showReuseMessage: false,
      };

      await vscode.tasks.executeTask(task);
    })
  );
}

export async function deactivate(): Promise<void> {
  if (client) {
    await client.stop();
  }
}
