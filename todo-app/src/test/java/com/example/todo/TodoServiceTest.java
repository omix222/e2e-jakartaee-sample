package com.example.todo;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityManagerFactory;
import jakarta.persistence.Persistence;
import java.util.List;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class TodoServiceTest {

    private EntityManagerFactory emf;
    private EntityManager em;
    private TodoService service;

    @BeforeEach
    void setUp() {
        emf = Persistence.createEntityManagerFactory("todo-test-pu");
        em = emf.createEntityManager();
        service = new TodoService(em);
        em.getTransaction().begin();
    }

    @AfterEach
    void tearDown() {
        em.getTransaction().rollback();
        em.close();
        emf.close();
    }

    @Test
    void 追加した順に一覧を返す() {
        service.add(Todo.create("一つ目"));
        service.add(Todo.create("二つ目"));
        assertEquals(List.of("一つ目", "二つ目"), service.findAll().stream().map(Todo::getTitle).toList());
    }

    @Test
    void 完了状態を保存する() {
        long id = service.add(Todo.create("掃除")).getId();
        assertTrue(service.changeCompleted(id, true).orElseThrow().isCompleted());
        em.flush();
        em.clear();
        assertTrue(service.findAll().getFirst().isCompleted());
    }

    @Test
    void 削除すると一覧から消える() {
        long id = service.add(Todo.create("掃除")).getId();
        assertTrue(service.delete(id));
        assertTrue(service.findAll().isEmpty());
    }

    @Test
    void 存在しないIDは更新も削除もされない() {
        assertTrue(service.changeCompleted(-1L, true).isEmpty());
        assertFalse(service.delete(-1L));
    }
}
