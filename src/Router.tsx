import React from 'react';
import App from './App';
import ArticlePage from './components/ArticlePage';

export default function Router() {
  const path = window.location.pathname.replace(/\/+$/, '');
  const match = path.match(/^\/journal\/([a-z0-9-]+)$/i);
  if (match) return <ArticlePage slug={match[1].toLowerCase()} />;
  return <App />;
}
