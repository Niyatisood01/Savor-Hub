# SavorHub — Recipe Sharing Community Platform

A full-stack, responsive web application and culinary community platform where foodies and cooks publish recipes, browse with weighted search and multi-facet filtering, scale ingredient quantities dynamically for any gathering, rate and review dishes with atomic aggregate consistency, curate personal cookbooks, and follow fellow chefs for a personalized recipe feed.

Developed as a college engineering capstone project designed for live evaluation, technical defense, and production deployment.

---

## 1. System Architecture & High-Level Design

```mermaid
flowchart TD
    subgraph Client["Frontend Client (React 18 + Vite)"]
        UI["Tailwind CSS UI & Responsive Views"]
        State["Auth & Toast Contexts"]
        Dropzone["react-dropzone + browser-image-compression"]
    end

    subgraph CDN["Cloud Storage & CDN (Cloudinary)"]
        Media["Direct Signed Uploads & f_auto,q_auto Transformations"]
    end

    subgraph Server["Backend API (Node.js + Express.js)"]
        AuthMid["JWT Auth Middleware & Security (Helmet, Rate Limiter)"]
        Controllers["Controllers: Auth, Recipe, Review, Collection, Feed, Shopping"]
        UploadSig["Upload Signature Generator (crypto / Cloudinary SDK)"]
        AggService["Atomic Rating Aggregator & Scaler Service"]
    end

    subgraph Database["Database (MongoDB Atlas)"]
        Users[("Users Collection")]
        Recipes[("Recipes Collection (Weighted Text Index)")]
        Reviews[("Reviews Collection (Unique Compound Index)")]
        Collections[("Collections")]
        Social[("Follows & Likes")]
    end

    UI --> State
    Dropzone -->|"1. Request upload signature"| UploadSig
    UploadSig -->|"2. Return timestamp & HMAC signature"| Dropzone
    Dropzone -->|"3. Direct browser upload (bypasses server)"| Media
    Media -->|"4. Return secure URL & public ID"| UI
    UI -->|"5. Save recipe payload"| Controllers
    Controllers --> AuthMid
    Controllers --> AggService
    Controllers --> Database
```

---

## 2. Technology Stack

### Frontend
- **Framework & Tooling:** React 18, Vite 6
- **Routing:** React Router v6 (Nested and Protected Routes)
- **Styling:** Tailwind CSS (warm cream `#FAF8F5`, emerald primary, and terracotta accents)
- **HTTP Client:** Axios (with Bearer interceptors and cookie credentials)
- **Media Pipeline:** `react-dropzone` for drag-and-drop, `browser-image-compression` for client-side resizing and optimization
- **Icons:** `lucide-react`

### Backend
- **Runtime:** Node.js (v22+, ES Modules)
- **Framework:** Express.js 4
- **Database ODM:** Mongoose 8 (with strict schemas, compound indexes, text search)
- **Security & Headers:** `helmet`, `express-rate-limit`, `cors`, `cookie-parser`
- **Authentication:** `jsonwebtoken` (JWT), `bcryptjs` password hashing (salt rounds: 10)
- **Validation:** `express-validator` schema validators on all routes
- **Media Processing:** Cloudinary SDK v2, `multer` memory storage, `sharp`

### Database & Deployment
- **Database:** MongoDB Atlas (or local MongoDB 7.0+)
- **Media Delivery:** Cloudinary Media Cloud
- **Frontend Hosting:** Vercel (with `vercel.json` SPA rewrites)
- **Backend Hosting:** Render (with `render.yaml` free web service and health check)

---

## 3. Evaluator Demo Accounts & Seed Data

The project includes an automated seed script (`backend/src/scripts/seed.js`) that populates **3 demo chef accounts** and **12+ realistic recipes** with verified photography across 6 cuisines (Italian, Mexican, Asian, Indian, Mediterranean, French) and 5 dietary categories (Vegetarian, Vegan, Keto, Gluten-Free, Dairy-Free).

### Demo Credentials
All accounts share the standard password: `Password123!`

| Role / Name | Email | Password | Bio / Focus |
| :--- | :--- | :--- | :--- |
| **Chef Alex Rivera** (Demo Admin) | `demo@recipehub.com` | `Password123!` | Former sous-chef, skillet and dinner dishes |
| **Julia Childress** | `julia@recipehub.com` | `Password123!` | Artisan baker, sourdough, Thai curry & bowls |
| **Chef Marco Rossi** | `marco@recipehub.com` | `Password123!` | Traditional Italian pasta & Neapolitan pizza |

> [!TIP]
> The login screen has **one-click demo login buttons** to instantly fill these credentials for rapid evaluation!

---

## 4. Local Installation & Setup Guide

### Prerequisites
- Node.js (v18 or higher; v22 recommended)
- npm (v9 or higher)
- Local MongoDB running on `mongodb://localhost:27017` **OR** a free [MongoDB Atlas](https://www.mongodb.com/atlas) connection URI.

### Step 1: Clone and Install Dependencies

```bash
# Clone the repository
git clone https://github.com/your-username/recipe-sharing-platform.git
cd recipe-sharing-platform

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Return to root
cd ..
```

### Step 2: Configure Environment Variables

#### Backend `.env`
Create `backend/.env` (or copy from `backend/.env.example`):
```env
PORT=5001
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/recipe_platform
JWT_SECRET=savorhub_super_secret_jwt_key_2026_xyz
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# Optional: Cloudinary credentials (image uploads fall back to local preview mode if blank)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

#### Frontend `.env`
Create `frontend/.env` (or copy from `frontend/.env.example`):
```env
# In development, Vite automatically proxies /api to http://localhost:5001
VITE_API_URL=/api
```

### Step 3: Seed Database with Recipes

```bash
cd backend
npm run seed
```

Output:
```
[Seed] Connecting to MongoDB: mongodb://localhost:27017/recipe_platform
[Seed] Creating demo users...
  ✓ Created user: demo@recipehub.com (Chef Alex Rivera)
  ✓ Created user: julia@recipehub.com (Julia Childress)
  ✓ Created user: marco@recipehub.com (Marco Rossi)
[Seed] Seeding 12+ mouthwatering recipes...
  ✓ Created recipe: Authentic Neapolitan Margherita Pizza [Italian / Vegetarian]
  ✓ Created recipe: Creamy Tuscan Garlic Butter Chicken [Italian / Keto]
  ...
✅ SEED COMPLETED SUCCESSFULLY!
```

### Step 4: Run the Application

In terminal 1 (start backend API on `http://localhost:5001`):
```bash
cd backend
npm run dev
```

In terminal 2 (start frontend Vite dev server on `http://localhost:5173`):
```bash
cd frontend
npm run dev
```

Open your browser at `http://localhost:5173`.

---

## 5. Automated Testing Suite

The application includes end-to-end integration and unit tests using **Vitest** and **Supertest** running against an isolated in-memory MongoDB server (`mongodb-memory-server`):

```bash
cd backend
npm test
```

### Verified Test Cases (20 Passing Tests across 6 Suites):
1. **`auth.test.js`**
   - User registration & password hashing validation
   - 409 Conflict rejection for duplicate email registration
   - Secure login verification with JWT token issuance
   - Rejection of invalid credentials (401)
   - `/api/auth/me` profile resolution via Bearer token
2. **`recipe.test.js`**
   - Recipe creation with auto-generated slug and ordered steps
   - Validation rejection for missing title, description, or ingredients
   - Multi-facet filtering by cuisine (`Italian`), diet, and max cook time
   - Authorization protection: non-owners cannot edit or delete recipes (403)
   - Like and unlike recipe increment/decrement operations
3. **`review.test.js`**
   - Review creation and atomic `avgRating` / `ratingCount` recalculation
   - Single-review-per-user enforcement with seamless update support
   - Helpful vote toggle without duplicate user voting
4. **`collectionAndSocial.test.js`**
   - Follow and unfollow with synchronized follower/following counts
   - Self-following prevention (400)
   - Personalized feed generation for followed creators
   - Collection creation and duplicate recipe prevention
5. **`shoppingList.test.js`**
   - Ingredient proportional scaling formula verification (`Original * Desired / Base`)
   - Unit normalization and combining compatible measurements (e.g. `tbsp` + `tablespoon`)
6. **`seed.test.js`**
   - Seed script verification creating 12+ recipes across multiple cuisines and diets

---

## 6. REST API Endpoint Reference

| Category | Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/auth/register` | Public | Register new user account |
| **Auth** | `POST` | `/api/auth/login` | Public | Login with email and password (returns JWT) |
| **Auth** | `POST` | `/api/auth/logout` | Public | Clear session cookie |
| **Auth** | `GET` | `/api/auth/me` | Authenticated | Fetch current user session profile |
| **Recipes** | `GET` | `/api/recipes` | Public | List recipes with cursor pagination, text search & filters |
| **Recipes** | `GET` | `/api/recipes/:id` | Public | Get single recipe by ID or unique slug |
| **Recipes** | `POST` | `/api/recipes` | Authenticated | Create a new recipe with cover, ingredients, & steps |
| **Recipes** | `PUT` | `/api/recipes/:id` | Owner Only | Update an existing recipe |
| **Recipes** | `DELETE` | `/api/recipes/:id` | Owner Only | Delete recipe & cascading likes, reviews |
| **Recipes** | `POST` | `/api/recipes/:id/like` | Authenticated | Like a recipe (increments `likesCount`) |
| **Recipes** | `DELETE` | `/api/recipes/:id/like` | Authenticated | Unlike a recipe |
| **Uploads** | `POST` | `/api/uploads/signature` | Authenticated | Generate signed Cloudinary upload payload |
| **Reviews** | `GET` | `/api/recipes/:id/reviews`| Public | Fetch recipe reviews & rating distribution breakdown |
| **Reviews** | `POST` | `/api/recipes/:id/reviews`| Authenticated | Submit or update review (triggers atomic aggregate) |
| **Reviews** | `PUT` | `/api/reviews/:id` | Owner Only | Edit review comment or star rating |
| **Reviews** | `DELETE` | `/api/reviews/:id` | Owner Only | Delete review & recalculate rating aggregate |
| **Reviews** | `POST` | `/api/reviews/:id/helpful`| Authenticated | Toggle helpful vote on a review |
| **Users** | `GET` | `/api/users/:id` | Public | Get user profile and published recipes |
| **Users** | `PUT` | `/api/users/me` | Authenticated | Update name, bio, or avatar |
| **Users** | `POST` | `/api/users/:id/follow` | Authenticated | Follow another cook |
| **Users** | `DELETE` | `/api/users/:id/follow` | Authenticated | Unfollow a cook |
| **Feed** | `GET` | `/api/feed?cursor=` | Authenticated | Personalized timeline of followed cooks' recipes |
| **Collections**| `GET` | `/api/collections` | Authenticated | List all collections belonging to current user |
| **Collections**| `POST` | `/api/collections` | Authenticated | Create a new recipe collection |
| **Collections**| `GET` | `/api/collections/:id` | Authenticated | View collection details and recipe list |
| **Collections**| `DELETE`| `/api/collections/:id` | Owner Only | Delete a collection |
| **Collections**| `POST` | `/api/collections/:id/recipes` | Authenticated | Add recipe to collection (duplicate prevented) |
| **Collections**| `DELETE`| `/api/collections/:id/recipes/:recipeId` | Owner Only | Remove recipe from collection |
| **Shopping** | `POST` | `/api/shopping-list/generate` | Public | Scale and combine ingredients across multiple recipes |
| **Health** | `GET` | `/api/health` | Public | System uptime and health status |

---

## 7. Deep Dives for Evaluation Defense & Placement Interviews

### A. Direct Signed Cloudinary Image Upload Pipeline
- **Problem:** Routing large image uploads through the Node.js Express server consumes memory and CPU, blocks the event loop with multipart payloads, and creates network bottlenecks.
- **Solution:** 
  1. The browser first validates image MIME type (`image/jpeg`, `image/png`, `image/webp`) and file size (≤ 10MB).
  2. `browser-image-compression` resizes and converts images to WebP on the client thread.
  3. The frontend calls authenticated endpoint `POST /api/uploads/signature`. The backend signs the payload parameters using Cloudinary's `api_sign_request(params, API_SECRET)` with a timestamp. The API Secret is **never** sent to the client.
  4. The client uploads directly to Cloudinary (`https://api.cloudinary.com/v1_1/<cloud_name>/image/upload`) using the signature.
  5. The resulting secure URL and public ID are stored in MongoDB.
  6. Delivery uses Cloudinary dynamic transformations: `f_auto` (serves modern AVIF/WebP depending on user browser), `q_auto` (intelligent visual quality compression), and `w_800` (responsive sizing).

### B. Atomic Rating Aggregation Strategy
- **Problem:** If average rating is calculated only on the frontend, malicious clients can falsify ratings. If updated naively via `(oldAvg * n + new) / (n + 1)`, concurrent reviews lead to race conditions and inaccurate averages.
- **Solution:** 
  - An atomic aggregation pipeline is executed on the `Review` collection whenever a review is created, edited, or deleted (`backend/src/services/recipeAggregation.js`):
    ```javascript
    const stats = await Review.aggregate([
      { $match: { recipeId: targetId } },
      {
        $group: {
          _id: '$recipeId',
          avgRating: { $avg: '$rating' },
          ratingCount: { $sum: 1 },
        },
      },
    ]);
    ```
  - The aggregate result is rounded to 1 decimal place and persisted onto the `Recipe` document via atomic `findByIdAndUpdate`.
  - A unique compound index `{ recipeId: 1, userId: 1 }` guarantees that a user can have at most one review per recipe.

### C. Weighted MongoDB Text Search
- **Problem:** A basic regex search fails to prioritize title relevance over background tags and description words, and results in full collection table scans.
- **Solution:**
  - A compound weighted text index was created on `Recipe`:
    ```javascript
    recipeSchema.index(
      { title: 'text', tags: 'text', 'ingredients.name': 'text', description: 'text' },
      { weights: { title: 10, tags: 5, 'ingredients.name': 3, description: 1 } }
    );
    ```
  - Exact or title matches score dramatically higher than accidental matches in ingredients or description, and results are ranked by `{ score: { $meta: 'textScore' } }`.

### D. Cursor-Based Pagination vs Offset (`skip/limit`)
- **Problem:** Offset pagination (`skip(page * limit)`) degrades to \(O(N)\) performance because the database must scan and discard all preceding records. Additionally, as new recipes are posted, pagination suffers from the "shifting records" problem (duplicate or skipped items).
- **Solution:**
  - We use cursor pagination based on the unique indexed `_id`:
    `Recipe.find({ _id: { $lt: cursor } }).sort({ _id: -1 }).limit(limit + 1)`
  - Query time remains \(O(\log N)\) regardless of how many thousands of recipes exist.
  - The API returns `nextCursor` (the `_id` of the last fetched item) and `hasMore: boolean`.

### E. Personalized Feed Architecture: Fan-out on Read vs Write
- **Current Model (Fan-out-on-read):**
  - When the user loads `/api/feed`, we query the indexed `Follow` collection for `followingId`s, then query `Recipe.find({ authorId: { $in: followingIds } })`.
  - Optimal for platforms with < 100k active users: zero storage overhead, instant updates when someone publishes, and zero stale cache.
- **Future Scalability Roadmap (Hybrid Fan-out):**
  - For mega-scale production (millions of users), creators with < 10k followers use "fan-out-on-write" where publishing a recipe pushes the recipe ID into a Redis sorted set for each follower.
  - For celebrity creators (> 10k followers), fan-out-on-read is retained to prevent write amplification.

### F. Dynamic Ingredient Scaling & Shopping List Combination
- **Formula:**
  $$\text{Scaled Quantity} = \text{Original Quantity} \times \frac{\text{Desired Servings}}{\text{Original Base Servings}}$$
- When generating combined shopping lists across recipes:
  - Units are normalized (e.g. `tbsp`, `tablespoons` $\rightarrow$ `tablespoon`).
  - Names are normalized (lowercased, trimmed, plural endings harmonized).
  - Compatible ingredients with matching normalized units are combined (`qty += scaledQty`); incompatible units are kept distinct to prevent culinary errors (e.g., adding grams to milliliters).

---

## 8. Deployment Walkthrough

### Deploy Backend to Render

1. Push your repository to GitHub.
2. Sign in to [Render](https://render.com/) and click **New + > Web Service**.
3. Select your GitHub repository.
4. Set:
   - **Root Directory:** `backend`
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Under **Environment Variables**, add:
   - `NODE_ENV` = `production`
   - `PORT` = `10000`
   - `MONGODB_URI` = Your MongoDB Atlas connection URI
   - `JWT_SECRET` = A strong random secret key
   - `CLIENT_URL` = Your Vercel frontend URL (e.g. `https://savorhub.vercel.app`)
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
6. Click **Create Web Service**.
7. Note your live backend URL (e.g. `https://savorhub-api.onrender.com`).

### Deploy Frontend to Vercel

1. Sign in to [Vercel](https://vercel.com/) and click **Add New > Project**.
2. Select your repository.
3. Configure the Project:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Under **Environment Variables**, add:
   - `VITE_API_URL` = `https://savorhub-api.onrender.com/api` (your Render backend API URL)
5. Click **Deploy**.
6. The included `vercel.json` ensures all React Router routes rewrite to `index.html` without 404s.

---

## 9. Live Evaluation & Demonstration Checklist

Use this checklist during your college project presentation:

- [ ] **1. Landing Page Showcase:** Point out hero section, prominent search bar, Browse by Cuisine cards, Dietary preference badges, and featured recipes.
- [ ] **2. One-Click Demo Login:** Click the `Chef Marco Rossi` pill on the login page to demonstrate seamless authentication.
- [ ] **3. Recipe Publishing:** Click `+ Share Recipe`, enter a recipe, upload a photo (notice instant browser compression and upload progress), add ingredients and steps, and publish.
- [ ] **4. Dynamic Servings Scaler:** Open any recipe detail page and click `+` and `-` on servings to demonstrate real-time mathematical recalculation of ingredient quantities.
- [ ] **5. Review & Rating Aggregation:** Submit a 5-star review and show how the average rating and review count update immediately without refreshing.
- [ ] **6. Personal Collections:** Click `Save` on any recipe card to add it to a collection (or create a new collection inline). Show duplicate recipe prevention.
- [ ] **7. Social & Personalized Feed:** Follow Chef Julia, navigate to `My Feed`, and show recent recipes posted by Julia.
- [ ] **8. Smart Shopping List:** Add ingredients from 2 recipes, navigate to `/shopping-list`, check off items, scale quantities, and test clipboard copy.
- [ ] **9. Search & Multi-Facet Filters:** Navigate to `/explore`, filter by Cuisine (`Italian`) + Cook Time (`≤ 30 mins`), and show instant combined filtering.
- [ ] **10. Architecture Defense:** Explain direct Cloudinary signed uploads, cursor pagination, and atomic rating aggregation as outlined in Section 7.
