package com.example.todo;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import java.util.List;
import java.util.Optional;

@ApplicationScoped
@Transactional
public class TodoService {

    @PersistenceContext(unitName = "todo-pu")
    private EntityManager em;

    protected TodoService() {
        // CDI 用
    }

    TodoService(EntityManager em) {
        this.em = em;
    }

    public List<Todo> findAll() {
        return em.createQuery("SELECT t FROM Todo t ORDER BY t.id", Todo.class).getResultList();
    }

    public Todo add(Todo todo) {
        em.persist(todo);
        em.flush();
        return todo;
    }

    public Optional<Todo> changeCompleted(long id, boolean completed) {
        return Optional.ofNullable(em.find(Todo.class, id))
                .map(todo -> em.merge(todo.withCompleted(completed)));
    }

    public boolean delete(long id) {
        Todo todo = em.find(Todo.class, id);
        if (todo == null) {
            return false;
        }
        em.remove(todo);
        return true;
    }
}
