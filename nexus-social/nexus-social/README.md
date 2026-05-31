# ✦ Nexus — Social Media Platform
### CodeAlpha Full Stack Internship — Task 2

A full-stack social media application built with **React**, **Node.js/Express**, and **MongoDB**.

---

## 🚀 Features

- **Authentication** — JWT-based register & login with bcrypt password hashing
- **User Profiles** — Avatar, bio, follower/following counts, edit profile
- **Posts** — Create text + image posts, delete your own posts
- **Comments** — Add/delete comments on any post
- **Like System** — Like/unlike posts with real-time count
- **Follow System** — Follow/unfollow users
- **Notifications** — Real-time bell badge for likes, comments, follows
- **Explore** — Search users by name/username, browse all public posts
- **Feed** — Paginated feed from followed users

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs |
| File Uploads | Multer |
| Validation | express-validator |

---

## 📁 Project Structure

```
nexus-social/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema (followers, following, auth)
│   │   ├── Post.js          # Post schema (likes, comments)
│   │   └── Notification.js  # Notification schema
│   ├── routes/
│   │   ├── auth.js          # POST /register, /login, GET /me
│   │   ├── users.js         # GET /:id, PUT /profile, POST /:id/follow
│   │   ├── posts.js         # CRUD posts, likes, comments
│   │   └── notifications.js # GET /, PUT /read-all
│   ├── middleware/
│   │   └── auth.js          # JWT protect middleware
│   ├── uploads/             # Uploaded images (auto-created)
│   ├── .env.example
│   └── server.js
├── frontend/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── context/
│       │   └── AuthContext.js   # Global auth state + hooks
│       ├── components/
│       │   ├── UI.js            # Avatar, Button, Input, Card, Spinner
│       │   ├── NavBar.js        # Sidebar navigation
│       │   └── PostCard.js      # Reusable post component
│       ├── pages/
│       │   ├── AuthPage.js       # Login / Register
│       │   ├── FeedPage.js       # Home feed + create post
│       │   ├── ExplorePage.js    # Search users + browse posts
│       │   ├── NotificationsPage.js
│       │   └── ProfilePage.js    # View + edit profiles
│       ├── utils/
│       │   └── api.js           # Axios instance
│       ├── App.js
│       └── index.js
└── package.json (root)
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js v18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/CodeAlpha_SocialMediaPlatform
cd CodeAlpha_SocialMediaPlatform
npm run install-all
```

### 2. Configure Backend

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/nexus_social
JWT_SECRET=replace_with_a_strong_random_secret
JWT_EXPIRES_IN=7d
```

### 3. Run Both Servers

From the **root** folder:
```bash
npm run dev
```

This starts:
- Backend on `http://localhost:5000`
- Frontend on `http://localhost:3000`

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user (protected) |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/search?q=` | Search users |
| GET | `/api/users/:id` | Get user profile |
| PUT | `/api/users/profile` | Update own profile |
| POST | `/api/users/:id/follow` | Follow/unfollow toggle |

### Posts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/posts/feed` | Get followed users' posts |
| GET | `/api/posts/explore` | Get all public posts |
| GET | `/api/posts/user/:id` | Get user's posts |
| POST | `/api/posts` | Create post (supports image) |
| DELETE | `/api/posts/:id` | Delete own post |
| POST | `/api/posts/:id/like` | Toggle like |
| POST | `/api/posts/:id/comments` | Add comment |
| DELETE | `/api/posts/:id/comments/:cid` | Delete comment |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | Get my notifications |
| GET | `/api/notifications/unread-count` | Unread badge count |
| PUT | `/api/notifications/read-all` | Mark all read |

---

## 📸 Screenshots
> Add screenshots of your running app here before submitting.

---

## 👤 Author
Built as part of the **CodeAlpha Full Stack Development Internship**.

- GitHub: [CodeAlpha_SocialMediaPlatform](https://github.com/YOUR_USERNAME/CodeAlpha_SocialMediaPlatform)
