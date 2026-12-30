package com.example.todo;

import jakarta.inject.Inject;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.NotFoundException;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import java.util.List;

@Path("/todos")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class TodoResource {

    public record CreateRequest(String title) {
    }

    public record UpdateRequest(Boolean completed) {
    }

    @Inject
    private TodoService service;

    @GET
    public List<Todo> list() {
        return service.findAll();
    }

    @POST
    public Response add(CreateRequest request) {
        // 入力エラーがトランザクション障害として記録されないよう、サービスを呼ぶ前に検証する
        Todo created = service.add(Todo.create(request == null ? null : request.title()));
        return Response.status(Response.Status.CREATED).entity(created).build();
    }

    @PUT
    @Path("/{id}")
    public Todo update(@PathParam("id") long id, UpdateRequest request) {
        if (request == null || request.completed() == null) {
            throw new InvalidTodoException("completed を指定してください");
        }
        return service.changeCompleted(id, request.completed()).orElseThrow(NotFoundException::new);
    }

    @DELETE
    @Path("/{id}")
    public void delete(@PathParam("id") long id) {
        if (!service.delete(id)) {
            throw new NotFoundException();
        }
    }
}
