package com.christian.equiptrack.controller;

import com.christian.equiptrack.dto.ApiDtos.ReportResponse;
import com.christian.equiptrack.service.ReportService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reports")
@PreAuthorize("hasRole('ADMIN')")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping
    public ReportResponse generate(@RequestParam(defaultValue = "equipment") String type) {
        return reportService.generate(type);
    }
}

