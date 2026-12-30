package com.example.todo;

public class InvalidTodoException extends RuntimeException {

    private static final long serialVersionUID = 1L;

    public InvalidTodoException(String message) {
        super(message);
    }
}
