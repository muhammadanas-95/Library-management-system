import React from 'react';

const Spinner = ({ fullPage = false }) => {
  if (fullPage) {
    return (
      <div className="full-screen-loader">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="spinner-wrapper">
      <div className="spinner"></div>
    </div>
  );
};

export default Spinner;
