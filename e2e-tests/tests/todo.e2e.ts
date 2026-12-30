import { beforeEach, describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';
import { deleteAllTodos } from '../support/todos.ts';

describe('TODOアプリ', () => {
  beforeEach(async ({ app, screen }) => {
    await deleteAllTodos(app.baseUrl);
    await app.open('/');
    await expect(screen.getByRole('status')).toHaveText('未完了 0件 / 全0件');
  });

  test('TODOを追加すると一覧に表示され、入力欄が空になる', async ({ screen }) => {
    const title = screen.getByLabel('新しいTODO');
    await title.fill('牛乳を買う');
    await screen.getByRole('button', '追加').tap();

    await expect(screen.getByRole('listitem')).toHaveCount(1);
    await expect(screen.getByRole('checkbox', '牛乳を買う')).not.toBeChecked();
    await expect(screen.getByRole('status')).toHaveText('未完了 1件 / 全1件');
    await expect(title).toHaveValue('');
  });

  test('完了にした状態は再読み込み後も残る', async ({ app, screen }) => {
    await screen.getByLabel('新しいTODO').fill('掃除をする');
    await screen.getByRole('button', '追加').tap();
    await screen.getByRole('checkbox', '掃除をする').tap();
    await expect(screen.getByRole('status')).toHaveText('未完了 0件 / 全1件');

    await app.open('/');
    await expect(screen.getByRole('checkbox', '掃除をする')).toBeChecked();
  });

  test('指定したTODOだけを削除する', async ({ screen }) => {
    for (const [index, title] of ['残すTODO', '消すTODO'].entries()) {
      await screen.getByLabel('新しいTODO').fill(title);
      await screen.getByRole('button', '追加').tap();
      await expect(screen.getByRole('listitem')).toHaveCount(index + 1);
    }

    await screen.getByRole('button', '消すTODOを削除').tap();

    await expect(screen.getByRole('listitem')).toHaveCount(1);
    await expect(screen.getByRole('checkbox', '残すTODO')).toBeVisible();
  });

  test('空白だけのTODOはエラーになり追加されない', async ({ screen }) => {
    await screen.getByLabel('新しいTODO').fill('   ');
    await screen.getByRole('button', '追加').tap();

    await expect(screen.getByRole('alert')).toHaveText('タイトルを入力してください');
    await expect(screen.getByRole('listitem')).toHaveCount(0);
  });

  test('更新に失敗するとエラーを表示し、一覧を最新の状態に戻す', async ({ app, screen }) => {
    await screen.getByLabel('新しいTODO').fill('別の画面で消えるTODO');
    await screen.getByRole('button', '追加').tap();
    await expect(screen.getByRole('listitem')).toHaveCount(1);
    await deleteAllTodos(app.baseUrl);

    await screen.getByRole('checkbox', '別の画面で消えるTODO').tap();

    await expect(screen.getByRole('alert')).toHaveText('通信に失敗しました（404）');
    await expect(screen.getByRole('listitem')).toHaveCount(0);
  });

  test('TODOを登録した順に表示する', async ({ screen }) => {
    const titles = ['い', 'あ', 'う'];
    for (const [index, title] of titles.entries()) {
      await screen.getByLabel('新しいTODO').fill(title);
      await screen.getByRole('button', '追加').tap();
      await expect(screen.getByRole('listitem')).toHaveCount(index + 1);
    }

    await expect(screen.getByRole('listitem')).toContainText(titles);
  });

  test('タイトルの前後の空白を除いて登録する', async ({ screen }) => {
    await screen.getByLabel('新しいTODO').fill('　 牛乳を買う 　');
    await screen.getByRole('button', '追加').tap();

    // 表示時の空白の正規化に影響されないよう、属性の値で確かめる
    await expect(screen.getByRole('button', '牛乳を買うを削除')).toHaveAttribute(
      'aria-label',
      '牛乳を買うを削除',
    );
  });

  test('タイトルは100文字まで登録でき、101文字はエラーになる', async ({ screen }) => {
    const title = screen.getByLabel('新しいTODO');
    await title.fill('あ'.repeat(101));
    await screen.getByRole('button', '追加').tap();
    await expect(screen.getByRole('alert')).toHaveText('タイトルは100文字以内で入力してください');
    await expect(screen.getByRole('listitem')).toHaveCount(0);

    await title.fill('あ'.repeat(100));
    await screen.getByRole('button', '追加').tap();
    await expect(screen.getByRole('checkbox', 'あ'.repeat(100))).toBeVisible();
    await expect(screen.getByRole('alert')).toHaveText('');
  });

  test('完了を外すと未完了に戻り、再読み込み後も残る', async ({ app, screen }) => {
    await screen.getByLabel('新しいTODO').fill('本を読む');
    await screen.getByRole('button', '追加').tap();
    await screen.getByRole('checkbox', '本を読む').tap();
    await expect(screen.getByRole('status')).toHaveText('未完了 0件 / 全1件');

    await screen.getByRole('checkbox', '本を読む').tap();
    await expect(screen.getByRole('status')).toHaveText('未完了 1件 / 全1件');

    await app.open('/');
    await expect(screen.getByRole('checkbox', '本を読む')).not.toBeChecked();
  });

  test('追加ボタンをダブルクリックしても1件だけ登録する', async ({ browser, screen }) => {
    const posts: string[] = [];
    await browser.route({ method: 'POST', url: '**/api/todos' }, async (route) => {
      posts.push('POST');
      // 2回目のクリックが必ず処理中に届くよう、通信を遅らせる
      await new Promise((resolve) => setTimeout(resolve, 500));
      await route.continue();
    });

    await screen.getByLabel('新しいTODO').fill('一度だけ登録');
    await screen.getByRole('button', '追加').tap({ count: 2 });

    await expect(screen.getByRole('status')).toHaveText('未完了 1件 / 全1件');
    expect(posts.length).toBe(1);
  });

  test('処理中は入力欄と一覧だけを操作不可にし、エラーと件数は対象にしない', async ({ browser, screen }) => {
    // getByRole は inert の中も見つけるため、範囲に入っているかを直接調べる
    const inertParts = () =>
      browser.evaluate(() =>
        ['#title', '#add-form button', '#todos', '#error', '#summary'].filter((selector) =>
          document.querySelector(selector)?.closest('[inert]'),
        ),
      );
    // 一覧の再取得を止めて、処理中の状態を保つ
    let finish = () => {};
    const held = new Promise<void>((resolve) => {
      finish = resolve;
    });
    await browser.route({ method: 'GET', url: '**/api/todos' }, async (route) => {
      await held;
      await route.continue();
    });

    await screen.getByRole('button', '追加').tap();
    await expect(screen.getByRole('alert')).toHaveText('タイトルを入力してください');
    expect(await inertParts()).toEqual(['#title', '#add-form button', '#todos']);

    finish();
    await expect(screen.getByLabel('新しいTODO')).toBeFocused();
    expect(await inertParts()).toEqual([]);
  });

  test('一覧の再取得にも失敗したら、先に起きたエラーを表示する', async ({ browser, screen }) => {
    await browser.route({ method: 'GET', url: '**/api/todos' }, (route) =>
      route.fulfill({ status: 500 }),
    );
    const title = screen.getByLabel('新しいTODO');

    await screen.getByRole('button', '追加').tap();
    await expect(title).toBeFocused(); // 再取得の失敗まで終わるのを待つ
    await expect(screen.getByRole('alert')).toHaveText('タイトルを入力してください');

    // 登録に成功し、再取得だけが失敗した場合は、そのエラーを表示する
    await title.fill('掃除をする');
    await screen.getByRole('button', '追加').tap();
    await expect(screen.getByRole('alert')).toHaveText('通信に失敗しました（500）');
  });
});
