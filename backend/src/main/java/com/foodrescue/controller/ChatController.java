package com.foodrescue.controller;

import com.foodrescue.dto.ChatMessageRequest;
import com.foodrescue.entity.ChatMessage;
import com.foodrescue.repository.ChatMessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(origins = "*")
public class ChatController {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    @MessageMapping("/chat")
    public void processMessage(@Payload ChatMessageRequest request) {
        // Save to DB
        ChatMessage chatMessage = ChatMessage.builder()
                .senderId(request.getSenderId())
                .receiverId(request.getReceiverId())
                .content(request.getContent())
                .donationId(request.getDonationId())
                .build();
        
        ChatMessage savedMsg = chatMessageRepository.save(chatMessage);

        // Send to receiver
        messagingTemplate.convertAndSend("/topic/messages/" + request.getReceiverId(), savedMsg);
        // Also send back to sender so they can see their own message confirmed
        messagingTemplate.convertAndSend("/topic/messages/" + request.getSenderId(), savedMsg);
    }

    @GetMapping("/api/chat/history/{donationId}")
    public ResponseEntity<List<ChatMessage>> getChatHistory(@PathVariable Long donationId) {
        return ResponseEntity.ok(chatMessageRepository.findByDonationIdOrderByTimestampAsc(donationId));
    }
}
