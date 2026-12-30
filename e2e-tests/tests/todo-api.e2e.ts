import { describe, expect, test } from 'e2e';

// 画面からは起きないリクエストへの応答を確かめる。登録や更新はされないため、後片付けは不要
const TODOS = '/api/todos';
const MISSING_TODO = `${TODOS}/-1`;

describe('REST APIのエラー処理', () => {
  test('titleのない登録は400になる', async ({ request }) => {
    for (const json of [null, {}]) {
      const response = await request.post(TODOS, { json });
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({ error: 'タイトルを入力してください' });
    }
  });

  test('completedのない更新は400になる', async ({ request }) => {
    for (const json of [null, {}]) {
      const response = await request.put(MISSING_TODO, { json });
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({ error: 'completed を指定してください' });
    }
  });

  test('存在しないTODOの更新は404になる', async ({ request }) => {
    const response = await request.put(MISSING_TODO, { json: { completed: true } });
    expect(response.status).toBe(404);
  });

  test('存在しないTODOの削除は404になる', async ({ request }) => {
    const response = await request.delete(MISSING_TODO);
    expect(response.status).toBe(404);
  });
});
