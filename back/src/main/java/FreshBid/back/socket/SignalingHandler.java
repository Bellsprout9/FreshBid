package FreshBid.back.socket;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.JsonObject;
import lombok.extern.slf4j.Slf4j;
import org.kurento.client.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
public class SignalingHandler extends TextWebSocketHandler {

    private static final Gson gson = new GsonBuilder().create();

    @Autowired
    private KurentoClient kurento;

    // roomId → liveRoom 매핑
    private final ConcurrentHashMap<Long, LiveRoom> rooms = new ConcurrentHashMap<>();

    @Override
    public void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        JsonObject jsonMessage = gson.fromJson(message.getPayload(), JsonObject.class);
        log.info("Incoming message from session '{}': {}", session.getId(), jsonMessage);

        String type = jsonMessage.get("type").getAsString();
        Long roomId = jsonMessage.get("roomId").getAsLong(); // 방 번호 받기

        switch (type) {
            case "host":
                startHost(session, roomId, jsonMessage);
                break;
            case "participant":
                startParticipant(session, roomId, jsonMessage);
                break;
            case "onIceCandidate":
                JsonObject candidate = jsonMessage.getAsJsonObject("candidate");
                onIceCandidate(session, roomId, candidate);
                break;
            case "stop":
                stop(session, roomId);
                break;
            default:
                log.warn("Unknown message type: {}", type);
                break;
        }
    }

    /**
     * 경매 주최자(호스트) 시작
     */
    private void startHost(WebSocketSession session, Long liveId, JsonObject jsonMessage) throws IOException {
        LiveRoom live = rooms.get(liveId);

        if (live == null) {
            MediaPipeline pipeline = kurento.createMediaPipeline();
            live = new LiveRoom(liveId, pipeline);
            rooms.put(liveId, live);
        }

        WebRtcEndpoint hostEndpoint = new WebRtcEndpoint.Builder(live.getPipeline()).build();

        hostEndpoint.addIceCandidateFoundListener(event -> sendIceCandidate(session, event));

        UserSession hostSession = new UserSession(session, hostEndpoint);
        live.setHostSession(hostSession);

        // SDP Offer 처리
        String sdpOffer = jsonMessage.get("sdpOffer").getAsString();
        String sdpAnswer = hostEndpoint.processOffer(sdpOffer);

        JsonObject response = new JsonObject();
        response.addProperty("type", "startResponse");
        response.addProperty("sdpAnswer", sdpAnswer);
        sendMessage(session, response);

        hostEndpoint.gatherCandidates();

        log.info("Host started in room {}: {}", liveId, session.getId());
    }

    /**
     * 참가자 시작
     */
    private void startParticipant(WebSocketSession session, Long roomId, JsonObject jsonMessage) throws IOException {
        LiveRoom liveRoom = rooms.get(roomId);

        if (liveRoom == null || liveRoom.getHostSession() == null) {
            log.warn("No host available in room {}", roomId);
            JsonObject response = new JsonObject();
            response.addProperty("type", "error");
            response.addProperty("message", "No host available");
            sendMessage(session, response);
            return;
        }

        WebRtcEndpoint participantEndpoint = new WebRtcEndpoint.Builder(liveRoom.getPipeline()).build();
        participantEndpoint.addIceCandidateFoundListener(event -> sendIceCandidate(session, event));

        // 참가자 ↔ 호스트 연결
        participantEndpoint.connect(liveRoom.getHostSession().getWebRtcEndpoint());
        liveRoom.getHostSession().getWebRtcEndpoint().connect(participantEndpoint);

        UserSession participant = new UserSession(session, participantEndpoint);
        liveRoom.addParticipant(participant);

        // SDP 처리
        String sdpOffer = jsonMessage.get("sdpOffer").getAsString();
        String sdpAnswer = participantEndpoint.processOffer(sdpOffer);

        JsonObject response = new JsonObject();
        response.addProperty("type", "startResponse");
        response.addProperty("sdpAnswer", sdpAnswer);
        sendMessage(session, response);

        participantEndpoint.gatherCandidates();

        log.info("Participant {} joined room {}", session.getId(), roomId);
    }

    /**
     * ICE Candidate 처리
     */
    private void onIceCandidate(WebSocketSession session, Long roomId, JsonObject candidateJson) {
        LiveRoom liveRoom = rooms.get(roomId);
        if (liveRoom == null) return;

        IceCandidate candidate = new IceCandidate(
                candidateJson.get("candidate").getAsString(),
                candidateJson.get("sdpMid").getAsString(),
                candidateJson.get("sdpMLineIndex").getAsInt()
        );

        UserSession user = (liveRoom.getHostSession() != null && liveRoom.getHostSession().getSession().equals(session))
                ? liveRoom.getHostSession()
                : liveRoom.getParticipants().get(session.getId());

        if (user != null) {
            user.addCandidate(candidate);
        } else {
            log.warn("User not found in room {} for ICE candidate: {}", roomId, session.getId());
        }
    }

    /**
     * 연결 종료 처리
     */
    private void stop(WebSocketSession session, Long roomId) {
        LiveRoom liveRoom = rooms.get(roomId);
        if (liveRoom == null) return;

        if (liveRoom.getHostSession() != null && liveRoom.getHostSession().getSession().equals(session)) {
            log.info("Host left, removing room {}", roomId);
            liveRoom.release();
            rooms.remove(roomId);
        } else {
            liveRoom.removeParticipant(session.getId());
            log.info("Participant {} left room {}", session.getId(), roomId);
        }
    }

    private void sendIceCandidate(WebSocketSession session, IceCandidateFoundEvent event) {
        if (!session.isOpen()) {
            log.warn("Skipping ICE candidate because session is closed");
            return;
        }
        JsonObject response = new JsonObject();
        response.addProperty("type", "iceCandidate");
        JsonObject candidate = new JsonObject();
        candidate.addProperty("candidate", event.getCandidate().getCandidate());
        candidate.addProperty("sdpMid", event.getCandidate().getSdpMid());
        candidate.addProperty("sdpMLineIndex", event.getCandidate().getSdpMLineIndex());
        response.add("candidate", candidate);
        sendMessage(session, response);
    }

    private void sendMessage(WebSocketSession session, JsonObject message) {
        try {
            if (session.isOpen()) {
                synchronized (session) { // 동기화로 동시에 write 방지
                    session.sendMessage(new TextMessage(message.toString()));
                }
            } else {
                log.warn("❌ WebSocket session already closed, skipping message");
            }
        } catch (IOException e) {
            log.error("Error sending message", e);
        }
    }
}