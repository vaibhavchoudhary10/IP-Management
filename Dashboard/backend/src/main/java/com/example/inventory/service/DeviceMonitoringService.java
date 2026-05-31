package com.example.inventory.service;

import com.example.inventory.entity.Device;
import com.example.inventory.repository.DeviceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.net.InetAddress;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DeviceMonitoringService {

    private final DeviceRepository deviceRepository;

    @Scheduled(fixedRate = 30000)
    public void monitorDevices() {

        List<Device> devices =
                deviceRepository.findByIsDeletedFalse();

        for (Device device : devices) {

            try {

                InetAddress inet =
                        InetAddress.getByName(device.getIp());

                boolean reachable =
                        inet.isReachable(3000);

                if (reachable) {
                    device.setStatus("ONLINE");
                } else {
                    device.setStatus("OFFLINE");
                }

            } catch (Exception e) {

                device.setStatus("OFFLINE");
            }

            deviceRepository.save(device);
        }
    }
}