"use client";
import SecurityDashboard from "../../components/SecurityDashboard";
import { withAuth } from "../../contexts/AuthContext";

function SecurityPage() {
  return <SecurityDashboard />;
}

export default withAuth(SecurityPage);
