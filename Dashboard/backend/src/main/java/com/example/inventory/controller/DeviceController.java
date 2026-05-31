package com.example.inventory.controller;

import com.example.inventory.entity.Device;
import com.example.inventory.service.DeviceService;
import com.opencsv.CSVReader;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/devices")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class DeviceController {

    private final DeviceService deviceService;

    @GetMapping
    public List<Device> getAllDevices() {
        return deviceService.getAllDevices();
    }

    @PostMapping
    public Device createDevice(@RequestBody Device device) {
        return deviceService.createDevice(device);
    }

    @PutMapping("/{id}")
    public Device updateDevice(
            @PathVariable Long id,
            @RequestBody Device device) {
        return deviceService.updateDevice(id, device);
    }

    @DeleteMapping("/{id}")
    public void deleteDevice(@PathVariable Long id) {
        deviceService.softDeleteDevice(id);
    }

    @PostMapping("/upload")
    public ResponseEntity<String> uploadCsv(
            @RequestParam("file") MultipartFile file) {

        try (
                BufferedReader reader = new BufferedReader(
                        new InputStreamReader(file.getInputStream()));

                CSVReader csvReader = new CSVReader(reader)) {

            List<String[]> rows = csvReader.readAll();

            List<Device> devices = new ArrayList<>();

            for (int i = 1; i < rows.size(); i++) {

                String[] row = rows.get(i);

                Device device = new Device();

                if (row.length != 4) {
                    throw new IllegalArgumentException(
                            "Invalid CSV format at row " + (i + 1));
                }

                device.setName(row[0]);
                device.setIp(row[1]);
                device.setGroupType(row[2]);
                device.setTags(row[3]);

                devices.add(device);
            }

            deviceService.bulkUpload(devices);

            return ResponseEntity.ok("Upload successful");

        } catch (Exception e) {

            return ResponseEntity.badRequest()
                    .body("Upload failed: " + e.getMessage());
        }
    }
}