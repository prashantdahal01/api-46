
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "react-hot-toast";
import RouterConfig from "./components/config/router.config";
import { AuthProvider } from "./context/auth.context";
import "./assets/css/global.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <RouterConfig />
    </AuthProvider>
    <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
  </StrictMode>
);

