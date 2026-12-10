package com.DevPilot.Controller;

import com.DevPilot.DTO.ChatRequest;
import com.DevPilot.DTO.ChatResponse;
import com.DevPilot.Service.ChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import jakarta.validation.Valid;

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
}
