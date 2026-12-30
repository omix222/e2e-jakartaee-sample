package com.example.todo;

import jakarta.json.bind.JsonbException;
import jakarta.ws.rs.ProcessingException;
import jakarta.ws.rs.ext.Provider;
import jakarta.ws.rs.ext.ReaderInterceptor;
import jakarta.ws.rs.ext.ReaderInterceptorContext;
import java.io.IOException;

/** 空や壊れたJSONの本文を、サーバーの障害（500）ではなく入力エラー（400）として扱う。 */
@Provider
public class InvalidJsonInterceptor implements ReaderInterceptor {

    @Override
    public Object aroundReadFrom(ReaderInterceptorContext context) throws IOException {
        try {
            return context.proceed();
        } catch (ProcessingException | JsonbException e) {
            throw new InvalidTodoException("リクエストの形式が正しくありません");
        }
    }
}
