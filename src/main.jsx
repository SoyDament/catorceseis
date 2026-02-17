import { StrictMode, Component } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '20px', color: 'red' }}>
          <h1>Algo salió mal.</h1>
          <pre>{this.state.error.toString()}</pre>
        </div>
      );
    }

    return this.props.children;
  }
}

console.log("Intentando montar la aplicación React...");

try {
  const rootElement = document.getElementById('root');
  console.log("Elemento root encontrado:", rootElement);

  if (!rootElement) {
    throw new Error("No se encontró el elemento con id 'root'");
  }

  createRoot(rootElement).render(
    <StrictMode>
      <ErrorBoundary>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ErrorBoundary>
    </StrictMode>,
  )
  console.log("Render inicial llamado correctamente.");
} catch (error) {
  console.error("Error fatal al montar la app:", error);
  document.body.innerHTML = `<div style="color:red; padding:20px;"><h1>Error Fatal</h1><p>${error.message}</p></div>`;
}
