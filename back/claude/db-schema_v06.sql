DROP DATABASE IF EXISTS `freshbid`;
CREATE DATABASE `freshbid`;
use freshbid;

CREATE TABLE `auction_history` (
	`id`	bigint(20)	NOT NULL AUTO_INCREMENT PRIMARY KEY,
	`ac_id`	bigint(20)	NOT NULL,
	`buy_id`	bigint(20)	NOT NULL,
	`action`	ENUM('입찰','낙찰', '포기',  '결제완료')	NOT NULL,
	`action_time`	DATETIME	NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`price`	bigint(20)	NOT NULL	DEFAULT 0
);

CREATE TABLE `auction` (
	`id`	bigint(20)	NOT NULL AUTO_INCREMENT PRIMARY KEY,
	`product_id`	bigint(20)	NOT NULL,
	`live_id`	bigint(20)	NOT NULL,
	`start_price`	bigint(20)	NOT NULL,
	`status`	ENUM('SCHEDULED','IN_PROGRESS','ENDED', 'FAILED')	NOT NULL,
	`amount`	int(11)	NOT NULL	DEFAULT 1,
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE `seller_qna` (
	`id`	bigint(20)	NOT NULL AUTO_INCREMENT PRIMARY KEY,
	`seller_id`	bigint(20)	NOT NULL,
	`writer_id`	bigint(20)	NOT NULL,
	`super_id`	bigint(20)	NULL,
	`content`	text(65535)	NOT NULL,
	`created_at`	datetime	NOT NULL	DEFAULT CURRENT_TIMESTAMP,
	`is_deleted`	tinyint(1)	NOT NULL	DEFAULT 0
);

CREATE TABLE `order` (
	`id`	bigint(20)	NOT NULL AUTO_INCREMENT PRIMARY KEY,
	`ac_history_id`	bigint(20)	NOT NULL,
	`auction_id` bigint(20) NOT NULL,
	`customer_id` bigint(20) NOT NULL,
	`seller_id` bigint(20) NOT NULL,
	`status`	ENUM('WAITING', 'PAID', 'SHIPPED', 'COMPLETED', 'PENDING', 'CANCELLED', 'REFUNDED')	NOT NULL,
	`created_at`	DATETIME	NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`updated_at`  DATETIME  NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE `product` (
	`id`	bigint(20)	NOT NULL AUTO_INCREMENT PRIMARY KEY,
	`user_id`	bigint(20)	NOT NULL,
	`category_id`	int(11)	NOT NULL,
	`name`	varchar(100)	NOT NULL,
	`origin`	varchar(100)	NOT NULL	DEFAULT "",
	`weight`	DECIMAL(10, 3)	NOT NULL	DEFAULT 1,
	`repr_img_src`	varchar(100)	NULL,
	`description`	text(65535)	NOT NULL,
	`created_at`	datetime	NOT NULL	DEFAULT CURRENT_TIMESTAMP,
	`is_deleted`	tinyint(1)	NOT NULL	DEFAULT 0,
	`grade` enum('특', '상', '중', '하') NULL
);

CREATE TABLE `live_bookmark` (
	`user_id`	bigint(20)	NOT NULL,
	`live_id`	bigint(20)	NOT NULL,
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE `seller_bookmark` (
	`user_id`	bigint(20)	NOT NULL,
	`seller_id`	bigint(20)	NOT NULL,
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE `seller_review` (
	`id`	bigint(20)	NOT NULL AUTO_INCREMENT PRIMARY KEY,
	`super_id`	bigint(20)	NULL,
	`user_id`	bigint(20)	NOT NULL,
	`seller_id`	bigint(20)	NOT NULL,
	`order_id` bigint(20) NOT NULL,
	`content`	text(65535)	NOT NULL,
	`rate`	tinyint(1)	NOT NULL,
	`review_image`	varchar(100)	NULL,
	`created_at`	datetime NOT NULL	DEFAULT CURRENT_TIMESTAMP,
	`updated_at`	datetime	NOT NULL	DEFAULT current_timestamp ON UPDATE CURRENT_TIMESTAMP,
	`is_deleted`	tinyint(1)	NOT NULL	DEFAULT 0
);

CREATE TABLE `product_category` (
	`id`	int(11)	NOT NULL AUTO_INCREMENT PRIMARY KEY,
	`upper_id`	int(11)	NULL,
	`name`	varchar(20)	NULL,
	`is_deleted`	tinyint(1)	NOT NULL	DEFAULT 0
);

CREATE TABLE `user` (
	`id`	bigint(20)	NOT NULL AUTO_INCREMENT PRIMARY KEY,
	`username`	varchar(100)	NOT NULL,
	`password`	varchar(100)	NOT NULL,
	`role`	enum('ROLE_ADMIN', 'ROLE_CUSTOMER', 'ROLE_SELLER')	NOT NULL,
	`nickname`	varchar(100)	NOT NULL,
	`email`	varchar(100)	NOT NULL,
	`profile_image`	varchar(100)	NULL,
	`phone_number`	varchar(20)	NULL,
	`introduction`	text	NULL,
	`account_number`	varchar(100)	NULL,
	`address`	varchar(100)	NULL,
	`created_at`	datetime	NOT NULL	DEFAULT current_timestamp,
	`updated_at`	datetime	NOT NULL	DEFAULT current_timestamp ON UPDATE CURRENT_TIMESTAMP,
	`is_deleted`	tinyint(1)	NOT NULL	DEFAULT 0
);

CREATE TABLE `live` (
	`id`	bigint(20)	NOT NULL AUTO_INCREMENT PRIMARY KEY,
	`seller_id` bigint(20) NOT NULL,
	`title`	varchar(100)	NOT NULL,
	`start_date`	datetime	NOT NULL,
	`end_date`	datetime	NOT NULL,
	`is_deleted` tinyint(1) NOT NULL DEFAULT 0
);

-- ============================================
-- PRIMARY KEY CONSTRAINTS (복합키)
-- ============================================

ALTER TABLE `live_bookmark` 
ADD CONSTRAINT `PK_live_bookmark` 
PRIMARY KEY (`user_id`, `live_id`);

ALTER TABLE `seller_bookmark` 
ADD CONSTRAINT `PK_seller_bookmark` 
PRIMARY KEY (`user_id`, `seller_id`);

-- ============================================
-- SELF-REFERENCING FOREIGN KEY CONSTRAINTS
-- ============================================

ALTER TABLE `seller_qna` 
ADD CONSTRAINT `FK_seller_qna_super` 
FOREIGN KEY (`super_id`) REFERENCES `seller_qna` (`id`) 
ON DELETE SET NULL;

ALTER TABLE `seller_review` 
ADD CONSTRAINT `FK_seller_review_super` 
FOREIGN KEY (`super_id`) REFERENCES `seller_review` (`id`) 
ON DELETE SET NULL;

ALTER TABLE `product_category` 
ADD CONSTRAINT `FK_product_category_upper` 
FOREIGN KEY (`upper_id`) REFERENCES `product_category` (`id`) 
ON DELETE SET NULL;

-- ============================================
-- REGULAR FOREIGN KEY CONSTRAINTS
-- ============================================

-- auction_history 외래키
ALTER TABLE `auction_history` 
ADD CONSTRAINT `FK_auction_history_auction` 
FOREIGN KEY (`ac_id`) REFERENCES `auction` (`id`) 
ON DELETE CASCADE;

ALTER TABLE `auction_history` 
ADD CONSTRAINT `FK_auction_history_user` 
FOREIGN KEY (`buy_id`) REFERENCES `user` (`id`) 
ON DELETE CASCADE;

-- live 외래키
ALTER TABLE `live` 
ADD CONSTRAINT `FK_live_seller` 
FOREIGN KEY (`seller_id`) REFERENCES `user` (`id`) 
ON DELETE CASCADE;

-- auction 외래키
ALTER TABLE `auction` 
ADD CONSTRAINT `FK_auction_product` 
FOREIGN KEY (`product_id`) REFERENCES `product` (`id`) 
ON DELETE CASCADE;

ALTER TABLE `auction` 
ADD CONSTRAINT `FK_auction_live` 
FOREIGN KEY (`live_id`) REFERENCES `live` (`id`) 
ON DELETE CASCADE;

-- seller_qna 외래키
ALTER TABLE `seller_qna` 
ADD CONSTRAINT `FK_seller_qna_seller` 
FOREIGN KEY (`seller_id`) REFERENCES `user` (`id`) 
ON DELETE CASCADE;

ALTER TABLE `seller_qna` 
ADD CONSTRAINT `FK_seller_qna_writer` 
FOREIGN KEY (`writer_id`) REFERENCES `user` (`id`) 
ON DELETE CASCADE;

-- order 외래키
ALTER TABLE `order` 
ADD CONSTRAINT `FK_order_auction_history` 
FOREIGN KEY (`ac_history_id`) REFERENCES `auction_history` (`id`) 
ON DELETE CASCADE;

ALTER TABLE `order` 
ADD CONSTRAINT `FK_order_seller` 
FOREIGN KEY (`seller_id`) REFERENCES `user` (`id`) 
ON DELETE CASCADE;

ALTER TABLE `order` 
ADD CONSTRAINT `FK_order_auction` 
FOREIGN KEY (`auction_id`) REFERENCES `auction` (`id`) 
ON DELETE CASCADE;

-- product 외래키
ALTER TABLE `product` 
ADD CONSTRAINT `FK_product_user` 
FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) 
ON DELETE CASCADE;

ALTER TABLE `product` 
ADD CONSTRAINT `FK_product_category` 
FOREIGN KEY (`category_id`) REFERENCES `product_category` (`id`) 
ON DELETE RESTRICT;

-- seller_review 외래키
ALTER TABLE `seller_review` 
ADD CONSTRAINT `FK_seller_review_user` 
FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) 
ON DELETE CASCADE;

ALTER TABLE `seller_review` 
ADD CONSTRAINT `FK_seller_review_seller` 
FOREIGN KEY (`seller_id`) REFERENCES `user` (`id`) 
ON DELETE CASCADE;

ALTER TABLE `seller_review` 
ADD CONSTRAINT `FK_seller_review_order` 
FOREIGN KEY (`order_id`) REFERENCES `order` (`id`) 
ON DELETE CASCADE;

-- bookmark 외래키
ALTER TABLE `live_bookmark` 
ADD CONSTRAINT `FK_live_bookmark_user` 
FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) 
ON DELETE CASCADE;

ALTER TABLE `live_bookmark` 
ADD CONSTRAINT `FK_live_bookmark_live` 
FOREIGN KEY (`live_id`) REFERENCES `live` (`id`) 
ON DELETE CASCADE;

ALTER TABLE `seller_bookmark` 
ADD CONSTRAINT `FK_seller_bookmark_user` 
FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) 
ON DELETE CASCADE;

ALTER TABLE `seller_bookmark` 
ADD CONSTRAINT `FK_seller_bookmark_seller` 
FOREIGN KEY (`seller_id`) REFERENCES `user` (`id`) 
ON DELETE CASCADE;