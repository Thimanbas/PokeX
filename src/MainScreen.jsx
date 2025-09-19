import React, { useState, useEffect } from "react";
import { getPokemons, setPokemons } from "./storage";
import PokemonCard from "./PokemonCard";
import PokemonModal from "./PokemonModal";

export default function MainScreen({ onExport, onImport }) {
  const [pokemons, setPokemonsState] = useState([]);
  const [novoPokemon, setNovoPokemon] = useState("");
  const [modalPokemon, setModalPokemon] = useState(null);
  const [startIndex, setStartIndex] = useState(0);

  useEffect(() => {
    getPokemons().then(setPokemonsState);
  }, []);

  const salvar = (lista) => {
    const ordenada = [...lista].sort(
      (a, b) => (b.favorito ? 1 : 0) - (a.favorito ? 1 : 0)
    );
    setPokemonsState(ordenada);
    setPokemons(ordenada);
  };

  const adicionarPokemon = () => {
    if (!novoPokemon.trim()) return;

    buscarDadosPokemon(novoPokemon).then((novo) => {
      if (novo) {
        salvar([...pokemons, novo]);
        setNovoPokemon("");
      }
    });
  };

  const removerPokemon = (index) => {
    const novaLista = pokemons.filter((_, i) => i !== index);
    salvar(novaLista);
  };

  const atualizarPokemon = (index, novoPokemon) => {
    const novaLista = [...pokemons];
    novaLista[index] = novoPokemon;
    salvar(novaLista);
  };

  const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1);

  const buscarMoves7Gen = async (pokemonData) => {
    const moves = {
      nivel: [],
      egg: [],
      tm: [],
      aprendidos: [],
      conhecidos: [],
    };

    const gen7Groups = ["sun-moon", "ultra-sun-ultra-moon"];

    const movesFiltrados = pokemonData.moves.filter((move) =>
      move.version_group_details.some((detail) =>
        gen7Groups.includes(detail.version_group.name)
      )
    );

    const promises = movesFiltrados.map(async (move) => {
      const resMove = await fetch(move.move.url);
      const dataMove = await resMove.json();

      move.version_group_details.forEach((detail) => {
        if (!gen7Groups.includes(detail.version_group.name)) return;

        const method = detail.move_learn_method.name;
        const level = detail.level_learned_at;

        const moveObj = {
          name: dataMove.name,
          type: dataMove.type.name,
          classe: dataMove.damage_class.name,
          description:
            dataMove.effect_entries.find((e) => e.language.name === "en")
              ?.short_effect || "",
          accuracy: dataMove.accuracy,
          power: dataMove.power,
          level: method === "level-up" ? level : undefined,
        };

        if (method === "level-up") moves.nivel.push(moveObj);
        if (method === "egg") moves.egg.push(moveObj);
        if (method === "machine") moves.tm.push(moveObj);
      });
    });

    await Promise.all(promises);

    const unique = (arr) => {
      const map = new Map();
      arr.forEach((m) => map.set(m.name, m));
      return Array.from(map.values());
    };

    moves.nivel = unique(moves.nivel);
    moves.egg = unique(moves.egg);
    moves.tm = unique(moves.tm);

    return moves;
  };

  const buscarEggMovesEvolucao = async (pokemonName) => {
    try {
      const res = await fetch(
        `https://pokeapi.co/api/v2/pokemon-species/${pokemonName}`
      );
      const species = await res.json();

      const evoRes = await fetch(species.evolution_chain.url);
      const evoData = await evoRes.json();

      const baseName = evoData.chain.species.name;

      const baseRes = await fetch(
        `https://pokeapi.co/api/v2/pokemon/${baseName}`
      );
      const baseData = await baseRes.json();
      const baseMoves = await buscarMoves7Gen(baseData);

      return baseMoves.egg;
    } catch (err) {
      console.error("Erro ao buscar egg moves da evolução:", err);
      return [];
    }
  };

  const buscarDadosPokemon = async (nome, setMovesCallback) => {
    try {
      const res = await fetch(
        `https://pokeapi.co/api/v2/pokemon/${nome.toLowerCase()}`
      );
      if (!res.ok) throw new Error("Pokémon não encontrado");
      const data = await res.json();

      const pokemonBasico = {
        nome: data.name,
        apelido: data.name,
        imagem: data.sprites.front_default,
        status: {
          hp: data.stats[0].base_stat,
          attack: data.stats[1].base_stat,
          defense: data.stats[2].base_stat,
          sp_atk: data.stats[3].base_stat,
          sp_def: data.stats[4].base_stat,
          speed: data.stats[5].base_stat,
        },
        abilities: data.abilities.map((a) => ({
          nome: a.ability.name,
          url: a.ability.url,
        })),
        abilitySelecionada: "",
        natureza: "",
        types: data.types.map((t) => ({
          nome: t.type.name,
          imagem: `https://storage.googleapis.com/pokedex-ficha/Images/Types/${capitalize(
            t.type.name
          )}IC_SM.png`,
        })),
        moves: {
          nivel: [],
          egg: [],
          tm: [],
          aprendidos: [],
          conhecidos: [],
        },
      };

      if (setMovesCallback) setMovesCallback(pokemonBasico);

      const movesDetalhados = await buscarMoves7Gen(data);
      const extraEggMoves = await buscarEggMovesEvolucao(data.name);
      movesDetalhados.egg = [...movesDetalhados.egg, ...extraEggMoves];

      if (setMovesCallback) {
        setMovesCallback({ ...pokemonBasico, moves: movesDetalhados });
      }

      return pokemonBasico;
    } catch (err) {
      alert("Erro ao buscar Pokémon");
      return null;
    }
  };

  const visiblePokemons = pokemons.slice(startIndex, startIndex + 3);

  const handlePrev = () => {
    setStartIndex((prev) => Math.max(prev - 3, 0));
  };

  const handleNext = () => {
    setStartIndex((prev) =>
      Math.min(prev + 3, Math.max(0, pokemons.length - 3))
    );
  };

  return (
    <div className="container__all">
      <div className="searchbar__container">
        <div className="buttons__import__export">
          <input
            type="file"
            id="importar-arquivo"
            accept=".json"
            style={{ display: "none" }}
            onChange={(e) => {
              const arquivo = e.target.files[0];
              if (arquivo) {
                onImport(arquivo);
                getPokemons().then(salvar);
              }
            }}
          />

          <button
            onClick={() => document.getElementById("importar-arquivo").click()}
          >
            📂
          </button>

          <button onClick={onExport}>💾</button>
        </div>
        <div className="searchbar__button">
          <input
            type="text"
            placeholder="Nome do Pokémon"
            value={novoPokemon}
            onChange={(e) => setNovoPokemon(e.target.value)}
            className="search__pokemon__input"
          />
          <button onClick={adicionarPokemon}>✔</button>
        </div>
      </div>

      <div className="carousel__container">
        <button
          className="left__buton"
          onClick={handlePrev}
          disabled={startIndex === 0}
        >
          ◀
        </button>

        <div className="card__carousel">
          {visiblePokemons.map((p, i) => (
            <PokemonCard
              key={startIndex + i}
              pokemon={p}
              onDelete={() => removerPokemon(startIndex + i)}
              onUpdate={(novo) => atualizarPokemon(startIndex + i, novo)}
            />
          ))}
        </div>

        <button
          className="right__buton"
          onClick={handleNext}
          disabled={startIndex + 3 >= pokemons.length}
        >
          ▶
        </button>
      </div>

      {modalPokemon && (
        <PokemonModal
          pokemon={modalPokemon}
          onClose={() => setModalPokemon(null)}
          onUpdate={(novo) => atualizarPokemon(modalPokemon.index, novo)}
        />
      )}
    </div>
  );
}
