package com.DevPilot;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.util.TimeZone;


@SpringBootApplication
    class Main {

        public static void main(String[] args) {
            TimeZone.setDefault(TimeZone.getTimeZone("Asia/Kolkata"));
            SpringApplication.run(Main.class, args);
        }
    }
