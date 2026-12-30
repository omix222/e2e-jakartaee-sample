import { beforeEach, describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';
import { deleteAllTodos } from '../support/todos.ts';

describe('TODOアプリ（AI）', () => {
  beforeEach(async ({ app, screen }) => {
    await deleteAllTodos(app.baseUrl);
    await app.open('/');
    await expect(screen.getByRole('status')).toHaveText('未完了 0件 / 全0件');
  });

  test('文章の指示だけでTODOを追加できる', async ({ agent, screen }) => {
    await agent.act('「牛乳を買う」というTODOを1件追加する');

    // AI の自己申告ではなく、画面の値で確かめる
    await expect(screen.getByRole('checkbox', '牛乳を買う')).not.toBeChecked();
    await expect(screen.getByRole('status')).toHaveText('未完了 1件 / 全1件');
  });

  test('文章の指示だけでTODOを完了にできる', async ({ agent, screen }) => {
    await screen.getByLabel('新しいTODO').fill('掃除をする');
    await screen.getByRole('button', '追加').tap();
    await expect(screen.getByRole('listitem')).toHaveCount(1);
    await expect(screen.getByLabel('新しいTODO')).toBeFocused(); // 処理中は画面が空に見えるため、終わるまで待つ

    await agent.act('「掃除をする」のチェックボックスを1回だけ押してチェックを付ける。削除ボタンは押さない');

    await expect(screen.getByRole('checkbox', '掃除をする')).toBeChecked();
    await expect(screen.getByRole('status')).toHaveText('未完了 0件 / 全1件');
  });

  test('エラー表示の意味をAIが判定できる', async ({ agent, screen }) => {
    await screen.getByRole('button', '追加').tap();
    await expect(screen.getByLabel('新しいTODO')).toBeFocused(); // 処理中は画面が空に見えるため、終わるまで待つ
    await expect(screen.getByRole('alert')).not.toHaveText('');

    await agent.assert('タイトルの入力が必要だと伝えるエラーが表示されている');
  });
});
