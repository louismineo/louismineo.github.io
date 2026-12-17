import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import '../css/site.css'
import '../css/work.css'
import '../css/about.css'

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
