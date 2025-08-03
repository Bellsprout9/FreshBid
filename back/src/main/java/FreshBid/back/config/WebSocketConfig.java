package FreshBid.back.config;

import FreshBid.back.socket.BidHandler;
import FreshBid.back.socket.SignalingHandler;
import org.kurento.client.KurentoClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;
import org.springframework.web.socket.server.standard.ServletServerContainerFactoryBean;

@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {

    @Value("${socket.server.address}")
    private String address;

    @Value("${socket.server.port}")
    private String port;

    @Bean
    public SignalingHandler signalingHandler() {
        return new SignalingHandler();
    }

    @Bean
    public BidHandler bidHandler() {
        return new BidHandler();
    }

    @Bean
    public KurentoClient kurentoClient() {
        return KurentoClient.create("ws://i13a305.p.ssafy.io:8888/kurento");
    }

//    @Bean
//    public ServletServerContainerFactoryBean createServletServerContainerFactoryBean() {
//        ServletServerContainerFactoryBean container = new ServletServerContainerFactoryBean();
//        container.setMaxTextMessageBufferSize(32768);
//        return container;
//    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(signalingHandler(), "/call")
            .setAllowedOrigins("*");
        registry.addHandler(bidHandler(), "/ws/bid")
            .setAllowedOrigins("*");
    }
}
