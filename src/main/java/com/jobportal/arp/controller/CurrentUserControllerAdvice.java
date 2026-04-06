package com.jobportal.arp.controller;

import com.jobportal.arp.model.User;
import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ModelAttribute;

/**
 * Makes the logged-in user available as {@code currentUser} in all templates (Thymeleaf 3.1+ no longer
 * exposes {@code #session} by default).
 */
@ControllerAdvice
public class CurrentUserControllerAdvice {

    @ModelAttribute("currentUser")
    public User currentUser(HttpSession session) {
        Object o = session.getAttribute(AuthController.SESSION_USER);
        if (o instanceof User user) {
            return user;
        }
        return null;
    }
}
