import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../app/globals.css';
import '../app/pixel.css';
import '../app/origins.css';
import '../app/rivals.css';
import '../app/mobile.css';
import '../app/kairo.css';
import '../app/dark-hacker.css';
import Game from './ui/Game';

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <Game />
    </StrictMode>,
  );
}
