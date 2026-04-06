package com.jobportal.arp.controller;

import com.jobportal.arp.model.User;
import com.jobportal.arp.service.AuthService;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
public class AuthController {

    public static final String SESSION_USER = "user";

    @Autowired
    private AuthService authService;

    @GetMapping("/")
    public String home() {
        return "index";
    }

    @GetMapping("/index")
    public String indexPage() {
        return "index";
    }

    @GetMapping("/login")
    public String showLoginPage() {
        return "login";
    }

    @GetMapping("/register")
    public String showRegisterPage() {
        return "register";
    }

    @PostMapping("/register/seeker")
    public String processSeekerRegistration(
            @RequestParam String firstName,
            @RequestParam String lastName,
            @RequestParam String email,
            @RequestParam String phone,
            @RequestParam(required = false) String category,
            @RequestParam String password,
            @RequestParam String confirmPassword,
            RedirectAttributes redirectAttributes) {
        try {
            authService.registerSeeker(
                    firstName, lastName, email, phone, category, password, confirmPassword);
            redirectAttributes.addFlashAttribute(
                    "successMessage",
                    "Registration successful! Please log in with your credentials.");
            return "redirect:/login";
        } catch (RuntimeException e) {
            redirectAttributes.addFlashAttribute("errorMessage", e.getMessage());
            return "redirect:/register";
        }
    }

    @PostMapping("/register/company")
    public String processCompanyRegistration(
            @RequestParam String companyName,
            @RequestParam(required = false) String industry,
            @RequestParam String contactName,
            @RequestParam String phone,
            @RequestParam String email,
            @RequestParam(required = false) String location,
            @RequestParam String password,
            @RequestParam String confirmPassword,
            RedirectAttributes redirectAttributes) {
        try {
            authService.registerCompany(
                    companyName,
                    industry,
                    contactName,
                    phone,
                    email,
                    location,
                    password,
                    confirmPassword);
            redirectAttributes.addFlashAttribute(
                    "successMessage",
                    "Registration successful! Please log in with your credentials.");
            return "redirect:/login";
        } catch (RuntimeException e) {
            redirectAttributes.addFlashAttribute("errorMessage", e.getMessage());
            return "redirect:/register";
        }
    }

    @PostMapping("/login")
    public String processLogin(
            @RequestParam("email") String email,
            @RequestParam("password") String password,
            HttpSession session,
            RedirectAttributes redirectAttributes) {
        try {
            User user = authService.authenticateUser(email, password);
            session.setAttribute(SESSION_USER, user);
            return "redirect:/index";
        } catch (RuntimeException e) {
            redirectAttributes.addFlashAttribute(
                    "errorMessage", "Invalid email or password. Please try again.");
            return "redirect:/login";
        }
    }

    @PostMapping("/logout")
    public String processLogout(HttpSession session, RedirectAttributes redirectAttributes) {
        session.invalidate();
        redirectAttributes.addFlashAttribute("successMessage", "You have been logged out successfully.");
        return "redirect:/login";
    }
}
