package com.example.todo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "todos")
public class Todo {

    public static final int MAX_TITLE_LENGTH = 100;

    @Id
    // EclipseLink の IDENTITY 用 DDL は H2 2.x で構文エラーになるため SEQUENCE を使う
    @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private Long id;

    @Column(nullable = false, length = MAX_TITLE_LENGTH)
    private String title;

    @Column(nullable = false)
    private boolean completed;

    protected Todo() {
        // JPA 用
    }

    private Todo(Long id, String title, boolean completed) {
        this.id = id;
        this.title = title;
        this.completed = completed;
    }

    public static Todo create(String title) {
        return new Todo(null, normalizeTitle(title), false);
    }

    /** 完了状態だけを変えた新しいインスタンスを返す。 */
    public Todo withCompleted(boolean newCompleted) {
        return new Todo(id, title, newCompleted);
    }

    private static String normalizeTitle(String title) {
        if (title == null || title.isBlank()) {
            throw new InvalidTodoException("タイトルを入力してください");
        }
        String normalized = title.strip();
        if (normalized.length() > MAX_TITLE_LENGTH) {
            throw new InvalidTodoException("タイトルは" + MAX_TITLE_LENGTH + "文字以内で入力してください");
        }
        return normalized;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public boolean isCompleted() {
        return completed;
    }
}
