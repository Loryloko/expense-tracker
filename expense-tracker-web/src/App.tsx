import { useState } from "react";
import { getToken, setToken } from "./api/api";
import AuthPage from "./features/auth/AuthPage";
import ExpensesPage from "./features/expenses/ExpensesPage";

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!getToken());

  if (!loggedIn) return <AuthPage onLogin={() => setLoggedIn(true)} />;

  return (
    <div>
      <h1>Expense Tracker</h1>
      <button
        onClick={() => {
          setToken(null);
          setLoggedIn(false);
        }}
      >
        Esci
      </button>
      <ExpensesPage />
    </div>
  );
}