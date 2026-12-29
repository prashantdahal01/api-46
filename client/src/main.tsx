
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import RouterConfig from "./components/config/router.config";
import Toast from "./components/Toast";
import { AuthProvider } from "./context/auth.context";
import { ThemeProvider } from "./context/ThemeContext";
import "./assets/css/global.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <RouterConfig />
      </AuthProvider>
      <Toast />
    </ThemeProvider>
  </StrictMode>
);

