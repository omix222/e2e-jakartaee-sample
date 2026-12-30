const API_URL = 'api/todos';

// 処理中に操作を止める範囲。エラー欄と件数は、処理中も読み上げられるよう含めない
const addControls = document.querySelector('#add-form .row');
const form = document.querySelector('#add-form');
const titleInput = document.querySelector('#title');
const errorMessage = document.querySelector('#error');
const summary = document.querySelector('#summary');
const list = document.querySelector('#todos');

async function request(path = '', options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json' },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error ?? `通信に失敗しました（${response.status}）`);
  }
  return response.status === 204 ? null : response.json();
}

function setBusy(busy) {
  addControls.inert = busy;
  list.inert = busy;
}

function showError(message) {
  errorMessage.textContent = message;
}

function createItem(todo) {
  const item = document.createElement('li');

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.id = `todo-${todo.id}`;
  checkbox.checked = todo.completed;
  checkbox.addEventListener('change', async () => {
    const completed = checkbox.checked;
    const updated = await run(() =>
      request(`/${todo.id}`, { method: 'PUT', body: JSON.stringify({ completed }) }),
    );
    if (!updated) {
      checkbox.checked = !completed;
    }
  });

  const label = document.createElement('label');
  label.htmlFor = checkbox.id;
  label.textContent = todo.title;

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.textContent = '削除';
  deleteButton.setAttribute('aria-label', `${todo.title}を削除`);
  deleteButton.addEventListener('click', () =>
    run(() => request(`/${todo.id}`, { method: 'DELETE' })),
  );

  item.append(checkbox, label, deleteButton);
  return item;
}

async function refresh() {
  const todos = await request();
  const remaining = todos.filter((todo) => !todo.completed).length;
  summary.textContent = `未完了 ${remaining}件 / 全${todos.length}件`;
  list.replaceChildren(...todos.map(createItem));
}

/** 成功したら true を返す。失敗したら false を返し、先に起きたエラーがなければ表示する。 */
async function attempt(action) {
  try {
    await action();
    return true;
  } catch (error) {
    if (!errorMessage.textContent) {
      showError(error.message);
    }
    return false;
  }
}

/** 操作の成否にかかわらず一覧を再取得し、操作が成功したかを返す。 */
async function run(action) {
  showError('');
  setBusy(true); // 二重送信と、連続操作による表示の逆転を防ぐ
  const succeeded = await attempt(action);
  await attempt(refresh);
  setBusy(false);
  return succeeded;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const added = await run(() =>
    request('', { method: 'POST', body: JSON.stringify({ title: titleInput.value }) }),
  );
  titleInput.setAttribute('aria-invalid', String(!added));
  if (added) {
    form.reset();
  }
  titleInput.focus();
});

run(async () => {});
