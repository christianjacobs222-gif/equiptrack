package com.christian.equiptrack.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaController {

    @GetMapping({"/", "/equipment", "/reservations", "/checkouts", "/maintenance", "/reports", "/users"})
    public String forwardToApplication() {
        return "forward:/index.html";
    }
}
