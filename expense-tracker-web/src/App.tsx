import { useState } from "react";
import { getToken, setToken } from "./api/api";
import AuthPage from "./features/auth/AuthPage";
import ExpensesPage from "./features/expenses/ExpensesPage";

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!getToken());

  if (!loggedIn) return <AuthPage onLogin={() => setLoggedIn(true)} />;

  return (
    <div className="container">
      <header className="app-header">
        <h1>Expense Tracker</h1>
        <button
          className="secondary"
          onClick={() => {
            setToken(null);
            setLoggedIn(false);
          }}
        >
          Esci
        </button>
      </header>
      <ExpensesPage />
    </div>
  );
}