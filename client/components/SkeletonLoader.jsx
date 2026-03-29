import React from "react";

const SkeletonLoader = () => {
  return (
    <div className="skeleton-container">
      <div className="skeleton-header shimmer"></div>

      <div className="skeleton-card shimmer"></div>
      <div className="skeleton-card shimmer"></div>
      <div className="skeleton-card shimmer"></div>
    </div>
  );
};

export default SkeletonLoader;