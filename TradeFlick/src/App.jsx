import React from "react";
import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar.jsx";
import Home from "./pages/Home.jsx";
import SearchResults from "./pages/SearchResults.jsx";
import Hero from "./components/Hero.jsx";
import Analysis from "./components/Analysis.jsx";
import Features from "./components/Features.jsx";
import "./App.css";
import StockDetail from "./pages/StockDetails.jsx";
import Profile from "./pages/Profile.jsx";

import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AuthModal from "./components/AuthModal.jsx";

function App() {
  return (
    <div className="app-container">
      <Navbar />

      {/* Mount the modal globally (it renders null when closed) */}
      <AuthModal />

      <main>
        <Routes>
          <Route path="/home" element={<Home />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/stock/:symbol" element={<StockDetail />} />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route
            path="/"
            element={
              <>
                <Hero />
                <Analysis />
                <Features />
              </>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;
