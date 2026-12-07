package com.christian.equiptrack.controller;

import com.christian.equiptrack.dto.ApiDtos.MaintenanceRequest;
import com.christian.equiptrack.dto.ApiDtos.MaintenanceResponse;
import com.christian.equiptrack.service.MaintenanceService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/maintenance")
@PreAuthorize("hasRole('ADMIN')")
public class MaintenanceController {

    private final MaintenanceService maintenanceService;

    public MaintenanceController(MaintenanceService maintenanceService) {
        this.maintenanceService = maintenanceService;
    }

    @GetMapping
    public List<MaintenanceResponse> list(@RequestParam(required = false) Long equipmentId) {
        return maintenanceService.list(equipmentId);
    }

    @PostMapping
    public ResponseEntity<MaintenanceResponse> create(@Valid @RequestBody MaintenanceRequest request) {
        MaintenanceResponse created = maintenanceService.create(request);
        return ResponseEntity.created(URI.create("/api/maintenance/" + created.id())).body(created);
    }
}

