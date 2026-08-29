package com.foodrescue.controller;

import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;
import lombok.Data;

@Controller
public class LocationController {

    @MessageMapping("/location/{taskId}")
    @SendTo("/topic/location/{taskId}")
    public LocationUpdate broadcastLocation(@DestinationVariable String taskId, LocationUpdate update) {
        return update;
    }

    @Data
    public static class LocationUpdate {
        private Double latitude;
        private Double longitude;
        private String volunteerEmail;
    }
}
