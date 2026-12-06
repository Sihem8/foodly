
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

function ProtectedAdminRoute({ children }) {
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let active = true;

    async function checkAdmin(session) {
      if (!session) {
        if (active) setStatus("unauthorized");
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("id, role")
        .eq("id", session.user.id)
        .maybeSingle();

      if (!active) return;

      if (
        error ||
        !data ||
        !["owner", "admin"].includes(data.role)
      ) {
        setStatus("unauthorized");
      } else {
        setStatus("authorized");
      }
    }

    supabase.auth.getSession().then(({ data }) => {
      checkAdmin(data.session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      Promise.resolve().then(() => checkAdmin(session));
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  if (status === "loading") {
    return <div className="admin-loading">Checking access...</div>;
  }

  if (status === "unauthorized") {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}

export default ProtectedAdminRoute;
