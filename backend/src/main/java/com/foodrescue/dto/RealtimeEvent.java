package com.foodrescue.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RealtimeEvent {
    private String eventId;
    private String type;
    private LocalDateTime timestamp;
    private Long referenceId; // e.g. donationId or claimId or taskId
    private Object data;
}
