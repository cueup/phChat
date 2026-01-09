import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const container = document.getElementById('root');

// 🔥 Clear existing HTML BEFORE mounting React
container.innerHTML = '';

createRoot(container).render(<App />);
