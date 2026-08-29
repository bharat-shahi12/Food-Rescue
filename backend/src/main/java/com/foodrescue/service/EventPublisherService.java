package com.foodrescue.service;

import com.foodrescue.dto.RealtimeEvent;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class EventPublisherService {

    private final SimpMessagingTemplate messagingTemplate;

    @Autowired
    public EventPublisherService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    /**
     * Publishes a realtime event to the specified topic destination.
     * @param destination e.g. "/topic/donations" or "/topic/events"
     * @param type e.g. "DONATION_CREATED"
     * @param referenceId the relevant ID (donationId, etc)
     * @param payload the data to send
     */
    public void publishEvent(String destination, String type, Long referenceId, Object payload) {
        RealtimeEvent event = RealtimeEvent.builder()
                .eventId(UUID.randomUUID().toString())
                .type(type)
                .timestamp(LocalDateTime.now())
                .referenceId(referenceId)
                .data(payload)
                .build();
        
        messagingTemplate.convertAndSend(destination, event);
    }
}
