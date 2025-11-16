import React from "react";
// Importing the trend-up icon from react-icons
import { FaArrowTrendUp } from "react-icons/fa6";

function Analysis() {
  return (
    <section className="analysis-section">
      <div className="analysis-card">
        <h2 className="analysis-title">Today's Analysis</h2>
        <div className="analysis-content">
          <FaArrowTrendUp className="trend-icon" />
          <div className="analysis-details">
            <h3>Likely to Rise</h3>
            <p className="stock-ticker">ABC</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Analysis;
