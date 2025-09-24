'use client';

import { MantineProvider, createTheme } from '@mantine/core';
import { ReactNode } from 'react';

// Create a custom theme for Mantine that works well with our Jeopardy styling
const theme = createTheme({
  primaryColor: 'blue',
  defaultRadius: 'md',
  colors: {
    blue: [
      '#e6f7ff',
      '#bae7ff',
      '#91d5ff',
      '#69c0ff',
      '#40a9ff',
      '#1890ff',
      '#096dd9',
      '#0050b3',
      '#003a8c',
      '#002766',
    ],
  },
});

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MantineProvider theme={theme}>
      {children}
    </MantineProvider>
  );
}

export default Providers;
