import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";

export default function AuthRedirector() {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user && pathname === "/") {
      navigate("/home", { replace: true });
    }
  }, [user, loading, pathname, navigate]);

  return null;
}
