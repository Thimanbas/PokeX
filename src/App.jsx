import React, { useState, useEffect } from "react";
import { getPokemons, setPokemons } from "./storage";
import MainScreen from "./MainScreen";
import useAutoResize from "./useAutoResize";
export default function App() {
  useAutoResize();
  const [temDados, setTemDados] = useState(null);

  useEffect(() => {
    getPokemons().then((lista) => {
      setTemDados(lista.length > 0);
    });
  }, []);

  const comecarDoZero = () => {
    setPokemons([]).then(() => setTemDados(true));
  };

  const importarJson = (arquivo) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const dados = JSON.parse(reader.result);
        if (Array.isArray(dados)) {
          setPokemons(dados).then(() => setTemDados(true));
        } else {
          alert("Arquivo inválido!");
        }
      } catch {
        alert("Erro ao ler o arquivo!");
      }
    };
    reader.readAsText(arquivo);
  };

  const exportarJson = async () => {
    const dados = await getPokemons();
    const blob = new Blob([JSON.stringify(dados, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pokemons.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (temDados === null) return <div>Carregando...</div>;

  if (!temDados) {
    return (
      <div style={{ padding: 20 }}>
        <h2>Bem-vindo ao PokeX</h2>
        <button onClick={comecarDoZero}>Começar do zero</button>
        <br />
        <br />
        <input
          type="file"
          id="importar-arquivo"
          accept=".json"
          style={{ display: "none" }}
          onChange={(e) => {
            const arquivo = e.target.files[0];
            if (arquivo) importarJson(arquivo);
          }}
        />
        <button
          onClick={() => document.getElementById("importar-arquivo").click()}
        >
          Importar JSON
        </button>
      </div>
    );
  }

  return <MainScreen onExport={exportarJson} onImport={importarJson} />;
}
