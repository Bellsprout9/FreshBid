# FreshBid API Specifications

## 📋 API Overview

This document contains the API specifications for the FreshBid agricultural auction platform based on documented endpoints and requirements.

### Authentication
- **Method**: JWT Bearer Token
- **Header**: `Authorization: Bearer <token>`

## 🔐 Authentication APIs

### Login
```
POST /login
Content-Type: application/json

Request Body:
{
  "username": "string",
  "password": "string"
}

Response:
- 200 SUCCESS: JWT token in Authorization header
- 404 NOT_FOUND_USER: User not found
```

### User Registration

#### Consumer Registration
```
POST /signup?customer
Content-Type: application/json

Request Body:
{
  "username": "string",
  "password": "string",
  "email": "string",
  "name": "string",
  "phone": "string",
  "address": "string"
}
```

#### Seller Registration
```
POST /signup?seller
Content-Type: application/json

Request Body:
{
  "username": "string",
  "password": "string",
  "email": "string",
  "farmName": "string",
  "phone": "string",
  "address": "string",
  "businessNumber": "string"
}
```

### Password Management
```
PATCH /set-password/{token}
Content-Type: application/json

Request Body:
{
  "newPassword": "string"
}
```

## 👤 User Management APIs

### My Page
```
GET /my-page
Authorization: Bearer <token>

Response: User profile information
```

```
PUT /my-page
Authorization: Bearer <token>
Content-Type: application/json

Request Body: Updated user information
```

### Farm Information
```
GET /farm-info/{farmId}

Response: Farm details and seller information
```

## 🛍 Product Management APIs

### Product Operations
```
POST /products
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "name": "string",
  "categoryId": "number",
  "description": "string",
  "origin": "string",
  "weight": "number",
  "startPrice": "number"
}
```

```
PUT /products/{productId}
Authorization: Bearer <token>
Content-Type: application/json

Request Body: Updated product information
```

```
DELETE /products/{productId}
Authorization: Bearer <token>
```

### Category Management
```
POST /categories
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "name": "string",
  "description": "string"
}
```

```
DELETE /categories/{categoryId}
Authorization: Bearer <token>
```

## 🏷 Auction Management APIs

### Live Auction
```
POST /auction
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "productId": "number",
  "startTime": "datetime",
  "endTime": "datetime",
  "startPrice": "number"
}
```

```
GET /auction/live
Response: List of active live auctions
```

```
GET /auction/live/{liveId}
Response: Specific live auction details
```

### Bidding
```
POST /auction/{auctionId}
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "bidAmount": "number"
}
```

### Auction History
```
GET /auction/history
Authorization: Bearer <token>

Response: User's auction participation history
```

## 💬 Review & QnA APIs

### Product Reviews
```
POST /products/{productId}/reviews
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "rating": "number",
  "content": "string"
}
```

```
PUT /products/{productId}/reviews/{reviewId}
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "rating": "number",
  "content": "string"
}
```

```
DELETE /products/{productId}/reviews/{reviewId}
Authorization: Bearer <token>
```

### QnA System
```
POST /qna
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "productId": "number",
  "title": "string",
  "content": "string"
}
```

```
GET /qna
Response: List of questions and answers
```

```
GET /qna/{qnaId}/comments
Response: Comments for specific QnA
```

```
PUT /qna/{qnaId}
Authorization: Bearer <token>
Content-Type: application/json

Request Body: Updated QnA content
```

```
DELETE /qna/{qnaId}
Authorization: Bearer <token>
```

## 🛒 User Features APIs

### Shopping Cart
```
GET /cart
Authorization: Bearer <token>

Response:
{
  "products": [
    {
      "name": "string",
      "img": "string",
      "spec": "string",
      "farmName": "string",
      "origin": "string",
      "price": "number",
      "status": "string",
      "regDate": "datetime"
    }
  ]
}
```

### Favorites
```
GET /favorites/auction
Authorization: Bearer <token>

Response: List of bookmarked auctions
```

```
GET /favorites/farm
Authorization: Bearer <token>

Response: List of bookmarked farms/sellers
```

## 📊 AI Features APIs

### Price Prediction
```
GET /ai/price-prediction/{productId}
Authorization: Bearer <token>

Response:
{
  "productId": "number",
  "predictedPrice": "number",
  "confidence": "number",
  "basedOnData": "string"
}
```

### Recommendations
```
GET /ai/recommendations
Authorization: Bearer <token>

Response:
{
  "recommendedProducts": [
    {
      "productId": "number",
      "name": "string",
      "reason": "string",
      "score": "number"
    }
  ]
}
```

## 📝 Response Format

### Standard Success Response
```json
{
  "status": "success",
  "data": {},
  "message": "string"
}
```

### Standard Error Response
```json
{
  "status": "error",
  "error": {
    "code": "string",
    "message": "string"
  }
}
```

### Common HTTP Status Codes
- `200 OK`: Successful request
- `201 CREATED`: Resource created successfully
- `400 BAD_REQUEST`: Invalid request data
- `401 UNAUTHORIZED`: Authentication required
- `403 FORBIDDEN`: Access denied
- `404 NOT_FOUND`: Resource not found
- `500 INTERNAL_SERVER_ERROR`: Server error

---

*This API specification is based on the documented endpoints found in the notion workspace. Additional endpoints may be implemented during development.*