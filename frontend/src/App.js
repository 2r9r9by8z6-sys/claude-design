import { USINES } from "./data/usines";
import { Usine } from "./components/Usine";

function App() {
  return (
    <div className="min-h-screen w-full bg-[#07080d] text-white px-6 py-12 md:px-12">
      <header className="max-w-6xl mx-auto mb-12">
        <p className="font-mono text-[11px] tracking-[0.3em] uppercase text-white/40">
          Modèles d'usines · composants réutilisables
        </p>
        <h1 className="font-display text-3xl md:text-4xl font-bold tracking-wide mt-2">
          Usines
        </h1>
      </header>

      <main className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-8 gap-y-12 items-end justify-items-center">
          {USINES.map((u) => (
            <Usine key={u.id} usine={u} width={230} onClick={(x) => console.log("usine:", x.id)} />
          ))}
        </div>
      </main>
    </div>
  );
}

export default App;
