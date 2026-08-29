package com.foodrescue.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessageRequest {
    private Long senderId;
    private Long receiverId;
    private Long donationId;
    private String content;
}
