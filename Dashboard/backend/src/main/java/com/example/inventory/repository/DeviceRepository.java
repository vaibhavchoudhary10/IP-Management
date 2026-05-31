package com.example.inventory.repository;

import com.example.inventory.entity.Device;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface DeviceRepository extends JpaRepository<Device, Long> {
    List<Device> findByIsDeletedFalse();

}