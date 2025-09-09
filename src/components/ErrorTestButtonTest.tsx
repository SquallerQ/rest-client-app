'use client';

import { useState } from 'react';

export const ErrorTestButton = () => {
  const [error, setError] = useState(false);

  if (error) {
    const dateObject = new Date(Date.now());
    throw new Error(`Custom error generated at ${dateObject.toLocaleString()}`);
  }
  return (
    <button onClick={() => setError(true)} type="button">
      TEST ERROR
    </button>
  );
};
