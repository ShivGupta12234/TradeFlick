import React from "react";
// Importing the icons for the features
import { FaBrain, FaRegWindowMaximize, FaMobileAlt } from "react-icons/fa";

function Features() {
  return (
    <section className="features-section">
      <h2>How It Works</h2>
      <div className="features-grid">
        <div className="feature-item">
          <FaBrain className="feature-icon" />
          <h3>AI-Driven</h3>
          <p>Uses 44-day trend analysis</p>
        </div>
        <div className="feature-item">
          <FaRegWindowMaximize className="feature-icon" />
          <h3>Simple Interface</h3>
          <p>Easy Buy, Sell or Hold signals</p>
        </div>
        <div className="feature-item">
          <FaMobileAlt className="feature-icon" />
          <h3>Mobile Friendly</h3>
          <p>On-the-go trading advice</p>
        </div>
      </div>
    </section>
  );
}

export default Features;
