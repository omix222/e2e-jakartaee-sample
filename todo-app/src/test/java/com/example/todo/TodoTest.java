package com.example.todo;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;

class TodoTest {

    @Test
    void 前後の空白を除いて未完了で作成する() {
        Todo todo = Todo.create("  牛乳を買う ");
        assertEquals("牛乳を買う", todo.getTitle());
        assertFalse(todo.isCompleted());
    }

    @ParameterizedTest
    @NullSource
    @ValueSource(strings = {"", "  ", "\u3000"})
    void 空のタイトルは拒否する(String title) {
        assertThrows(InvalidTodoException.class, () -> Todo.create(title));
    }

    @Test
    void タイトルは100文字まで許可する() {
        assertEquals(100, Todo.create("あ".repeat(100)).getTitle().length());
        assertThrows(InvalidTodoException.class, () -> Todo.create("あ".repeat(101)));
    }

    @Test
    void 完了状態の変更は元のインスタンスを変えない() {
        Todo original = Todo.create("掃除");
        assertTrue(original.withCompleted(true).isCompleted());
        assertFalse(original.isCompleted());
    }
}
