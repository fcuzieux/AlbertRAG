import React, { ReactNode } from 'react';
import { Navbar } from './Navbar';
import { ToastContainer } from './ToastContainer';

interface LayoutProps {
  children: ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="layout">
      <Navbar />
      <main className="layout-main container page-content">
        {children}
      </main>
      <ToastContainer />
    </div>
  );
};
