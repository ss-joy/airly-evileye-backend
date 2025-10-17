# Slug Control Guide

## Overview
Admins have full control over blog post slugs (URL-friendly identifiers). Slugs can be:
- **Auto-generated** from the title (default behavior)
- **Manually set** by the admin (custom slugs)
- **Updated** at any time

---

## How Slugs Work

### Auto-Generation (Default)
If you don't provide a custom slug, it's automatically generated from the title:

**Examples:**
- Title: `"The Power of Evil Eye Protection"` → Slug: `the-power-of-evil-eye-protection`
- Title: `"10 Ways to Stay Protected!"` → Slug: `10-ways-to-stay-protected`
- Title: `"SEO & Marketing Tips"` → Slug: `seo-marketing-tips`

**Auto-numbering:**
If a slug already exists, a number is automatically appended:
- `evil-eye-protection` (first post)
- `evil-eye-protection-1` (duplicate)
- `evil-eye-protection-2` (another duplicate)

### Manual Slug Control (Admin)
Admins can set custom slugs for better SEO and branding:

**Examples:**
- Custom: `best-evil-eye-guide-2025`
- Custom: `protection-ultimate-guide`
- Custom: `spiritual-healing-101`

---

## API Usage

### Create Blog with Auto-Generated Slug
**POST** `/api/blog`

```json
{
  "title": "The Power of Evil Eye Protection",
  "content": "...",
  "category": "65f1234567890abcdef12345"
}
```

**Response:**
```json
{
  "blog": {
    "title": "The Power of Evil Eye Protection",
    "slug": "the-power-of-evil-eye-protection"
  }
}
```

---

### Create Blog with Custom Slug
**POST** `/api/blog`

```json
{
  "title": "The Power of Evil Eye Protection",
  "slug": "ultimate-protection-guide-2025",
  "content": "...",
  "category": "65f1234567890abcdef12345"
}
```

**Response:**
```json
{
  "blog": {
    "title": "The Power of Evil Eye Protection",
    "slug": "ultimate-protection-guide-2025"
  }
}
```

**Note:** The custom slug is automatically sanitized (lowercased, special characters removed, spaces converted to hyphens)

---

### Update Blog Slug
**PUT** `/api/blog/:id`

#### Option 1: Change slug only
```json
{
  "slug": "new-custom-slug-here"
}
```

#### Option 2: Change title (auto-generates new slug)
```json
{
  "title": "New Title Here"
}
```
The slug will auto-update to: `new-title-here`

#### Option 3: Change both title and slug
```json
{
  "title": "New Title",
  "slug": "custom-slug-i-want"
}
```
The custom slug takes precedence over auto-generation.

---

## Slug Validation Rules

### ✅ Valid Slugs
- `evil-eye-protection`
- `2025-spiritual-guide`
- `how-to-protect-yourself`
- `best-practices-101`
- `ultimate-guide-v2`

### ❌ Invalid Input (Auto-Sanitized)
Input: `"Evil Eye Protection!!!"` → Output: `evil-eye-protection`
Input: `"Best Guide (2025)"` → Output: `best-guide-2025`
Input: `"SEO & Marketing"` → Output: `seo-marketing`
Input: `"  Spaces  Here  "` → Output: `spaces-here`

### 🚫 Duplicate Slugs
If you try to use a slug that already exists, you'll get an error:

```json
{
  "message": "Slug already exists. Please choose a different slug."
}
```

**Solution:** Choose a different custom slug or let it auto-generate with a number suffix.

---

## Best Practices

### 1. SEO-Friendly Slugs
✅ **Good:**
- `evil-eye-protection-complete-guide`
- `spiritual-healing-methods-2025`
- `how-to-remove-evil-eye`

❌ **Avoid:**
- `post-123` (not descriptive)
- `a` (too short)
- `this-is-a-very-long-slug-that-goes-on-and-on-and-on` (too long)

### 2. Keyword-Rich
Include your main keyword in the slug:
- Article about "Evil Eye Remedies" → `evil-eye-remedies-guide`
- Article about "Prayer Methods" → `effective-prayer-methods`

### 3. Keep It Short
Aim for 3-5 words (50 characters or less):
- `evil-eye-protection` ✅
- `complete-guide-to-understanding-evil-eye-protection-methods-and-techniques` ❌

### 4. Use Hyphens (Not Underscores)
- `evil-eye-protection` ✅
- `evil_eye_protection` ❌ (will be converted to hyphens anyway)

### 5. No Special Characters
Only use: lowercase letters, numbers, and hyphens
- `evil-eye-101` ✅
- `evil-eye!!!` ❌ (special chars removed)
- `evil-eye-&-protection` ❌ (& removed)

---

## Frontend Integration Examples

### React: Create Blog with Custom Slug
```javascript
const createBlogWithCustomSlug = async (blogData, token) => {
  try {
    const response = await fetch('http://localhost:5000/api/blog', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        title: blogData.title,
        slug: blogData.customSlug, // Admin's custom slug
        content: blogData.content,
        category: blogData.categoryId,
        status: 'published'
      })
    });

    const data = await response.json();

    if (response.ok) {
      console.log('Blog created with slug:', data.blog.slug);
    } else {
      // Handle duplicate slug error
      if (data.message.includes('Slug already exists')) {
        alert('This slug is already taken. Please choose another.');
      }
    }
  } catch (error) {
    console.error('Error:', error);
  }
};
```

### React: Update Slug
```javascript
const updateBlogSlug = async (blogId, newSlug, token) => {
  try {
    const response = await fetch(`http://localhost:5000/api/blog/${blogId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        slug: newSlug
      })
    });

    const data = await response.json();

    if (response.ok) {
      console.log('Slug updated to:', data.blog.slug);
    } else {
      alert(data.message);
    }
  } catch (error) {
    console.error('Error:', error);
  }
};
```

### React: Slug Preview Component
```javascript
import { useState, useEffect } from 'react';

function SlugInput({ title, value, onChange }) {
  const [slug, setSlug] = useState(value || '');
  const [autoGenerated, setAutoGenerated] = useState(true);

  // Auto-generate slug from title
  useEffect(() => {
    if (autoGenerated && title) {
      const generatedSlug = title
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
      setSlug(generatedSlug);
      onChange(generatedSlug);
    }
  }, [title, autoGenerated]);

  const handleSlugChange = (e) => {
    setAutoGenerated(false);
    const customSlug = e.target.value;
    setSlug(customSlug);
    onChange(customSlug);
  };

  const resetToAuto = () => {
    setAutoGenerated(true);
  };

  return (
    <div>
      <label>Slug (URL)</label>
      <div className="slug-input-wrapper">
        <span className="url-prefix">https://yoursite.com/blog/</span>
        <input
          type="text"
          value={slug}
          onChange={handleSlugChange}
          placeholder="auto-generated-from-title"
        />
      </div>
      {!autoGenerated && (
        <button onClick={resetToAuto} type="button">
          Reset to Auto-Generated
        </button>
      )}
      <p className="help-text">
        {autoGenerated
          ? 'Auto-generated from title'
          : 'Custom slug (will be sanitized)'}
      </p>
    </div>
  );
}
```

---

## Admin Panel UI Recommendations

### Blog Create/Edit Form
```
┌─────────────────────────────────────────┐
│ Title                                   │
│ ┌─────────────────────────────────────┐ │
│ │ The Power of Evil Eye Protection   │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ URL Slug                                │
│ https://yoursite.com/blog/              │
│ ┌─────────────────────────────────────┐ │
│ │ the-power-of-evil-eye-protection   │ │
│ └─────────────────────────────────────┘ │
│ ☑ Auto-generate from title             │
│                                         │
│ [If custom slug:]                       │
│ ⚠ Make sure this slug is unique        │
│ ✓ Lowercase letters, numbers, hyphens  │
│                                         │
└─────────────────────────────────────────┘
```

### Validation Messages
```javascript
// Show these messages in your admin panel

// Success
"✓ Slug is available: evil-eye-protection"

// Warning
"⚠ Slug already exists. Try: evil-eye-protection-2"

// Info
"ℹ Auto-generated from title. Edit to customize."

// Error
"✗ Slug cannot be empty"
```

---

## Common Scenarios

### Scenario 1: Creating Multiple Posts with Similar Titles
**Problem:** All posts have the same title "Evil Eye Protection"

**Solution:**
- Post 1: Use auto-generation → `evil-eye-protection`
- Post 2: Use custom slug → `evil-eye-protection-beginners`
- Post 3: Use custom slug → `evil-eye-protection-advanced`
- Post 4: Use custom slug → `evil-eye-protection-2025`

### Scenario 2: Changing Slug for Better SEO
**Before:** `post-about-evil-eye-stuff`
**After:** `evil-eye-protection-guide`

```json
PUT /api/blog/65f9999999999abcdef99999
{
  "slug": "evil-eye-protection-guide"
}
```

**Important:** Changing slugs breaks existing URLs. Consider:
1. Set up 301 redirects from old URL to new URL
2. Update all internal links
3. Notify users of URL change

### Scenario 3: Title Changes but Want to Keep Original Slug
**Original:**
- Title: "Evil Eye Guide"
- Slug: `evil-eye-guide`

**Updated:**
```json
PUT /api/blog/65f9999999999abcdef99999
{
  "title": "Complete Evil Eye Protection Guide 2025",
  "slug": "evil-eye-guide"
}
```

By explicitly sending the slug, it won't auto-regenerate from the new title.

---

## Testing Slug Control

### Test 1: Auto-Generation
```bash
curl -X POST http://localhost:5000/api/blog \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "title": "Test Blog Post",
    "content": "Content here",
    "category": "CATEGORY_ID"
  }'

# Expected slug: "test-blog-post"
```

### Test 2: Custom Slug
```bash
curl -X POST http://localhost:5000/api/blog \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "title": "Test Blog Post",
    "slug": "my-custom-slug-2025",
    "content": "Content here",
    "category": "CATEGORY_ID"
  }'

# Expected slug: "my-custom-slug-2025"
```

### Test 3: Duplicate Slug (Should Fail)
```bash
# First create a post with slug "test-slug"
# Then try to create another with same slug

curl -X POST http://localhost:5000/api/blog \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "title": "Another Post",
    "slug": "test-slug",
    "content": "Content here",
    "category": "CATEGORY_ID"
  }'

# Expected: 400 error "Slug already exists"
```

### Test 4: Slug Update
```bash
curl -X PUT http://localhost:5000/api/blog/BLOG_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "slug": "updated-custom-slug"
  }'

# Expected: Slug updated successfully
```

---

## Quick Reference

| Action | Auto-Generated? | Custom Allowed? |
|--------|----------------|-----------------|
| Create blog (no slug provided) | ✅ Yes | N/A |
| Create blog (with slug) | ❌ No | ✅ Yes |
| Update blog (change title only) | ✅ Yes | N/A |
| Update blog (change slug only) | ❌ No | ✅ Yes |
| Update blog (change both) | ❌ No | ✅ Yes (custom wins) |

---

## Summary

✅ **Slugs are automatically generated** from titles by default
✅ **Admins can set custom slugs** for better control
✅ **Slugs are automatically sanitized** (no special characters)
✅ **Duplicate slugs are prevented** with validation
✅ **Slugs can be updated** at any time
✅ **Auto-numbering** prevents conflicts (slug-1, slug-2, etc.)

**Admin has complete control over blog post URLs!**
