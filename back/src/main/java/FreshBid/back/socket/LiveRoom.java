package FreshBid.back.socket;

import lombok.Getter;
import org.kurento.client.MediaPipeline;

import java.util.concurrent.ConcurrentHashMap;

@Getter
public class LiveRoom {
    private final Long liveId;
    private final MediaPipeline pipeline;
    private UserSession hostSession;
    private final ConcurrentHashMap<String, UserSession> participants = new ConcurrentHashMap<>();

    public LiveRoom(Long liveId, MediaPipeline pipeline) {
        this.liveId = liveId;
        this.pipeline = pipeline;
    }
    public void setHostSession(UserSession hostSession) {
        this.hostSession = hostSession;
    }

    public void addParticipant(UserSession participant) {
        participants.put(participant.getSession().getId(), participant);
    }

    public void removeParticipant(String sessionId) {
        UserSession p = participants.remove(sessionId);
        if (p != null) p.release();
    }

    public void release() {
        if (hostSession != null) hostSession.release();
        participants.values().forEach(UserSession::release);
        participants.clear();
        pipeline.release();
    }
}
