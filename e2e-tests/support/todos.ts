interface Todo {
  id: number;
}

export async function deleteAllTodos(baseUrl: string): Promise<void> {
  const endpoint = new URL('/api/todos', baseUrl);
  const response = await fetch(endpoint);
  if (!response.ok) {
    throw new Error(`TODO一覧の取得に失敗しました: ${response.status}`);
  }
  const todos = (await response.json()) as Todo[];
  for (const { id } of todos) {
    const deleted = await fetch(`${endpoint}/${id}`, { method: 'DELETE' });
    if (!deleted.ok) {
      throw new Error(`TODOの削除に失敗しました: ${deleted.status}`);
    }
  }
}

