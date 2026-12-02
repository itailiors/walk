import '../design/preview.css';
import './ui/game.css';
import { startGame } from './ui/game';

const app = document.getElementById('app');
if (app) startGame(app);
