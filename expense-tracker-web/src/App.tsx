import { useState } from "react";
import { getToken, setToken } from "./api";
import AuthPage from "./AuthPage";
import ExpensesPage from "./ExpensesPage";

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