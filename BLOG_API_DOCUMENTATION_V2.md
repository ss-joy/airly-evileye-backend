# Blog System API Documentation V2.0
## With Scheduling, Private Posts, and SEO Management

## Overview
Enhanced blog and category management system with:
- ✅ Post scheduling (publish later)
- ✅ Private posts
- ✅ Complete SEO management
- ✅ Draft, Published, Scheduled, and Private statuses
- ✅ Admin authentication

**Base URL**: `http://localhost:5000/api`

**Authentication**: Bearer token in Authorization header
```
Authorization: Bearer <your_jwt_token>
```

---

## 🆕 New Features

### Post Status System
Blogs can have one of four statuses:
- **draft**: Not visible to public, work in progress
- **published**: Live and visible to everyone
- **scheduled**: Will be published at a future date/time
- **private**: Only visible to admins, never published

### SEO Management
Complete meta tags and Open Graph support:
- Meta title, description, keywords
- Open Graph tags for social media
- Canonical URLs
- noIndex/noFollow robots directives

---

## Blog Endpoints

### 1. Create Blog Post (Admin Only) 🆕 Enhanced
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
  "status": "scheduled",
  "scheduledAt": "2025-01-20T10:00:00.000Z",
  "tags": ["protection", "evil-eye", "spirituality"],
  "seo": {
    "metaTitle": "Evil Eye Protection Guide - Complete Tutorial",
    "metaDescription": "Learn the most effective methods for evil eye protection with our comprehensive guide.",
    "metaKeywords": ["evil eye", "protection", "spiritual healing"],
    "ogTitle": "The Power of Evil Eye Protection",
    "ogDescription": "Discover ancient protection methods",
    "ogImage": "https://example.com/og-image.jpg",
    "canonical": "https://evileyeremedy.com/blog/evil-eye-protection",
    "noIndex": false,
    "noFollow": false
  }
}
```

**Status Options**:
- `"draft"` - Save as draft (default)
- `"published"` - Publish immediately
- `"scheduled"` - Publish at scheduledAt time (requires scheduledAt field)
- `"private"` - Keep private (admin only access)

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
    "published": false,
    "status": "scheduled",
    "scheduledAt": "2025-01-20T10:00:00.000Z",
    "views": 0,
    "tags": ["protection", "evil-eye", "spirituality"],
    "seo": {
      "metaTitle": "Evil Eye Protection Guide - Complete Tutorial",
      "metaDescription": "Learn the most effective methods...",
      "metaKeywords": ["evil eye", "protection", "spiritual healing"],
      "ogTitle": "The Power of Evil Eye Protection",
      "ogDescription": "Discover ancient protection methods",
      "ogImage": "https://example.com/og-image.jpg",
      "canonical": "https://evileyeremedy.com/blog/evil-eye-protection",
      "noIndex": false,
      "noFollow": false
    },
    "createdAt": "2025-01-15T12:00:00.000Z",
    "updatedAt": "2025-01-15T12:00:00.000Z"
  }
}
```

**Validation**:
- If `status: "scheduled"`, `scheduledAt` is required and must be a future date
- Title: 5-200 characters
- Content: minimum 10 characters
- Category: must exist in database

---

### 2. Get All Blogs (Public/Admin) 🆕 Enhanced
**GET** `/api/blogs`

**Query Parameters**:
- `page` (optional, default: 1)
- `limit` (optional, default: 10)
- `category` (optional, filter by category ID)
- `search` (optional, full-text search in title, content, tags)
- `published` (optional, "true" or "false")
- `status` (optional, "draft", "published", "scheduled", "private")
- `sortBy` (optional, default: "createdAt")
- `order` (optional, default: "desc" or "asc")

**Examples**:
- `/api/blogs?status=published&page=1&limit=10` - Get published blogs
- `/api/blogs?status=scheduled` - Get scheduled blogs (admin)
- `/api/blogs?status=private` - Get private blogs (admin)
- `/api/blogs?status=draft` - Get draft blogs (admin)
- `/api/blogs?search=evil+eye&status=published`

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
      "category": {...},
      "author": {...},
      "published": false,
      "status": "scheduled",
      "scheduledAt": "2025-01-20T10:00:00.000Z",
      "views": 0,
      "tags": ["protection", "evil-eye", "spirituality"],
      "seo": {...},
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

### 3. Get Blog by Slug (Public) 🆕 Enhanced with Privacy Check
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
    "category": {...},
    "author": {...},
    "published": true,
    "status": "published",
    "views": 151,
    "tags": ["protection", "evil-eye", "spirituality"],
    "seo": {
      "metaTitle": "Evil Eye Protection Guide - Complete Tutorial",
      "metaDescription": "Learn the most effective methods...",
      "metaKeywords": ["evil eye", "protection"],
      "ogTitle": "The Power of Evil Eye Protection",
      "ogDescription": "Discover ancient protection methods",
      "ogImage": "https://example.com/og-image.jpg",
      "canonical": "https://evileyeremedy.com/blog/evil-eye-protection",
      "noIndex": false,
      "noFollow": false
    },
    "createdAt": "2025-01-15T12:00:00.000Z",
    "updatedAt": "2025-01-15T12:30:00.000Z"
  }
}
```

**Privacy Protection**:
- Returns 403 if status is "private"
- Returns 403 if status is "scheduled" and scheduledAt is in the future
- Returns 403 if status is "draft"
- Increments view counter automatically

**Error Responses**:
```json
// Private post
{
  "message": "This blog post is private"
}

// Scheduled post (not yet time)
{
  "message": "This blog post is not yet available"
}

// Draft post
{
  "message": "This blog post is not published yet"
}
```

---

### 4. Update Blog Post (Admin Only) 🆕 Enhanced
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
  "status": "published",
  "scheduledAt": null,
  "tags": ["updated", "tags"],
  "seo": {
    "metaTitle": "Updated Meta Title",
    "metaDescription": "Updated meta description",
    "noIndex": true
  }
}
```

**Status Transitions**:
- `draft` → `published`: Post goes live
- `draft` → `scheduled`: Set publish time
- `scheduled` → `published`: Publish immediately
- `scheduled` → `draft`: Cancel scheduling
- `published` → `draft`: Unpublish
- `any` → `private`: Make private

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

### 5. 🆕 Get Scheduled Posts (Admin Only)
**GET** `/api/blogs/scheduled`

**Authentication**: Required (Admin)

**Query Parameters**:
- `page` (optional, default: 1)
- `limit` (optional, default: 10)

**Response** (200):
```json
{
  "scheduledPosts": [
    {
      "_id": "65f9999999999abcdef99999",
      "title": "Future Blog Post",
      "slug": "future-blog-post",
      "status": "scheduled",
      "scheduledAt": "2025-01-20T10:00:00.000Z",
      "category": {...},
      "author": {...},
      "createdAt": "2025-01-15T12:00:00.000Z"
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

### 6. 🆕 Get Private Posts (Admin Only)
**GET** `/api/blogs/private`

**Authentication**: Required (Admin)

**Query Parameters**:
- `page` (optional, default: 1)
- `limit` (optional, default: 10)

**Response** (200):
```json
{
  "privatePosts": [
    {
      "_id": "65f8888888888abcdef88888",
      "title": "Internal Documentation",
      "slug": "internal-documentation",
      "status": "private",
      "category": {...},
      "author": {...},
      "createdAt": "2025-01-15T12:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 3,
    "page": 1,
    "pages": 1,
    "limit": 10
  }
}
```

---

### 7. 🆕 Process Scheduled Posts (Admin Only)
**POST** `/api/blogs/process-scheduled`

**Authentication**: Required (Admin)

**Description**: Manually trigger the publishing of scheduled posts whose time has passed. In production, this should be called by a cron job.

**Response** (200):
```json
{
  "message": "Successfully published 3 scheduled post(s)",
  "count": 3,
  "posts": [
    {
      "_id": "65f9999999999abcdef99999",
      "title": "Post 1",
      "slug": "post-1"
    },
    {
      "_id": "65f8888888888abcdef88888",
      "title": "Post 2",
      "slug": "post-2"
    },
    {
      "_id": "65f7777777777abcdef77777",
      "title": "Post 3",
      "slug": "post-3"
    }
  ]
}
```

**If no posts to process**:
```json
{
  "message": "No scheduled posts to process",
  "count": 0
}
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
      "createdBy": {...},
      "createdAt": "2025-01-15T10:30:00.000Z"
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

---

### 4. Get Category by ID (Admin Only)
**GET** `/api/category/:id`

**Authentication**: Required (Admin)

---

### 5. Update Category (Admin Only)
**PUT** `/api/category/:id`

**Authentication**: Required (Admin)

---

### 6. Delete Category (Admin Only)
**DELETE** `/api/category/:id`

**Authentication**: Required (Admin)

**Note**: Cannot delete categories with associated blogs

---

### 7. Get Blogs by Category (Public)
**GET** `/api/blogs/category/:slug`

**Query Parameters**:
- `page` (optional, default: 1)
- `limit` (optional, default: 10)

**Example**: `/api/blogs/category/spiritual-healing?page=1&limit=5`

**Note**: Only returns published blogs with status="published"

---

## SEO Fields Reference

### Meta Tags
```javascript
seo: {
  metaTitle: "String (max 60 chars)",        // Page title for search engines
  metaDescription: "String (max 160 chars)", // Description for search results
  metaKeywords: ["keyword1", "keyword2"],    // Keywords array

  // Open Graph (Social Media)
  ogTitle: "String (max 60 chars)",          // Title for Facebook, LinkedIn
  ogDescription: "String (max 160 chars)",   // Description for social shares
  ogImage: "URL",                            // Image for social media previews

  // SEO Control
  canonical: "URL",                          // Canonical URL for duplicate content
  noIndex: false,                            // true = Don't index in search engines
  noFollow: false                            // true = Don't follow links
}
```

### Best Practices
1. **metaTitle**: 50-60 characters, include main keyword
2. **metaDescription**: 150-160 characters, compelling summary
3. **ogImage**: 1200x630px recommended for best social media display
4. **canonical**: Use when content exists on multiple URLs
5. **noIndex/noFollow**: Use for private/internal content

---

## Frontend Integration Examples

### Create a Scheduled Blog Post (React)
```javascript
const createScheduledPost = async (postData, token) => {
  try {
    const response = await fetch('http://localhost:5000/api/blog', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        title: postData.title,
        content: postData.content,
        category: postData.categoryId,
        status: 'scheduled',
        scheduledAt: '2025-01-20T10:00:00.000Z', // Future date
        seo: {
          metaTitle: postData.seoTitle,
          metaDescription: postData.seoDescription,
          metaKeywords: postData.keywords,
          ogImage: postData.socialImage
        }
      })
    });
    const data = await response.json();
    console.log('Scheduled post created:', data);
  } catch (error) {
    console.error('Error:', error);
  }
};
```

### Fetch Only Published Blogs (React)
```javascript
const fetchPublishedBlogs = async () => {
  try {
    const response = await fetch(
      'http://localhost:5000/api/blogs?status=published&page=1&limit=10'
    );
    const data = await response.json();
    return data.blogs;
  } catch (error) {
    console.error('Error:', error);
  }
};
```

### Create Private Post (React)
```javascript
const createPrivatePost = async (postData, token) => {
  try {
    const response = await fetch('http://localhost:5000/api/blog', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        ...postData,
        status: 'private'
      })
    });
    const data = await response.json();
    console.log('Private post created:', data);
  } catch (error) {
    console.error('Error:', error);
  }
};
```

### Render SEO Meta Tags (Next.js Example)
```javascript
import Head from 'next/head';

export default function BlogPost({ blog }) {
  return (
    <>
      <Head>
        <title>{blog.seo.metaTitle || blog.title}</title>
        <meta
          name="description"
          content={blog.seo.metaDescription || blog.excerpt}
        />
        <meta
          name="keywords"
          content={blog.seo.metaKeywords?.join(', ')}
        />

        {/* Open Graph */}
        <meta property="og:title" content={blog.seo.ogTitle || blog.title} />
        <meta
          property="og:description"
          content={blog.seo.ogDescription || blog.excerpt}
        />
        <meta
          property="og:image"
          content={blog.seo.ogImage || blog.featuredImage}
        />

        {/* Canonical */}
        {blog.seo.canonical && <link rel="canonical" href={blog.seo.canonical} />}

        {/* Robots */}
        {blog.seo.noIndex && <meta name="robots" content="noindex" />}
        {blog.seo.noFollow && <meta name="robots" content="nofollow" />}
      </Head>

      <article>
        <h1>{blog.title}</h1>
        <div dangerouslySetInnerHTML={{ __html: blog.content }} />
      </article>
    </>
  );
}
```

---

## Automation: Cron Job for Scheduled Posts

To automatically publish scheduled posts, set up a cron job:

### Using Node-Cron (Recommended)

1. Install node-cron:
```bash
npm install node-cron
```

2. Add to your server.js:
```javascript
const cron = require('node-cron');
const axios = require('axios');

// Run every 5 minutes
cron.schedule('*/5 * * * *', async () => {
  try {
    console.log('Checking for scheduled posts...');
    const response = await axios.post(
      'http://localhost:5000/api/blogs/process-scheduled',
      {},
      {
        headers: {
          Authorization: `Bearer ${ADMIN_TOKEN}`
        }
      }
    );
    console.log(response.data.message);
  } catch (error) {
    console.error('Error processing scheduled posts:', error.message);
  }
});
```

### Using System Cron (Linux/Mac)

Add to crontab:
```bash
# Run every 5 minutes
*/5 * * * * curl -X POST http://localhost:5000/api/blogs/process-scheduled \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

---

## Database Schema

### Blog Schema (Updated)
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
  status: String (enum: ["draft", "published", "scheduled", "private"], default: "draft"),
  scheduledAt: Date (optional, null by default),
  views: Number (default: 0),
  tags: [String],
  seo: {
    metaTitle: String (max 60 chars),
    metaDescription: String (max 160 chars),
    metaKeywords: [String],
    ogTitle: String (max 60 chars),
    ogDescription: String (max 160 chars),
    ogImage: String,
    canonical: String,
    noIndex: Boolean (default: false),
    noFollow: Boolean (default: false)
  },
  timestamps: true
}
```

---

## Status Flow Diagram

```
┌──────────────────────────────────────────────┐
│              Blog Status Flow                 │
└──────────────────────────────────────────────┘

┌─────────┐
│  DRAFT  │ ◄─── Initial state (default)
└────┬────┘
     │
     ├──────────► PUBLISHED (Immediate)
     │
     ├──────────► SCHEDULED (Set scheduledAt)
     │                │
     │                ├──► PUBLISHED (Auto at scheduledAt)
     │                │
     │                └──► DRAFT (Cancel schedule)
     │
     └──────────► PRIVATE (Admin only access)
                      │
                      └──► Any other status
```

---

## Error Responses

### 400 Bad Request
```json
{
  "message": "scheduledAt is required for scheduled posts"
}

{
  "message": "scheduledAt must be a future date"
}
```

### 403 Forbidden
```json
{
  "message": "Admin access denied"
}

{
  "message": "This blog post is private"
}

{
  "message": "This blog post is not yet available"
}
```

---

## Quick Reference: Admin Panel Features

### Blog Management
- ✅ Create blog as draft, published, scheduled, or private
- ✅ Schedule posts for future publication
- ✅ Make posts private (internal use only)
- ✅ Complete SEO meta tag management
- ✅ Auto-slug generation from title
- ✅ View counter tracking
- ✅ Full-text search
- ✅ Category filtering
- ✅ Tag support

### Scheduling Features
- ✅ Set exact date/time for publishing
- ✅ View all scheduled posts
- ✅ Manual trigger for scheduled posts
- ✅ Cancel/reschedule posts
- ✅ Automatic publishing (with cron job)

### Privacy Features
- ✅ Private posts (admin-only access)
- ✅ Draft posts (work in progress)
- ✅ Published posts (public)
- ✅ Scheduled posts (future publication)

### SEO Features
- ✅ Meta title (search engine title)
- ✅ Meta description (search snippet)
- ✅ Meta keywords
- ✅ Open Graph tags (social media)
- ✅ Custom OG image for shares
- ✅ Canonical URL support
- ✅ noIndex/noFollow directives

---

## Setup Checklist

- [ ] Run migration: `node migrateAdminField.js`
- [ ] Set admin user in database
- [ ] Start server: `npm run dev`
- [ ] Test blog creation with different statuses
- [ ] Set up cron job for scheduled posts (optional)
- [ ] Configure SEO defaults in frontend
- [ ] Test privacy features
- [ ] Test scheduling features

---

## Support & Notes

- All scheduled posts are checked and published when `scheduledAt` time passes
- Private posts are NEVER visible to public, even with direct URL
- Draft and scheduled posts return 403 to public users
- SEO fields are optional but recommended for better search engine visibility
- Slugs are auto-generated and unique
- View counter only increments on public blog views
- Category deletion is blocked if it has associated blogs

---

**Version**: 2.0
**Last Updated**: 2025-01-15
**Author**: Evil Eye Remedy Development Team
