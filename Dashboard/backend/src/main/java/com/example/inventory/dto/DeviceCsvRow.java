package com.example.inventory.dto;

import lombok.Data;

@Data
public class DeviceCsvRow {

    private String name;
    private String ip;
    private String groupType;
    private String tags;
}