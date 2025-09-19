import React, { useEffect, useState } from "react";
import { getPokemons, setPokemons } from "./storage";
import ReactDOM from "react-dom";
import natures from "./natures";

const TIPOS = [
  "normal",
  "fire",
  "water",
  "electric",
  "grass",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy",
];

const CLASSES = ["physical", "special", "status"];

const getTypeImg = (type) => {
  const nome = type.charAt(0).toUpperCase() + type.slice(1);
  return `https://storage.googleapis.com/pokedex-ficha/Images/Types/${nome}IC_Big.png`;
};

const getClassImg = (classe) => {
  const nome = classe.charAt(0).toUpperCase() + classe.slice(1);
  return `https://storage.googleapis.com/pokedex-ficha/Images/Icons/${nome}IC.png`;
};
const typeChart = {
  normal: { rock: 0.5, ghost: 0, steel: 0.5 },
  fire: {
    fire: 0.5,
    water: 0.5,
    grass: 2,
    ice: 2,
    bug: 2,
    rock: 0.5,
    dragon: 0.5,
    steel: 2,
  },
  water: { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  electric: {
    water: 2,
    electric: 0.5,
    grass: 0.5,
    ground: 0,
    flying: 2,
    dragon: 0.5,
  },
  grass: {
    fire: 0.5,
    water: 2,
    grass: 0.5,
    poison: 0.5,
    ground: 2,
    flying: 0.5,
    bug: 0.5,
    rock: 2,
    dragon: 0.5,
    steel: 0.5,
  },
  ice: {
    fire: 0.5,
    water: 0.5,
    grass: 2,
    ground: 2,
    flying: 2,
    dragon: 2,
    steel: 0.5,
    ice: 0.5,
  },
  fighting: {
    normal: 2,
    ice: 2,
    rock: 2,
    dark: 2,
    steel: 2,
    poison: 0.5,
    flying: 0.5,
    psychic: 0.5,
    bug: 0.5,
    fairy: 0.5,
    ghost: 0,
  },
  poison: {
    grass: 2,
    fairy: 2,
    poison: 0.5,
    ground: 0.5,
    rock: 0.5,
    ghost: 0.5,
    steel: 0,
  },
  ground: {
    fire: 2,
    electric: 2,
    grass: 0.5,
    poison: 2,
    flying: 0,
    bug: 0.5,
    rock: 2,
    steel: 2,
  },
  flying: {
    electric: 0.5,
    grass: 2,
    fighting: 2,
    bug: 2,
    rock: 0.5,
    steel: 0.5,
  },
  psychic: { fighting: 2, poison: 2, psychic: 0.5, steel: 0.5, dark: 0 },
  bug: {
    fire: 0.5,
    grass: 2,
    fighting: 0.5,
    poison: 0.5,
    flying: 0.5,
    psychic: 2,
    ghost: 0.5,
    dark: 2,
    steel: 0.5,
    fairy: 0.5,
  },
  rock: {
    fire: 2,
    ice: 2,
    fighting: 0.5,
    ground: 0.5,
    flying: 2,
    bug: 2,
    steel: 0.5,
  },
  ghost: { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon: { dragon: 2, steel: 0.5, fairy: 0 },
  dark: { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel: {
    fire: 0.5,
    water: 0.5,
    electric: 0.5,
    ice: 2,
    rock: 2,
    fairy: 2,
    steel: 0.5,
  },
  fairy: {
    fire: 0.5,
    fighting: 2,
    poison: 0.5,
    dragon: 2,
    dark: 2,
    steel: 0.5,
  },
};

export default function PokemonModal({
  pokemon,
  onClose,
  onUpdate,
  portalTarget,
}) {
  const [extraInfo, setExtraInfo] = useState({});
  const [moves, setMoves] = useState({
    nivel: [],
    egg: [],
    tm: [],
    aprendidos: [],
    conhecidos: [],
  });
  const [abaAtiva, setAbaAtiva] = useState("conhecidos");

  const [novoMove, setNovoMove] = useState({
    name: "",
    description: "",
    type: "normal",
    classe: "physical",
    accuracy: "",
    power: "",
  });

  function calcEffectiveness(attackingType, defenderTypes) {
    return defenderTypes.reduce((multiplier, defType) => {
      const def = typeof defType === "string" ? defType : defType?.nome;
      const effectiveness = typeChart[attackingType]?.[def] ?? 1;
      return multiplier * effectiveness;
    }, 1);
  }

  const [abilityDesc, setAbilityDesc] = useState("");
  const [natureDesc, setNatureDesc] = useState("");
  const [loadingMoves, setLoadingMoves] = useState(false);
  useEffect(() => {
    const buscarMoves = async () => {
      if (!pokemon) return;
      setLoadingMoves(true);

      try {
        const res = await fetch(
          `https://pokeapi.co/api/v2/pokemon/${pokemon.nome.toLowerCase()}`
        );
        const data = await res.json();

        let movesDetalhados = await buscarMoves7Gen(data);

        const extraEggMoves = await buscarEggMovesEvolucao(data.name);
        movesDetalhados.egg = [...movesDetalhados.egg, ...extraEggMoves];

        const unique = (arr) => {
          const map = new Map();
          arr.forEach((m) => map.set(m.name, m));
          return Array.from(map.values());
        };

        movesDetalhados.nivel = unique(movesDetalhados.nivel);
        movesDetalhados.egg = unique(movesDetalhados.egg);
        movesDetalhados.tm = unique(movesDetalhados.tm);

        setMoves(movesDetalhados);
      } catch (err) {
        console.error("Erro ao buscar moves:", err);
      } finally {
        setLoadingMoves(false);
      }
    };

    buscarMoves();
  }, [pokemon]);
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
  useEffect(() => {
    if (pokemon?.abilitySelecionada) {
      fetch(
        `https://pokeapi.co/api/v2/ability/${pokemon.abilitySelecionada
          .toLowerCase()
          .replace(" ", "-")}`
      )
        .then((res) => res.json())
        .then((data) => {
          const desc = data.effect_entries.find(
            (e) => e.language.name === "en"
          )?.short_effect;
          setAbilityDesc(desc || "Descrição não encontrada.");
        })
        .catch(() => setAbilityDesc("Erro ao carregar descrição da ability."));
    }
  }, [pokemon?.abilitySelecionada]);

  useEffect(() => {
    if (pokemon?.natureza) {
      const nat = natures.find((n) => n.code === pokemon.natureza);
      if (nat) {
        setNatureDesc(nat);
      } else {
        setNatureDesc("Descrição não encontrada.");
      }
    }
  }, [pokemon?.natureza]);

  useEffect(() => {
    getPokemons().then((lista) => {
      const salvo = lista.find((p) => p.nome === pokemon.nome);
      if (salvo?.moves) {
        setMoves(salvo.moves);
      }
    });
  }, [pokemon]);

  const toggleEggConhecidos = () => {
    setMoves((prev) => {
      const todosPresentes = prev.egg.every((egg) =>
        prev.conhecidos.some((c) => c.name === egg.name)
      );

      const novos = {
        ...prev,
        conhecidos: todosPresentes
          ? prev.conhecidos.filter(
              (c) => !prev.egg.some((egg) => egg.name === c.name)
            )
          : [
              ...prev.conhecidos,
              ...prev.egg.filter(
                (egg) => !prev.conhecidos.some((c) => c.name === egg.name)
              ),
            ],
      };

      salvarNoCache(novos);
      return novos;
    });
  };

  const toggleTMConhecido = (move) => {
    setMoves((prev) => {
      const jaTem = prev.conhecidos.find((m) => m.name === move.name);
      const novos = {
        ...prev,
        conhecidos: jaTem
          ? prev.conhecidos.filter((m) => m.name !== move.name)
          : [...prev.conhecidos, move],
      };
      salvarNoCache(novos);
      return novos;
    });
  };

  const adicionarAprendido = () => {
    if (!novoMove.name) return;
    setMoves((prev) => {
      const novos = {
        ...prev,
        aprendidos: [...prev.aprendidos, novoMove],
        conhecidos: [...prev.conhecidos, novoMove],
      };
      salvarNoCache(novos);
      return novos;
    });
    setNovoMove({
      name: "",
      description: "",
      type: "normal",
      classe: "physical",
      accuracy: "",
      power: "",
    });
  };
  const ordenarMovesPorLevel = (movesArray) => {
    return [...movesArray].sort((a, b) => {
      if (a.level != null && b.level != null) return a.level - b.level;
      if (a.level != null) return -1;
      if (b.level != null) return 1;
      return 0;
    });
  };

  const salvarNoCache = (novosMoves) => {
    getPokemons().then((lista) => {
      const novaLista = lista.map((p) =>
        p.nome === pokemon.nome ? { ...p, moves: novosMoves } : p
      );
      setPokemons(novaLista);
      onUpdate?.({ ...pokemon, moves: novosMoves });
    });
  };

  if (!pokemon) return null;

  const renderMove = (move, extra = null, index = 0) => (
    <div
      key={`${move.name}-${move.level ?? "none"}-${index}`}
      className={`move-card tipo-${move.type}`}
    >
      <strong>{move.name}</strong>{" "}
      {move.level ? <span>(Lv {move.level})</span> : null}
      <div className="move-header">
        {move.type && (
          <img
            src={getTypeImg(move.type)}
            alt={move.type}
            className="move-type"
          />
        )}
        {move.classe && (
          <img
            src={getClassImg(move.classe)}
            alt={move.classe}
            className="move-class"
          />
        )}
      </div>
      <div className="move-description">{move.description}</div>
      <div className="move-stats">
        Accuracy: {move.accuracy ?? "–"} | Power: {move.power ?? "–"}
      </div>
      {extra}
    </div>
  );

  return ReactDOM.createPortal(
    <div className="modal">
      <div className="type-effectiveness">
        <div className="effectiveness-table">
          <table>
            <thead>
              <tr>
                {Object.keys(typeChart).map((attackingType) => (
                  <th key={attackingType}>
                    <img src={getTypeImg(attackingType)} alt={attackingType} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {Object.keys(typeChart).map((attackingType) => {
                  const multiplier = calcEffectiveness(
                    attackingType,
                    pokemon.types || []
                  );

                  const effectivenessClass =
                    multiplier === 0
                      ? "imu"
                      : multiplier === 0.25
                      ? "quart"
                      : multiplier === 0.5
                      ? "half"
                      : multiplier === 1
                      ? "normal"
                      : multiplier === 2
                      ? "double"
                      : multiplier === 4
                      ? "four"
                      : "";

                  return (
                    <td key={attackingType} className={effectivenessClass}>
                      {multiplier === 0
                        ? "0×"
                        : multiplier === 0.25
                        ? "0.25×"
                        : multiplier === 0.5
                        ? "0.5×"
                        : multiplier === 2
                        ? "2×"
                        : multiplier === 4
                        ? "4×"
                        : "1×"}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div className="modal__container">
        <div className="container__vertical">
          <div className="container__name__image__inf">
            <div className="Image__name">
              <h2>{pokemon.apelido || pokemon.nome}</h2>
              {pokemon.imagem && (
                <img src={pokemon.imagem} alt={pokemon.nome} />
              )}
            </div>
            <div className="weight__Height">
              {extraInfo.peso && (
                <p>
                  <strong>P(kg):</strong> {extraInfo.peso / 10} kg
                </p>
              )}
              {extraInfo.altura && (
                <p>
                  <strong>A(cm):</strong> {extraInfo.altura / 10} m
                </p>
              )}
            </div>
          </div>
          <div className="types__container">
            {pokemon.types?.map((t, i) => (
              <img
                key={i}
                src={getTypeImg(t?.nome)}
                alt={t?.nome || "unknown"}
                className="pokemon-type-icon"
              />
            ))}
          </div>

          <div className="ability__nature">
            {pokemon.abilitySelecionada && (
              <>
                <p>
                  <strong>Ability:</strong> {pokemon.abilitySelecionada}
                </p>
                <div className="ability-desc">{abilityDesc}</div>
              </>
            )}
            {pokemon.natureza && (
              <>
                <p>
                  <strong>Natureza:</strong> {pokemon.natureza}
                </p>
                <div className="nature-desc">
                  <div className="nature-desc-title">
                    {natureDesc.name} - {natureDesc.effectName}:
                    {natureDesc.statBuff}
                  </div>
                  <span className="deep-blue-text">
                    {natureDesc.characteristic}
                  </span>
                  <div className="nature-desc-info">
                    <span className="deep-blue-text">
                      Afeição +90%: {natureDesc.affBuff}
                    </span>
                    <span className="deep-red-text">
                      Afeição -70%: {natureDesc.affDebuff}
                    </span>
                    <span className="deep-blue-text">
                      Fora das batalhas +70%: {natureDesc.battleBuff}
                    </span>
                    <span className="deep-red-text">
                      Fora das batalhas -70%: {natureDesc.battleDebuff}
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="horizontal__container">
          <div className="container__horizontal__one">
            <h3>Stats</h3>
            <div className="container__status__box">
              {pokemon.status &&
                Object.keys(pokemon.status).map((key) => (
                  <div className="status__container" key={key}>
                    <div>{key}:</div>
                    <div className="status__box">
                      <span className="deep-blue-text">
                        {Math.floor(pokemon.status[key] / 10)}
                      </span>
                      <span className="deep-red-text">
                        {Math.floor(pokemon.status[key] % 10)}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* moves aqui */}
          <div className="container__horizontal__two">
            <div className="moves__section">
              <div className="moves-tabs">
                {["conhecidos", "egg", "tm", "aprendidos"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setAbaAtiva(tab)}
                    className={`tab-btn ${abaAtiva === tab ? "active" : ""}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <div className="move-list">
                {loadingMoves ? (
                  <p>Carregando moves...</p>
                ) : (
                  <>
                    {abaAtiva === "conhecidos" &&
                      ordenarMovesPorLevel(moves.nivel).map((m, i) =>
                        renderMove(m, null, i)
                      )}
                    {abaAtiva === "conhecidos" &&
                      ordenarMovesPorLevel(moves.conhecidos).map((m, i) =>
                        renderMove(m, null, i)
                      )}
                    {abaAtiva === "egg" && (
                      <>
                        <button
                          onClick={toggleEggConhecidos}
                          className="egg-btn"
                        >
                          {moves.egg.every((egg) =>
                            moves.conhecidos.some((c) => c.name === egg.name)
                          )
                            ? "Remover todos dos conhecidos"
                            : "Adicionar todos aos conhecidos"}
                        </button>
                        {moves.egg.map((m, i) => renderMove(m, null, i))}
                      </>
                    )}
                    {abaAtiva === "tm" &&
                      moves.tm.map((m, i) =>
                        renderMove(
                          m,
                          <label className="pokebola-checkbox">
                            <input
                              className="input-checkbox"
                              type="checkbox"
                              checked={moves.conhecidos.some(
                                (c) => c.name === m.name
                              )}
                              onChange={() => toggleTMConhecido(m)}
                            />
                            <span className="pokebola"></span>
                          </label>,
                          i
                        )
                      )}
                    {abaAtiva === "aprendidos" && (
                      <>
                        <div className="aprendido-form">
                          <div>
                            <input
                              placeholder="Nome"
                              value={novoMove.name}
                              onChange={(e) =>
                                setNovoMove({
                                  ...novoMove,
                                  name: e.target.value,
                                })
                              }
                            />
                            <input
                              placeholder="Descrição"
                              value={novoMove.description}
                              onChange={(e) =>
                                setNovoMove({
                                  ...novoMove,
                                  description: e.target.value,
                                })
                              }
                            />
                          </div>
                          <div>
                            <label>
                              Tipo:
                              <select
                                value={novoMove.type}
                                onChange={(e) =>
                                  setNovoMove({
                                    ...novoMove,
                                    type: e.target.value,
                                  })
                                }
                              >
                                {TIPOS.map((t) => (
                                  <option key={t} value={t}>
                                    {t}
                                  </option>
                                ))}
                              </select>
                              <img
                                src={getTypeImg(novoMove.type)}
                                alt={novoMove.type}
                                style={{ width: 50, marginLeft: 5 }}
                              />
                            </label>
                            <label>
                              Classe:
                              <select
                                value={novoMove.classe}
                                onChange={(e) =>
                                  setNovoMove({
                                    ...novoMove,
                                    classe: e.target.value,
                                  })
                                }
                              >
                                {CLASSES.map((c) => (
                                  <option key={c} value={c}>
                                    {c}
                                  </option>
                                ))}
                              </select>
                              <img
                                src={getClassImg(novoMove.classe)}
                                alt={novoMove.classe}
                                style={{ width: 22, marginLeft: 5 }}
                              />
                            </label>
                          </div>
                          <div>
                            <input
                              type="number"
                              placeholder="Accuracy"
                              value={novoMove.accuracy}
                              onChange={(e) =>
                                setNovoMove({
                                  ...novoMove,
                                  accuracy: e.target.value,
                                })
                              }
                            />
                            <input
                              type="number"
                              placeholder="Power"
                              value={novoMove.power}
                              onChange={(e) =>
                                setNovoMove({
                                  ...novoMove,
                                  power: e.target.value,
                                })
                              }
                            />
                          </div>
                          <button onClick={adicionarAprendido}>
                            Adicionar
                          </button>
                        </div>
                      </>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <button onClick={onClose} style={{ position: "absolute", left: 705 }}>
          Fechar
        </button>
      </div>
    </div>,
    portalTarget || document.body
  );
}
