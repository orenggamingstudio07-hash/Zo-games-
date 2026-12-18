package com.playverse.security;

import com.playverse.document.User;
import com.playverse.enums.Role;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.security.Principal;
import java.util.Collection;
import java.util.List;

public class UserPrincipal implements UserDetails, Principal {
    private final String id;
    private final String playerId;
    private final String username;
    private final Role role;
    private final boolean active;

    public UserPrincipal(User u) {
        this.id = u.getId();
        this.playerId = u.getPlayerId();
        this.username = u.getUsername();
        this.role = u.getRole();
        this.active = "ACTIVE".equalsIgnoreCase(u.getStatus());
    }

    public String getId() { return id; }
    public String getPlayerId() { return playerId; }
    public Role getRole() { return role; }
    @Override public String getName() { return id; }
    @Override public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }
    @Override public String getPassword() { return ""; }
    @Override public String getUsername() { return username; }
    @Override public boolean isAccountNonExpired() { return true; }
    @Override public boolean isAccountNonLocked() { return active; }
    @Override public boolean isCredentialsNonExpired() { return true; }
    @Override public boolean isEnabled() { return active; }
}
