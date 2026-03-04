import * as assert from 'node:assert/strict';
import * as vscode from 'vscode';

type LanguageContribution = {
  id?: string;
};

export function registerTests(): void {
  suite('FSL extension manifest', () => {
    test('extension is discoverable', () => {
      const extension = vscode.extensions.getExtension('fluxcms.vscode-fsl');
      assert.ok(extension);
    });

    test('contributes fsl language id', () => {
      const extension = vscode.extensions.getExtension('fluxcms.vscode-fsl');
      assert.ok(extension);

      const contributions = extension.packageJSON?.contributes as
        | { languages?: LanguageContribution[] }
        | undefined;
      const hasFslLanguage = (contributions?.languages ?? []).some(
        (language) => language.id === 'fsl'
      );

      assert.equal(hasFslLanguage, true);
    });
  });
}
