package com.example.inventory;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class inventoryApplication {

	public static void main(String[] args) {
		SpringApplication.run(inventoryApplication.class, args);
	}

}
