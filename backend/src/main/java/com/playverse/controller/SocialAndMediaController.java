package com.playverse.controller;

import com.playverse.document.*;
import com.playverse.dto.response.ApiResponse;
import com.playverse.repository.*;
import com.playverse.security.UserPrincipal;
import com.playverse.service.AuthService;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/v1")
public class SocialAndMediaController {

    private final UserRepository userRepo;
    private final FriendRequestRepository friendReqRepo;
    private final FriendshipRepository friendshipRepo;
    private final ConversationRepository convRepo;
    private final MessageRepository msgRepo;
    private final NotificationRepository notifRepo;
    private final VideoRepository videoRepo;
    private final AstroArticleRepository astroRepo;
    private final SupportTicketRepository ticketRepo;
    private final AuthService authService;
    private final SimpMessagingTemplate messagingTemplate;

    public SocialAndMediaController(
        UserRepository userRepo,
        FriendRequestRepository friendReqRepo,
        FriendshipRepository friendshipRepo,
        ConversationRepository convRepo,
        MessageRepository msgRepo,
        NotificationRepository notifRepo,
        VideoRepository videoRepo,
        AstroArticleRepository astroRepo,
        SupportTicketRepository ticketRepo,
        AuthService authService,
        SimpMessagingTemplate messagingTemplate
    ) {
        this.userRepo = userRepo;
        this.friendReqRepo = friendReqRepo;
        this.friendshipRepo = friendshipRepo;
        this.convRepo = convRepo;
        this.msgRepo = msgRepo;
        this.notifRepo = notifRepo;
        this.videoRepo = videoRepo;
        this.astroRepo = astroRepo;
        this.ticketRepo = ticketRepo;
        this.authService = authService;
        this.messagingTemplate = messagingTemplate;
    }

    public record FriendReqPayload(String toUserId) {}
    public record StartConvPayload(String peerUserId) {}
    public record SendMsgPayload(String content) {}
    public record TicketPayload(String subject, String message) {}

    @GetMapping("/users/search")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> searchUsers(@RequestParam String q) {
        return ResponseEntity.ok(ApiResponse.ok(
            userRepo.findByUsernameContainingIgnoreCaseOrDisplayNameContainingIgnoreCase(q, q, PageRequest.of(0, 20))
                .getContent().stream().map(authService::sanitize).toList()
        ));
    }

    @GetMapping("/friends")
    public ResponseEntity<ApiResponse<List<Friendship>>> friends(@AuthenticationPrincipal UserPrincipal p) {
        return ResponseEntity.ok(ApiResponse.ok(friendshipRepo.findByUserAIdOrUserBId(p.getId(), p.getId())));
    }

    @PostMapping("/friends/request")
    public ResponseEntity<ApiResponse<FriendRequest>> sendRequest(@AuthenticationPrincipal UserPrincipal p, @RequestBody FriendReqPayload req) {
        FriendRequest fr = new FriendRequest();
        fr.setFromUserId(p.getId());
        fr.setToUserId(req.toUserId());
        fr.setCreatedAt(Instant.now());
        fr = friendReqRepo.save(fr);

        Notification n = new Notification();
        n.setUserId(req.toUserId());
        n.setTitle("New Friend Request");
        n.setBody(p.getUsername() + " sent you a friend request.");
        n.setType("FRIEND_REQUEST");
        n.setCreatedAt(Instant.now());
        notifRepo.save(n);
        return ResponseEntity.ok(ApiResponse.ok(fr));
    }

    @GetMapping("/conversations")
    public ResponseEntity<ApiResponse<List<Conversation>>> conversations(@AuthenticationPrincipal UserPrincipal p) {
        return ResponseEntity.ok(ApiResponse.ok(convRepo.findByParticipantIdsContainingOrderByLastMessageAtDesc(p.getId())));
    }

    @PostMapping("/conversations")
    public ResponseEntity<ApiResponse<Conversation>> startConversation(@AuthenticationPrincipal UserPrincipal p, @RequestBody StartConvPayload req) {
        Conversation c = new Conversation();
        c.setParticipantIds(List.of(p.getId(), req.peerUserId()));
        c.setLastMessageAt(Instant.now());
        return ResponseEntity.ok(ApiResponse.ok(convRepo.save(c)));
    }

    @GetMapping("/conversations/{id}/messages")
    public ResponseEntity<ApiResponse<List<Message>>> messages(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok(msgRepo.findByConversationIdOrderByCreatedAtAsc(id)));
    }

    @PostMapping("/conversations/{id}/messages")
    public ResponseEntity<ApiResponse<Message>> sendMessage(
        @PathVariable String id,
        @AuthenticationPrincipal UserPrincipal p,
        @RequestBody SendMsgPayload req
    ) {
        Conversation c = convRepo.findById(id).orElseThrow();
        Message m = new Message();
        m.setConversationId(id);
        m.setSenderId(p.getId());
        m.setContent(req.content());
        m.setCreatedAt(Instant.now());
        m = msgRepo.save(m);

        c.setLastMessageText(req.content());
        c.setLastMessageAt(Instant.now());
        convRepo.save(c);

        if (messagingTemplate != null) {
            for (String uid : c.getParticipantIds()) {
                messagingTemplate.convertAndSendToUser(uid, "/queue/messages", m);
            }
        }
        return ResponseEntity.ok(ApiResponse.ok(m));
    }

    @GetMapping("/notifications")
    public ResponseEntity<ApiResponse<List<Notification>>> notifications(@AuthenticationPrincipal UserPrincipal p) {
        return ResponseEntity.ok(ApiResponse.ok(notifRepo.findByUserIdOrderByCreatedAtDesc(p.getId())));
    }

    @GetMapping("/notifications/unread-count")
    public ResponseEntity<ApiResponse<Map<String, Long>>> unreadCount(@AuthenticationPrincipal UserPrincipal p) {
        return ResponseEntity.ok(ApiResponse.ok(Map.of("count", notifRepo.countByUserIdAndReadFalse(p.getId()))));
    }

    @GetMapping("/videos")
    public ResponseEntity<ApiResponse<List<Video>>> videos() {
        return ResponseEntity.ok(ApiResponse.ok(videoRepo.findAll()));
    }

    @GetMapping("/astro")
    public ResponseEntity<ApiResponse<List<AstroArticle>>> astro(@RequestParam(required = false) String sign) {
        if (sign != null && !sign.isBlank()) {
            return ResponseEntity.ok(ApiResponse.ok(astroRepo.findByZodiacSignIgnoreCase(sign)));
        }
        return ResponseEntity.ok(ApiResponse.ok(astroRepo.findAll()));
    }

    @PostMapping("/support/tickets")
    public ResponseEntity<ApiResponse<SupportTicket>> createTicket(@AuthenticationPrincipal UserPrincipal p, @RequestBody TicketPayload req) {
        SupportTicket t = new SupportTicket();
        t.setUserId(p.getId());
        t.setSubject(req.subject());
        t.setMessage(req.message());
        t.setCreatedAt(Instant.now());
        return ResponseEntity.ok(ApiResponse.ok(ticketRepo.save(t)));
    }
}
