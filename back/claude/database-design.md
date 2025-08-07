# Database Design

## Overview

This document describes the database schema for the FreshBid agricultural auction platform based on the actual database schema found in the project documentation.

### Database Information
- **DBMS**: MySQL 8.0
- **Storage Engine**: InnoDB

### Design Principles
1. **Normalization**: Proper table relationships and data organization
2. **Integrity**: Foreign key constraints and data validation
3. **Performance**: Strategic indexing for query optimization
4. **Soft Delete**: Data preservation using is_deleted flags

## Database Schema

The following tables are documented based on the actual schema definition found in the project documentation:

### Table Overview

| Table | Purpose | Key Features |
|-------|---------|-------------|
| user | User management | Role-based authentication (ADMIN, CUSTOMER, SELLER) |
| product | Product catalog | Agricultural products with categories |
| product_category | Category hierarchy | Hierarchical product categorization |
| live | Live auction sessions | WebRTC-based live streaming |
| auction | Auction management | Product auctions with bidding |
| auction_history | Bidding history | Complete audit trail of all auction activities |
| order | Order processing | Post-auction order fulfillment |
| seller_qna | Q&A system | Communication between buyers and sellers |
| seller_review | Review system | Seller ratings and feedback |
| live_bookmark | Live bookmarks | User favorites for live auctions |
| seller_bookmark | Seller bookmarks | User favorites for sellers |

## Table Definitions

### User Management

#### `user` table
```sql
CREATE TABLE `user` (
    `id` bigint(20) NOT NULL,
    `username` varchar(100) NOT NULL,
    `password` varchar(100) NOT NULL,
    `role` enum('ADMIN', 'CUSTOMER', 'SELLER') NOT NULL,
    `nickname` varchar(100) NOT NULL,
    `email` varchar(100) NOT NULL,
    `profile_image` varchar(100) NULL,
    `phone_number` varchar(20) NULL,
    `introduction` text NULL,
    `account_number` varchar(100) NULL,
    `address` varchar(100) NULL,
    `created_at` datetime NOT NULL DEFAULT current_timestamp,
    `updated_at` datetime NOT NULL DEFAULT current_timestamp,
    `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
    PRIMARY KEY (`id`)
);
```

**Key Features:**
- Three-tier role system: ADMIN, CUSTOMER, SELLER
- Soft delete functionality with `is_deleted` flag
- Support for seller-specific fields (account_number, introduction)
- Profile customization with images and contact information

### Product Management

#### `product_category` table
```sql
CREATE TABLE `product_category` (
    `id` int(11) NOT NULL,
    `upper_id` int(11) NOT NULL,
    `name` varchar(20) NULL,
    `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
    PRIMARY KEY (`id`)
);
```

**Key Features:**
- Hierarchical category structure with `upper_id` relationships
- Soft delete functionality for category management

#### `product` table
```sql
CREATE TABLE `product` (
    `id` bigint(20) NOT NULL,
    `user_id` bigint(20) NOT NULL,
    `category_id` int(11) NOT NULL,
    `name` varchar(100) NOT NULL,
    `origin` varchar(100) NOT NULL DEFAULT "",
    `weight` DECIMAL(10,3) NOT NULL DEFAULT 1,
    `repr_img_src` varchar(100) NULL,
    `description` text(65535) NOT NULL DEFAULT "",
    `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
    PRIMARY KEY (`id`)
);
```

**Key Features:**
- Agricultural product information management
- Product weight tracking with decimal precision
- Origin tracking for agricultural products
- Representative images and detailed descriptions

### Auction System

#### `live` table
```sql
CREATE TABLE `live` (
    `id` bigint(20) NOT NULL,
    `title` varchar(100) NOT NULL,
    `start_date` datetime NOT NULL,
    `end_date` datetime NOT NULL,
    PRIMARY KEY (`id`)
);
```

**Key Features:**
- Live auction session management
- Scheduled streaming with start/end times

#### `auction` table
```sql
CREATE TABLE `auction` (
    `id` bigint(20) NOT NULL,
    `product_id` bigint(20) NOT NULL,
    `live_id` bigint(20) NOT NULL,
    `start_price` bigint(20) NOT NULL,
    `status` ENUM('진행중','종료','유찰') NOT NULL,
    `amount` int(11) NOT NULL DEFAULT 1,
    PRIMARY KEY (`id`)
);
```

**Key Features:**
- Links products to live auction sessions
- Multiple auction statuses: 진행중 (In Progress), 종료 (Ended), 유찰 (No Bid)
- Quantity management with amount field

#### `auction_history` table
```sql
CREATE TABLE `auction_history` (
    `id` BigInt(20) NOT NULL,
    `ac_id` bigint(20) NOT NULL,
    `buy_id` bigint(20) NOT NULL,
    `action` ENUM('입찰','낙찰', '포기', '결제완료') NOT NULL,
    `action_time` DATETIME NOT NULL,
    `price` int(11) NOT NULL DEFAULT 0,
    PRIMARY KEY (`id`)
);
```

**Key Features:**
- Complete audit trail of all auction activities
- Action types: 입찰 (Bid), 낙찰 (Win), 포기 (Give Up), 결제완료 (Payment Complete)
- Detailed price and timing information for all actions

### Order Management

#### `order` table
```sql
CREATE TABLE `order` (
    `id` BigInt(20) NOT NULL,
    `ac_history_id` BigInt(20) NOT NULL,
    `status` ENUM('결제완료', '배송중', '완료', '취소') NOT NULL,
    `created_time` DATETIME NOT NULL,
    PRIMARY KEY (`id`)
);
```

**Key Features:**
- Links to auction history for successful bids
- Order lifecycle tracking: 결제완료 (Payment Complete), 배송중 (Shipping), 완료 (Complete), 취소 (Cancelled)
- Creation timestamp for order processing

### Communication System

#### `seller_qna` table
```sql
CREATE TABLE `seller_qna` (
    `id` bigint(20) NOT NULL,
    `seller_id` bigint(20) NOT NULL,
    `writer_id` bigint(20) NOT NULL,
    `super_id` bigint(20) NULL,
    `content` text(65535) NOT NULL DEFAULT "",
    `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
    PRIMARY KEY (`id`)
);
```

**Key Features:**
- Q&A system between buyers and sellers
- Hierarchical conversations using `super_id` for threaded discussions
- Soft delete functionality for content management

#### `seller_review` table
```sql
CREATE TABLE `seller_review` (
    `id` bigint(20) NOT NULL,
    `super_id` bigint(20) NOT NULL,
    `user_id` bigint(20) NOT NULL,
    `product_id` bigint(20) NOT NULL,
    `content` text(65535) NOT NULL DEFAULT "",
    `rate` tinyint(1) NOT NULL,
    `review_image` varchar(100) NULL,
    `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
    PRIMARY KEY (`id`)
);
```

**Key Features:**
- User reviews and ratings for sellers
- Rating system with numerical scores
- Optional review images
- Hierarchical review system with `super_id`

### Bookmark System

#### `live_bookmark` table
```sql
CREATE TABLE `live_bookmark` (
    `user_id` bigint(20) NOT NULL,
    `live_id` bigint(20) NOT NULL,
    PRIMARY KEY (`user_id`, `live_id`)
);
```

#### `seller_bookmark` table
```sql
CREATE TABLE `seller_bookmark` (
    `user_id` bigint(20) NOT NULL,
    `seller_id` bigint(20) NOT NULL,
    PRIMARY KEY (`user_id`)
);
```

**Key Features:**
- Bookmark functionality for live auctions and favorite sellers
- Many-to-many relationships between users and their favorites
- Composite primary keys for efficient lookups

## Foreign Key Relationships

The documented foreign key constraints ensure referential integrity:

```sql
-- Live bookmark relationships
ALTER TABLE `live_bookmark` ADD CONSTRAINT `FK_user_TO_live_bookmark_1` 
FOREIGN KEY (`user_id`) REFERENCES `user` (`id`);

ALTER TABLE `live_bookmark` ADD CONSTRAINT `FK_live_TO_live_bookmark_1` 
FOREIGN KEY (`live_id`) REFERENCES `live` (`id`);

-- Seller bookmark relationship
ALTER TABLE `seller_bookmark` ADD CONSTRAINT `FK_user_TO_seller_bookmark_1` 
FOREIGN KEY (`user_id`) REFERENCES `user` (`id`);
```

## Entity Relationships

### Key Relationships

1. **User → Product**: One-to-many (sellers can have multiple products)
2. **Product → Category**: Many-to-one (products belong to categories)
3. **Product → Auction**: One-to-many (products can have multiple auctions)
4. **Live → Auction**: One-to-many (live sessions can have multiple auctions)
5. **Auction → Auction History**: One-to-many (auctions have multiple bid events)
6. **Auction History → Order**: One-to-one (successful bids create orders)
7. **User → Reviews**: One-to-many (users can write multiple reviews)
8. **User → QnA**: One-to-many (users can ask/answer multiple questions)
9. **User → Bookmarks**: Many-to-many (users can bookmark multiple items)

### Data Flow

```
User → Product → Auction → Live Session
                     ↓
              Auction History
                     ↓
                  Order
```

## Data Types and Constraints

### Common Patterns

- **IDs**: `bigint(20)` for scalability
- **Timestamps**: `datetime` with `CURRENT_TIMESTAMP` default
- **Soft Deletes**: `is_deleted tinyint(1) DEFAULT 0`
- **Text Content**: `text(65535)` for descriptions and content
- **Images**: `varchar(100)` for file paths
- **Enums**: Used for status fields with predefined values

### Business Rules

1. **User Roles**: Enforced at application level with database enum constraints
2. **Auction Status**: Progressive states managed through enum values
3. **Order Lifecycle**: Status progression from payment to completion
4. **Soft Deletes**: Maintains data integrity while allowing logical deletion
5. **Hierarchical Categories**: Self-referencing structure for flexible categorization

## Performance Considerations

### Recommended Indexes

```sql
-- User lookup indexes
CREATE INDEX idx_user_email ON user(email);
CREATE INDEX idx_user_username ON user(username);
CREATE INDEX idx_user_role ON user(role);

-- Product search indexes
CREATE INDEX idx_product_category ON product(category_id);
CREATE INDEX idx_product_user ON product(user_id);
CREATE INDEX idx_product_created ON product(created_at);

-- Auction performance indexes
CREATE INDEX idx_auction_live ON auction(live_id);
CREATE INDEX idx_auction_product ON auction(product_id);
CREATE INDEX idx_auction_status ON auction(status);

-- Auction history indexes
CREATE INDEX idx_auction_history_auction ON auction_history(ac_id);
CREATE INDEX idx_auction_history_user ON auction_history(buy_id);
CREATE INDEX idx_auction_history_time ON auction_history(action_time);

-- Live auction indexes
CREATE INDEX idx_live_start_date ON live(start_date);
CREATE INDEX idx_live_end_date ON live(end_date);
```

### Query Optimization

- Use composite indexes for frequently queried field combinations
- Consider partitioning for `auction_history` table due to high volume
- Implement proper caching for category hierarchies
- Use connection pooling for real-time auction operations

## Data Integrity

### Constraints

- All foreign key relationships enforce referential integrity
- Enum constraints ensure valid status values
- NOT NULL constraints on critical fields
- Default values prevent null insertion issues

### Best Practices

- Regular backup strategy for auction data
- Transaction management for bid processing
- Audit trail through auction_history table
- Soft delete pattern preserves historical data

---

*This database design document is based on the actual schema definition found in the FreshBid project documentation. All table structures and relationships are derived from the referenced source materials.*