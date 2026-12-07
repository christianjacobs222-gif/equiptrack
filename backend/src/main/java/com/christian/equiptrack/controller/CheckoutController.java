package com.christian.equiptrack.controller;

import com.christian.equiptrack.dto.ApiDtos.CheckoutRequest;
import com.christian.equiptrack.dto.ApiDtos.CheckoutResponse;
import com.christian.equiptrack.dto.ApiDtos.ReturnRequest;
import com.christian.equiptrack.service.CheckoutService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/checkouts")
public class CheckoutController {

    private final CheckoutService checkoutService;

    public CheckoutController(CheckoutService checkoutService) {
        this.checkoutService = checkoutService;
    }

    @GetMapping
    public List<CheckoutResponse> list() {
        return checkoutService.list();
    }

    @PostMapping
    public ResponseEntity<CheckoutResponse> checkout(@Valid @RequestBody CheckoutRequest request) {
        CheckoutResponse created = checkoutService.checkout(request);
        return ResponseEntity.created(URI.create("/api/checkouts/" + created.id())).body(created);
    }

    @PostMapping("/{id}/return")
    public CheckoutResponse returnItem(@PathVariable Long id, @Valid @RequestBody ReturnRequest request) {
        return checkoutService.returnItem(id, request);
    }
}

