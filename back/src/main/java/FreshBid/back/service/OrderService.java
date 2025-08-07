package FreshBid.back.service;

import FreshBid.back.dto.Order.OrderDetailResponseDto;
import FreshBid.back.dto.Order.OrderResponseDto;
import FreshBid.back.dto.Order.OrderUpdateRequestDto;
import FreshBid.back.entity.AuctionHistory;
import FreshBid.back.entity.Order;
import FreshBid.back.entity.User;
import java.util.List;

public interface OrderService {

    boolean createOrder(AuctionHistory auctionHistory);

    OrderResponseDto updateOrderStatus(User user, OrderUpdateRequestDto orderUpdateRequestDto);

    OrderDetailResponseDto getOrderById(User currentUser, Long orderId);

    List<OrderResponseDto> getOrdersByUser(User currentUser);

    List<OrderResponseDto> getOrdersBySellerId(Long sellerId);

    List<OrderResponseDto> getOrdersByCustomerId(Long customerId);

    List<OrderResponseDto> getOrdersByAuctionId(Long auctionId);

    boolean processNextBidder(Long auctionId);

    boolean sendEmail(User user, Order order);
}
