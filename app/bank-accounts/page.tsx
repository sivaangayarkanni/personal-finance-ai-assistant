"use client";
import BankAccountManager from "../../components/BankAccountManager";
import { withAuth } from "../../contexts/AuthContext";

function BankAccountsPage() {
  return <BankAccountManager />;
}

export default withAuth(BankAccountsPage);
