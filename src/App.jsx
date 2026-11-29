import LoginPage from "./pages/LoginPage";
import { useCurrentUser } from "./hooks/useCurrentUser";

export default function App() {
  const { data: user, isPending, isError, refetch } = useCurrentUser();

  if (isPending) {
    return <p>Checking session…</p>;
  }

  if (isError) {
    return (
      <main>
        <p role="alert">Session check failed.</p>
        <button type="button" onClick={() => refetch()}>
          Try again
        </button>
      </main>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <main>
      <h1>Welcome, {user.name}</h1>
      <p>Role: {user.role}</p>
    </main>
  );
}
