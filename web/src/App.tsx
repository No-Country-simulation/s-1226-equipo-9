import { PawPrint } from "lucide-react";
export function App() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <PawPrint className="h-6 w-6" />
      <h1 className="text-3xl font-bold text-foreground">Pet Health Tracker</h1>
      <p className="mt-2 text-muted-foreground">
        Gestión integral de salud, vacunas y nutrición para tus mascotas.
      </p>
    </main>
  );
}

export default App;
