import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  Compass,
  Bookmark,
  ShoppingBag,
  PlusCircle,
  Menu,
  X,
  User,
  LogOut,
  Sparkles,
  Search,
} from 'lucide-react';

export const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const handleLogout = async () => {
    await logout();
    setUserDropdownOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-stone-200/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-primary-700 flex items-center justify-center text-white shadow-md shadow-primary-700/20 group-hover:scale-105 transition">
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-current stroke-2">
                <path d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v7a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-7a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5z" />
                <path d="M12 14v4" />
                <path d="M10 18h4" />
              </svg>
            </div>
            <div>
              <span className="font-display font-bold text-2xl tracking-tight text-stone-900 group-hover:text-primary-700 transition">
                Savor<span className="text-terracotta">Hub</span>
              </span>
              <span className="hidden sm:block text-[10px] tracking-wider uppercase font-semibold text-stone-400">
                Food Community
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            <Link
              to="/explore"
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition ${
                isActive('/explore')
                  ? 'bg-stone-100 text-stone-900'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
              }`}
            >
              <Compass className="w-4 h-4 text-emerald-700" />
              Explore
            </Link>

            {isAuthenticated && (
              <Link
                to="/feed"
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition ${
                  isActive('/feed')
                    ? 'bg-stone-100 text-stone-900'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                }`}
              >
                <Sparkles className="w-4 h-4 text-amber-500" />
                My Feed
              </Link>
            )}

            <Link
              to="/shopping-list"
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition ${
                isActive('/shopping-list')
                  ? 'bg-stone-100 text-stone-900'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
              }`}
            >
              <ShoppingBag className="w-4 h-4 text-terracotta" />
              Shopping List
            </Link>

            {isAuthenticated && (
              <Link
                to="/collections"
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition ${
                  isActive('/collections')
                    ? 'bg-stone-100 text-stone-900'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                }`}
              >
                <Bookmark className="w-4 h-4 text-stone-500" />
                Collections
              </Link>
            )}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/recipes/create"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-700 hover:bg-primary-800 text-white text-sm font-semibold shadow-sm transition hover:shadow-md"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Share Recipe</span>
            </Link>

            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-stone-100 transition focus:outline-none"
                  aria-expanded={userDropdownOpen}
                >
                  <img
                    src={
                      user?.avatarUrl ||
                      `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(
                        user?.name || 'Chef'
                      )}`
                    }
                    alt={user?.name}
                    className="w-9 h-9 rounded-full object-cover border-2 border-primary-600"
                  />
                  <span className="text-sm font-semibold text-stone-800 max-w-[100px] truncate">
                    {user?.name?.split(' ')[0]}
                  </span>
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-stone-200 py-2 animate-fadeIn z-50">
                    <div className="px-4 py-2 border-b border-stone-100">
                      <p className="text-xs text-stone-400 font-medium">Signed in as</p>
                      <p className="text-sm font-bold text-stone-900 truncate">{user?.name}</p>
                      <p className="text-xs text-stone-500 truncate">{user?.email}</p>
                    </div>

                    <Link
                      to={`/users/${user?._id}`}
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-stone-700 hover:bg-stone-50 transition"
                    >
                      <User className="w-4 h-4 text-stone-400" />
                      View Profile
                    </Link>

                    <Link
                      to="/collections"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-stone-700 hover:bg-stone-50 transition"
                    >
                      <Bookmark className="w-4 h-4 text-stone-400" />
                      Saved Collections
                    </Link>

                    <div className="border-t border-stone-100 my-1" />

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50 transition"
                    >
                      <LogOut className="w-4 h-4" />
                      Log out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-stone-700 hover:text-stone-900 hover:bg-stone-100 transition"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-stone-900 hover:bg-stone-800 text-white transition shadow-sm"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu trigger */}
          <div className="md:hidden flex items-center gap-2">
            <Link
              to="/recipes/create"
              className="p-2 rounded-xl bg-primary-700 text-white text-xs font-semibold"
            >
              <PlusCircle className="w-5 h-5" />
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-stone-600 hover:bg-stone-100 transition"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-stone-200 bg-white px-4 pt-3 pb-6 space-y-3">
          <Link
            to="/explore"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-stone-700 hover:bg-stone-50 text-sm font-semibold"
          >
            <Compass className="w-5 h-5 text-emerald-700" /> Explore Recipes
          </Link>

          {isAuthenticated && (
            <Link
              to="/feed"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-stone-700 hover:bg-stone-50 text-sm font-semibold"
            >
              <Sparkles className="w-5 h-5 text-amber-500" /> My Personalized Feed
            </Link>
          )}

          <Link
            to="/shopping-list"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-stone-700 hover:bg-stone-50 text-sm font-semibold"
          >
            <ShoppingBag className="w-5 h-5 text-terracotta" /> Shopping List
          </Link>

          {isAuthenticated && (
            <Link
              to="/collections"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-stone-700 hover:bg-stone-50 text-sm font-semibold"
            >
              <Bookmark className="w-5 h-5 text-stone-500" /> My Collections
            </Link>
          )}

          <div className="border-t border-stone-100 pt-3">
            {isAuthenticated ? (
              <div className="space-y-2">
                <Link
                  to={`/users/${user?._id}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 text-stone-800 text-sm font-semibold"
                >
                  <img
                    src={user?.avatarUrl}
                    alt={user?.name}
                    className="w-7 h-7 rounded-full object-cover"
                  />
                  <span>My Profile ({user?.name})</span>
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 text-rose-600 text-sm font-semibold"
                >
                  <LogOut className="w-4 h-4" /> Log out
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2 pt-1">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-2.5 rounded-xl border border-stone-200 text-sm font-semibold text-stone-800"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-2.5 rounded-xl bg-stone-900 text-sm font-semibold text-white shadow-sm"
                >
                  Sign up free
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
