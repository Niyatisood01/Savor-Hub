import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Navbar } from './components/layout/Navbar.jsx';
import { Footer } from './components/layout/Footer.jsx';
import { ProtectedRoute } from './components/common/ProtectedRoute.jsx';

import { HomePage } from './pages/HomePage.jsx';
import { ExplorePage } from './pages/ExplorePage.jsx';
import { RecipeDetailPage } from './pages/RecipeDetailPage.jsx';
import { CreateRecipePage } from './pages/CreateRecipePage.jsx';
import { EditRecipePage } from './pages/EditRecipePage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';
import { ProfilePage } from './pages/ProfilePage.jsx';
import { EditProfilePage } from './pages/EditProfilePage.jsx';
import { CollectionsPage } from './pages/CollectionsPage.jsx';
import { CollectionDetailPage } from './pages/CollectionDetailPage.jsx';
import { FeedPage } from './pages/FeedPage.jsx';
import { ShoppingListPage } from './pages/ShoppingListPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-stone-900 selection:bg-amber-100 selection:text-amber-900">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/recipes/:id" element={<RecipeDetailPage />} />
          
          {/* Protected Recipe Routes */}
          <Route
            path="/recipes/create"
            element={
              <ProtectedRoute>
                <CreateRecipePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recipes/:id/edit"
            element={
              <ProtectedRoute>
                <EditRecipePage />
              </ProtectedRoute>
            }
          />

          {/* Auth Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* User Profile */}
          <Route path="/users/:id" element={<ProfilePage />} />
          <Route
            path="/profile/edit"
            element={
              <ProtectedRoute>
                <EditProfilePage />
              </ProtectedRoute>
            }
          />

          {/* Collections */}
          <Route
            path="/collections"
            element={
              <ProtectedRoute>
                <CollectionsPage />
              </ProtectedRoute>
            }
          />
          <Route path="/collections/:id" element={<CollectionDetailPage />} />

          {/* Feed */}
          <Route
            path="/feed"
            element={
              <ProtectedRoute>
                <FeedPage />
              </ProtectedRoute>
            }
          />

          {/* Shopping list */}
          <Route path="/shopping-list" element={<ShoppingListPage />} />

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
