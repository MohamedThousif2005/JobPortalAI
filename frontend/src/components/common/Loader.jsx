import React from 'react';

const Loader = ({ fullScreen = true }) => {
  const content = (
    <div className="flex flex-col items-center space-y-4">
      <div className="spinner"></div>
      <p className="text-secondary-600 dark:text-secondary-400 animate-pulse">
        Loading...
      </p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary-50 dark:bg-secondary-900">
        {content}
      </div>
    );
  }

  return content;
};

export default Loader;