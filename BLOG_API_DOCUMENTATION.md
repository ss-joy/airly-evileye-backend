# Blog System API Documentation

## Overview
Complete blog and category management system with admin authentication.

**Base URL**: `http://localhost:5000/api`

**Authentication**: Bearer token in Authorization header
```
Authorization: Bearer <your_jwt_token>
```

---

## Category Endpoints

### 1. Create Category (Admin Only)
**POST** `/api/category`

**Authentication**: Required (Admin)

**Request Body**:
```json
{
  "name": "Spiritual Healing",
  "description": "Articles about spiritual healing practices"
}
```

**Response** (201):
```json
{
  "message": "Category created successfully",
  "category": {
    "_id": "65f1234567890abcdef12345",
    "name": "Spiritual Healing",
    "slug": "spiritual-healing",
    "description": "Articles about spiritual healing practices",
    "createdBy": {
      "_id": "65f9876543210fedcba98765",
      "name": "Admin User",
      "email": "admin@example.com"
    },
    "createdAt": "2025-01-15T10:30:00.000Z",
    "updatedAt": "2025-01-15T10:30:00.000Z"
  }
}
```

---

### 2. Get All Categories (Public)
**GET** `/api/categories`

**Query Parameters**:
- `page` (optional, default: 1)
- `limit` (optional, default: 20)
- `sortBy` (optional, default: "createdAt")
- `order` (optional, default: "desc")

**Example**: `/api/categories?page=1&limit=10`

**Response** (200):
```json
{
  "categories": [
    {
      "_id": "65f1234567890abcdef12345",
      "name": "Spiritual Healing",
      "slug": "spiritual-healing",
      "description": "Articles about spiritual healing",
      "blogCount": 5,
      "createdBy": {
        "_id": "65f9876543210fedcba98765",
        "name": "Admin User",
        "email": "admin@example.com"
      },
      "createdAt": "2025-01-15T10:30:00.000Z",
      "updatedAt": "2025-01-15T10:30:00.000Z"
    }
  ],
  "pagination": {
    "total": 15,
    "page": 1,
    "pages": 2,
    "limit": 10
  }
}
```

---

### 3. Get Category by Slug (Public)
**GET** `/api/category/slug/:slug`

**Example**: `/api/category/slug/spiritual-healing`

**Response** (200):
```json
{
  "category": {
    "_id": "65f1234567890abcdef12345",
    "name": "Spiritual Healing",
    "slug": "spiritual-healing",
    "description": "Articles about spiritual healing",
    "blogCount": 5,
    "createdBy": {
      "_id": "65f9876543210fedcba98765",
      "name": "Admin User",
      "email": "admin@example.com"
    },
    "createdAt": "2025-01-15T10:30:00.000Z"
  }
}
```

---

### 4. Get Category by ID (Admin Only)
**GET** `/api/category/:id`

**Authentication**: Required (Admin)

**Example**: `/api/category/65f1234567890abcdef12345`

**Response** (200):
```json
{
  "category": {
    "_id": "65f1234567890abcdef12345",
    "name": "Spiritual Healing",
    "slug": "spiritual-healing",
    "description": "Articles about spiritual healing",
    "blogCount": 5,
    "createdBy": {...},
    "createdAt": "2025-01-15T10:30:00.000Z"
  }
}
```

---

### 5. Update Category (Admin Only)
**PUT** `/api/category/:id`

**Authentication**: Required (Admin)

**Request Body**:
```json
{
  "name": "Spiritual Healing & Wellness",
  "description": "Updated description"
}
```

**Response** (200):
```json
{
  "message": "Category updated successfully",
  "category": {
    "_id": "65f1234567890abcdef12345",
    "name": "Spiritual Healing & Wellness",
    "slug": "spiritual-healing-wellness",
    "description": "Updated description",
    "createdBy": {...},
    "updatedAt": "2025-01-15T11:00:00.000Z"
  }
}
```

---

### 6. Delete Category (Admin Only)
**DELETE** `/api/category/:id`

**Authentication**: Required (Admin)

**Response** (200):
```json
{
  "message": "Category deleted successfully"
}
```

**Error** (400) - If category has blogs:
```json
{
  "message": "Cannot delete category. It has 5 blog post(s) associated with it."
}
```

---

## Blog Endpoints

### 1. Create Blog Post (Admin Only)
**POST** `/api/blog`

**Authentication**: Required (Admin)

**Request Body**:
```json
{
  "title": "The Power of Evil Eye Protection",
  "content": "Full article content here with detailed information...",
  "excerpt": "A brief summary of the article",
  "featuredImage": "https://example.com/image.jpg",
  "category": "65f1234567890abcdef12345",
  "published": true,
  "tags": ["protection", "evil-eye", "spirituality"]
}
```

**Response** (201):
```json
{
  "message": "Blog post created successfully",
  "blog": {
    "_id": "65f9999999999abcdef99999",
    "title": "The Power of Evil Eye Protection",
    "slug": "the-power-of-evil-eye-protection",
    "content": "Full article content...",
    "excerpt": "A brief summary of the article",
    "featuredImage": "https://example.com/image.jpg",
    "category": {
      "_id": "65f1234567890abcdef12345",
      "name": "Spiritual Healing",
      "slug": "spiritual-healing"
    },
    "author": {
      "_id": "65f9876543210fedcba98765",
      "name": "Admin User",
      "email": "admin@example.com"
    },
    "published": true,
    "views": 0,
    "tags": ["protection", "evil-eye", "spirituality"],
    "createdAt": "2025-01-15T12:00:00.000Z",
    "updatedAt": "2025-01-15T12:00:00.000Z"
  }
}
```

---

### 2. Get All Blogs (Public/Admin)
**GET** `/api/blogs`

**Query Parameters**:
- `page` (optional, default: 1)
- `limit` (optional, default: 10)
- `category` (optional, filter by category ID)
- `search` (optional, full-text search in title, content, tags)
- `published` (optional, filter by published status - "true" or "false")
- `sortBy` (optional, default: "createdAt")
- `order` (optional, default: "desc" or "asc")

**Examples**:
- `/api/blogs?page=1&limit=10`
- `/api/blogs?category=65f1234567890abcdef12345`
- `/api/blogs?search=evil+eye&published=true`
- `/api/blogs?sortBy=views&order=desc`

**Response** (200):
```json
{
  "blogs": [
    {
      "_id": "65f9999999999abcdef99999",
      "title": "The Power of Evil Eye Protection",
      "slug": "the-power-of-evil-eye-protection",
      "content": "Full article content...",
      "excerpt": "A brief summary...",
      "featuredImage": "https://example.com/image.jpg",
      "category": {
        "_id": "65f1234567890abcdef12345",
        "name": "Spiritual Healing",
        "slug": "spiritual-healing"
      },
      "author": {
        "_id": "65f9876543210fedcba98765",
        "name": "Admin User",
        "email": "admin@example.com"
      },
      "published": true,
      "views": 150,
      "tags": ["protection", "evil-eye", "spirituality"],
      "createdAt": "2025-01-15T12:00:00.000Z",
      "updatedAt": "2025-01-15T12:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 25,
    "page": 1,
    "pages": 3,
    "limit": 10
  }
}
```

---

### 3. Get Blog by Slug (Public)
**GET** `/api/blog/slug/:slug`

**Example**: `/api/blog/slug/the-power-of-evil-eye-protection`

**Response** (200):
```json
{
  "blog": {
    "_id": "65f9999999999abcdef99999",
    "title": "The Power of Evil Eye Protection",
    "slug": "the-power-of-evil-eye-protection",
    "content": "Full article content...",
    "excerpt": "A brief summary...",
    "featuredImage": "https://example.com/image.jpg",
    "category": {
      "_id": "65f1234567890abcdef12345",
      "name": "Spiritual Healing",
      "slug": "spiritual-healing"
    },
    "author": {
      "_id": "65f9876543210fedcba98765",
      "name": "Admin User",
      "email": "admin@example.com"
    },
    "published": true,
    "views": 151,
    "tags": ["protection", "evil-eye", "spirituality"],
    "createdAt": "2025-01-15T12:00:00.000Z",
    "updatedAt": "2025-01-15T12:30:00.000Z"
  }
}
```

---

### 4. Get Blog by ID (Admin Only)
**GET** `/api/blog/:id`

**Authentication**: Required (Admin)

**Example**: `/api/blog/65f9999999999abcdef99999`

**Response** (200):
```json
{
  "blog": {
    "_id": "65f9999999999abcdef99999",
    "title": "The Power of Evil Eye Protection",
    "slug": "the-power-of-evil-eye-protection",
    ...
  }
}
```

---

### 5. Get Blogs by Category (Public)
**GET** `/api/blogs/category/:slug`

**Query Parameters**:
- `page` (optional, default: 1)
- `limit` (optional, default: 10)

**Example**: `/api/blogs/category/spiritual-healing?page=1&limit=5`

**Response** (200):
```json
{
  "category": {
    "_id": "65f1234567890abcdef12345",
    "name": "Spiritual Healing",
    "slug": "spiritual-healing",
    "description": "Articles about spiritual healing"
  },
  "blogs": [
    {
      "_id": "65f9999999999abcdef99999",
      "title": "The Power of Evil Eye Protection",
      ...
    }
  ],
  "pagination": {
    "total": 5,
    "page": 1,
    "pages": 1,
    "limit": 10
  }
}
```

---

### 6. Update Blog Post (Admin Only)
**PUT** `/api/blog/:id`

**Authentication**: Required (Admin)

**Request Body** (all fields optional):
```json
{
  "title": "Updated Title",
  "content": "Updated content...",
  "excerpt": "Updated excerpt",
  "featuredImage": "https://example.com/new-image.jpg",
  "category": "65f1234567890abcdef12345",
  "published": true,
  "tags": ["updated", "tags"]
}
```

**Response** (200):
```json
{
  "message": "Blog post updated successfully",
  "blog": {
    "_id": "65f9999999999abcdef99999",
    "title": "Updated Title",
    "slug": "updated-title",
    ...
  }
}
```

---

### 7. Delete Blog Post (Admin Only)
**DELETE** `/api/blog/:id`

**Authentication**: Required (Admin)

**Response** (200):
```json
{
  "message": "Blog post deleted successfully"
}
```

---

### 8. Toggle Publish Status (Admin Only)
**PATCH** `/api/blog/:id/publish`

**Authentication**: Required (Admin)

**Response** (200):
```json
{
  "message": "Blog post published successfully",
  "blog": {
    "_id": "65f9999999999abcdef99999",
    "title": "The Power of Evil Eye Protection",
    "published": true,
    ...
  }
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "error": "Title is required"
}
```

### 401 Unauthorized
```json
{
  "message": "Authorization failed"
}
```

### 403 Forbidden
```json
{
  "message": "Admin access denied"
}
```

### 404 Not Found
```json
{
  "message": "Blog post not found"
}
```

### 500 Internal Server Error
```json
{
  "message": "Error message here"
}
```

---

## Authentication Flow

### Step 1: Login
```bash
POST /api/login
{
  "email": "admin@example.com",
  "password": "your_password"
}
```

### Step 2: Use Token
Include the token from login response in all admin requests:
```bash
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## Usage Examples with cURL

### Create a Category
```bash
curl -X POST http://localhost:5000/api/category \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "Prayer Guides",
    "description": "Step-by-step prayer guides"
  }'
```

### Get All Published Blogs
```bash
curl http://localhost:5000/api/blogs?published=true&limit=5
```

### Create a Blog Post
```bash
curl -X POST http://localhost:5000/api/blog \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "title": "How to Protect from Evil Eye",
    "content": "Detailed content here...",
    "category": "CATEGORY_ID_HERE",
    "published": true,
    "tags": ["protection", "guide"]
  }'
```

### Search Blogs
```bash
curl "http://localhost:5000/api/blogs?search=evil+eye&published=true"
```

---

## Frontend Integration Tips

### Fetch All Published Blogs (React Example)
```javascript
const fetchBlogs = async () => {
  try {
    const response = await fetch('http://localhost:5000/api/blogs?published=true&page=1&limit=10');
    const data = await response.json();
    console.log(data.blogs);
  } catch (error) {
    console.error('Error:', error);
  }
};
```

### Fetch Single Blog by Slug
```javascript
const fetchBlog = async (slug) => {
  try {
    const response = await fetch(`http://localhost:5000/api/blog/slug/${slug}`);
    const data = await response.json();
    console.log(data.blog);
  } catch (error) {
    console.error('Error:', error);
  }
};
```

### Create Blog (Admin)
```javascript
const createBlog = async (blogData, token) => {
  try {
    const response = await fetch('http://localhost:5000/api/blog', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(blogData)
    });
    const data = await response.json();
    console.log(data);
  } catch (error) {
    console.error('Error:', error);
  }
};
```

---

## Database Schema

### Blog Schema
```javascript
{
  title: String (required, 5-200 chars),
  slug: String (required, unique, auto-generated),
  content: String (required, min 10 chars),
  excerpt: String (optional, max 500 chars),
  featuredImage: String (optional),
  category: ObjectId (required, ref: Category),
  author: ObjectId (required, ref: User),
  published: Boolean (default: false),
  views: Number (default: 0),
  tags: [String],
  timestamps: true
}
```

### Category Schema
```javascript
{
  name: String (required, unique, 2-50 chars),
  slug: String (required, unique, auto-generated),
  description: String (optional, max 200 chars),
  createdBy: ObjectId (required, ref: User),
  timestamps: true
}
```

---

## Notes

1. **Slug Generation**: Slugs are automatically generated from titles/names
2. **Duplicate Slugs**: System automatically appends numbers if slug exists
3. **Views Counter**: Automatically incremented when blog is fetched by slug
4. **Text Search**: Full-text search available on title, content, and tags
5. **Category Protection**: Cannot delete categories that have associated blogs
6. **Auto-populate**: Author and category details are automatically populated in responses
7. **Published Filter**: By default, only published blogs are shown to public users
8. **Admin Access**: Admin endpoints require both JWT token and isAdmin: true in user document

---

## Setup Instructions

1. Run migration to add isAdmin field:
   ```bash
   node migrateAdminField.js
   ```

2. Set a user as admin in MongoDB:
   ```javascript
   db.users.updateOne(
     { email: "admin@example.com" },
     { $set: { isAdmin: true } }
   )
   ```

3. Start the server:
   ```bash
   npm run dev
   ```

4. Your blog system is ready at `http://localhost:5000/api`
