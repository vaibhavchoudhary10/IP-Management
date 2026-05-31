package com.example.inventory.service;

import com.example.inventory.entity.Device;
import com.example.inventory.repository.DeviceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DeviceService {

    private final DeviceRepository deviceRepository;

    public List<Device> getAllDevices() {
        return deviceRepository.findByIsDeletedFalse();
    }

    public Device createDevice(Device device) {
        return deviceRepository.save(device);
    }

    public Device updateDevice(Long id, Device updatedDevice) {

        Device device = deviceRepository.findById(id)
                .orElseThrow();

        device.setName(updatedDevice.getName());
        device.setIp(updatedDevice.getIp());
        device.setGroupType(updatedDevice.getGroupType());
        device.setTags(updatedDevice.getTags());

        return deviceRepository.save(device);
    }

    public void softDeleteDevice(Long id) {

        Device device = deviceRepository.findById(id)
                .orElseThrow();

        device.setIsDeleted(true);

        deviceRepository.save(device);
    }

    public void bulkUpload(List<Device> devices) {
        deviceRepository.saveAll(devices);
    }
}