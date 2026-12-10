
// ToDoの追加・完了・削除
// 保存先は、このブラウザ内のlocalStorageです。

const STORAGE_KEY = 'class-todo-items-v1';
const TITLE_STORAGE_KEY = 'class-todo-title-v1';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');
const emptyMessage = document.getElementById('empty-message');

const appTitle = document.getElementById('app-title');
const editTitleButton = document.getElementById('edit-title-button');

const titleModal = document.getElementById('title-modal');
const titleForm = document.getElementById('title-form');
const titleInput = document.getElementById('title-input');
const cancelTitleButton = document.getElementById('cancel-title-button');

// タイトルの読み込み
const savedTitle = localStorage.getItem(TITLE_STORAGE_KEY);

if (savedTitle) {
  appTitle.textContent = savedTitle;
  document.title = savedTitle;
}

// タイトル編集画面を開く
editTitleButton.addEventListener('click', () => {
  titleInput.value = appTitle.textContent;
  titleModal.hidden = false;
  titleInput.focus();
  titleInput.select();
});

// タイトル編集画面を閉じる
function closeTitleModal() {
  titleModal.hidden = true;
  editTitleButton.focus();
}

// キャンセルボタン
cancelTitleButton.addEventListener('click', () => {
  closeTitleModal();
});

// 背景をクリックして閉じる
titleModal.addEventListener('click', (event) => {
  if (event.target === titleModal) {
    closeTitleModal();
  }
});

// Escapeキーで閉じる
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !titleModal.hidden) {
    closeTitleModal();
  }
});

// タイトルを保存
titleForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const newTitle = titleInput.value.trim();

  if (!newTitle) {
    titleInput.focus();
    return;
  }

  appTitle.textContent = newTitle;
  document.title = newTitle;

  localStorage.setItem(TITLE_STORAGE_KEY, newTitle);

  closeTitleModal();
});

// ToDoの読み込み
let todos = loadTodos();
render();

// ToDoの追加
form.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = input.value.trim();
  if (!text) return;

  todos.push({
    id: crypto.randomUUID(),
    text,
    completed: false
  });

  input.value = '';
  saveAndRender();
  input.focus();
});

// ToDoの読み込み処理
function loadTodos() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    );

    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

// 保存して画面を更新
function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  render();
}

// ToDo一覧の表示
function render() {
  list.replaceChildren();

  for (const todo of todos) {
    const item = document.createElement('li');
    item.className = 'todo-item' + (todo.completed ? ' completed' : '');

    // 完了チェックボックス
    const check = document.createElement('input');
    check.type = 'checkbox';
    check.checked = Boolean(todo.completed);
    check.setAttribute('aria-label', todo.text + 'を完了にする');

    check.addEventListener('change', () => {
      todo.completed = check.checked;
      saveAndRender();
    });

    // ToDoの文字
    const text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = todo.text;

    // 削除ボタン
    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'delete-button';
    deleteButton.textContent = '削除';
    deleteButton.setAttribute('aria-label', todo.text + 'を削除');

    deleteButton.addEventListener('click', () => {
      todos = todos.filter(item => item.id !== todo.id);
      saveAndRender();
    });

    item.append(check, text, deleteButton);
    list.append(item);
  }

  emptyMessage.hidden = todos.length > 0;
}
