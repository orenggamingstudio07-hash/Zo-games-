package com.knifehit.controller;

import com.knifehit.entity.Level;
import com.knifehit.entity.User;
import com.knifehit.entity.World;
import com.knifehit.service.AdminService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    public record StatusRequest(boolean active) {}
    public record GrantCoinsRequest(long amount, String reason) {}

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard() { return adminService.getDashboard(); }

    @GetMapping("/users")
    public List<User> users() { return adminService.getUsers(); }

    @PatchMapping("/users/{userId}/status")
    public User toggleUser(@PathVariable String userId, @RequestBody StatusRequest req) {
        return adminService.toggleUser(userId, req.active());
    }

    @PostMapping("/users/{userId}/grant-coins")
    public User grantCoins(@PathVariable String userId, @RequestBody GrantCoinsRequest req) {
        return adminService.grantCoins(userId, req.amount(), req.reason());
    }

    @GetMapping("/worlds")
    public List<World> worlds() { return adminService.getWorlds(); }

    @PostMapping("/worlds")
    public World saveWorld(@RequestBody World world) { return adminService.saveWorld(world); }

    @GetMapping("/levels")
    public List<Level> levels() { return adminService.getLevels(); }

    @PostMapping("/levels")
    public Level createLevel(@RequestBody Level level) { return adminService.saveLevel(level); }

    @PutMapping("/levels/{levelId}")
    public Level updateLevel(@PathVariable String levelId, @RequestBody Level level) {
        level.setId(levelId);
        return adminService.saveLevel(level);
    }

    @DeleteMapping("/levels/{levelId}")
    public Map<String, String> deleteLevel(@PathVariable String levelId) {
        adminService.deleteLevel(levelId);
        return Map.of("status", "deleted");
    }
}
