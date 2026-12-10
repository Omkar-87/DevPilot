package com.DevPilot.Controller;

import com.DevPilot.DTO.ChatRequest;
import com.DevPilot.DTO.ChatResponse;
import com.DevPilot.Service.ChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import jakarta.validation.Valid;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.atomic.AtomicReference;
import reactor.core.Disposable;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;

    @PostMapping("/ask")
    public ChatResponse askQuestion(
            @Valid @RequestBody ChatRequest request
    ) {
        return chatService.ask(request);
    }

    @PostMapping(value = "/ask/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamAnswer(@Valid @RequestBody ChatRequest request) {
        ChatService.ChatStream chatStream = chatService.stream(request);
        SseEmitter emitter = new SseEmitter(180_000L);
        AtomicReference<Disposable> subscription = new AtomicReference<>();
        emitter.onTimeout(() -> {
            Disposable current = subscription.get();
            if (current != null) current.dispose();
            emitter.complete();
        });
        emitter.onCompletion(() -> {
            Disposable current = subscription.get();
            if (current != null) current.dispose();
        });
        subscription.set(chatStream.tokens().subscribe(
                token -> send(emitter, "token", Map.of("text", token)),
                error -> {
                    send(emitter, "error", "The answer could not be completed. Please try again.");
                    emitter.completeWithError(error);
                },
                () -> {
                    send(emitter, "sources", chatStream.sources());
                    send(emitter, "done", "[DONE]");
                    emitter.complete();
                }
        ));
        return emitter;
    }

    private void send(SseEmitter emitter, String event, Object data) {
        try {
            emitter.send(SseEmitter.event().name(event).data(data));
        } catch (IOException exception) {
            emitter.completeWithError(exception);
        }
    }
}
