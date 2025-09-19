import React, { useEffect, useState } from "react";
import natures from "./natures";
import ReactDOM from "react-dom/client";
import PokemonModal from "./PokemonModal";

const NATURES = [
  "T1 +1x ATK",
  "T2 +1x Sp. Atk",
  "T3 +1x Spe",
  "T4 +1x Def",
  "T5 +1x Sp. Def",
  "T6 +1x Crit",
  "T7 +1x Hp",
  "T8 +1x Sp. Atk",
  "T9 +1x Hp",
];
const GENDERS = [
  {
    nome: "male",
    imagem:
      "https://storage.googleapis.com/pokedex-ficha/Images/Icons/male.png",
  },
  {
    nome: "female",
    imagem:
      "https://storage.googleapis.com/pokedex-ficha/Images/Icons/female.png",
  },
  {
    nome: "genderless",
    imagem:
      "https://storage.googleapis.com/pokedex-ficha/Images/Icons/genderless.png",
  },
];
const TYPES = [
  "normal",
  "fire",
  "water",
  "grass",
  "electric",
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

const EXTRA_STATUS_KEYS = ["Hit", "Ddg", "Crit"];

export default function PokemonCard({ pokemon, onUpdate, onDelete, onClick }) {
  const [editandoGenero, setEditandoGenero] = useState(false);
  const [expandido, setExpandido] = useState(false);
  const [editandoTipo, setEditandoTipo] = useState(null);
  useEffect(() => {
    const statusAtual = pokemon.status || {};
    const patch = {};

    EXTRA_STATUS_KEYS.forEach((k) => {
      if (statusAtual[k] === undefined) patch[k] = 0;
    });

    if (!pokemon.status && Object.keys(patch).length) {
      onUpdate({ ...pokemon, status: { ...patch } });
      return;
    }

    if (pokemon.status && Object.keys(patch).length) {
      onUpdate({ ...pokemon, status: { ...pokemon.status, ...patch } });
    }
  }, [pokemon.status]);

  const atualizarTipo = (idx, novoTipo) => {
    const novoTypes = [...pokemon.types];
    novoTypes[idx] = {
      nome: novoTipo,
      imagem: `https://storage.googleapis.com/pokedex-ficha/Images/Types/${
        novoTipo.charAt(0).toUpperCase() + novoTipo.slice(1)
      }IC_SM.png`,
    };
    atualizar({ types: novoTypes });
    setEditandoTipo(null);
  };

  const atualizar = (novoValor) => {
    onUpdate({ ...pokemon, ...novoValor });
  };

  const atualizarGenero = (novoGenero) => {
    const generoSelecionado = GENDERS.find((g) => g.nome === novoGenero);
    atualizar({ genero: generoSelecionado });
    setEditandoGenero(false);
  };

  const aplicarNature = (natureCode) => {
    const nat = natures.find((n) => n.code === natureCode);
    if (!nat) return;

    let novoStatus = { ...pokemon.status };
    let boostedKey = null;

    if (nat.statBuff.includes("Attack") && !nat.statBuff.includes("Sp.")) {
      novoStatus.attack = (novoStatus.attack || 0) + 50;
      boostedKey = "attack";
    } else if (nat.statBuff.includes("Sp.Atk")) {
      novoStatus.sp_atk = (novoStatus.sp_atk || 0) + 50;
      boostedKey = "sp_atk";
    } else if (
      nat.statBuff.includes("Defense") &&
      !nat.statBuff.includes("Sp.")
    ) {
      novoStatus.defense = (novoStatus.defense || 0) + 50;
      boostedKey = "defense";
    } else if (nat.statBuff.includes("Sp.Def")) {
      novoStatus.sp_def = (novoStatus.sp_def || 0) + 50;
      boostedKey = "sp_def";
    } else if (nat.statBuff.includes("Speed")) {
      novoStatus.speed = (novoStatus.speed || 0) + 50;
      boostedKey = "speed";
    } else if (nat.statBuff.includes("HP")) {
      novoStatus.hp = (novoStatus.hp || 0) + 50;
      boostedKey = "hp";
    } else if (nat.statBuff.includes("Crit")) {
      novoStatus.Crit = (novoStatus.Crit || 0) + 50;
      boostedKey = "Crit";
    }

    atualizar({
      natureza: natureCode,
      status: novoStatus,
      boostedKey,
    });
  };

  let clickTimer = null;

  const handleImageClick = () => {
    if (clickTimer) {
      clearTimeout(clickTimer);
      clickTimer = null;

      const novaJanela = window.open(
        "",
        "_blank",
        "width=800,height=900, overflow=auto"
      );
      if (novaJanela) {
        const container = novaJanela.document.createElement("div");
        novaJanela.document.body.appendChild(container);

        document
          .querySelectorAll('link[rel="stylesheet"], style')
          .forEach((style) => {
            novaJanela.document.head.appendChild(style.cloneNode(true));
          });

        const root = ReactDOM.createRoot(container);
        root.render(
          <PokemonModal
            pokemon={pokemon}
            onClose={() => novaJanela.close()}
            onUpdate={onUpdate}
            portalTarget={novaJanela.document.body}
          />
        );

        novaJanela.focus();
      }
    } else {
      expandido == true
        ? (document.body.style = "max-height:345px;")
        : (document.body.style = "max-height:600px");
      clickTimer = null;
      clickTimer = setTimeout(() => {
        setExpandido(!expandido);
      }, 200);
    }
  };

  const statusOrder = (() => {
    const keys = Object.keys(pokemon.status || {});
    const semExtras = keys.filter((k) => !EXTRA_STATUS_KEYS.includes(k));
    return [...semExtras, ...EXTRA_STATUS_KEYS];
  })();

  return (
    <div
      className={`pokemon__card__container ${expandido ? "regular" : "mini"}`}
    >
      <div className="pokemon__name__star__box">
        {/* Gênero */}
        <div
          className="gender__container"
          onClick={() => setEditandoGenero(!editandoGenero)}
        >
          {pokemon.genero?.imagem && (
            <img src={pokemon.genero.imagem} alt={pokemon.genero.nome} />
          )}
        </div>

        {editandoGenero && (
          <select
            value={pokemon.genero?.nome || ""}
            onChange={(e) => atualizarGenero(e.target.value)}
          >
            <option value="">Selecione</option>
            {GENDERS.map((g) => (
              <option key={g.nome} value={g.nome}>
                {g.nome}
              </option>
            ))}
          </select>
        )}

        <input
          className="pokemon__name__input"
          type="text"
          value={pokemon.apelido || pokemon.nome || ""}
          placeholder="Nome"
          onChange={(e) => atualizar({ apelido: e.target.value })}
        />

        {/* Favorito */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            atualizar({ favorito: !pokemon.favorito });
          }}
          style={{
            background: "none",
            cursor: "pointer",
            color: pokemon.favorito ? "gold" : "#ccc",
          }}
          className="favorite__star"
        >
          ★
        </button>
      </div>

      {/* Imagem */}
      <div className="basic__container">
        <div className="basic__container__image">
          {pokemon.imagem && (
            <img
              src={pokemon.imagem}
              alt={pokemon.nome}
              onClick={handleImageClick}
            />
          )}
        </div>
      </div>

      {/* Abilities + Nature */}
      <div className="container__abilities__nature">
        {pokemon.abilities && pokemon.abilities.length > 0 && (
          <div className="container__abilities">
            <select
              value={pokemon.abilitySelecionada || ""}
              onChange={(e) =>
                atualizar({ abilitySelecionada: e.target.value })
              }
            >
              <option value="">Ability</option>
              {pokemon.abilities.map((a, i) => (
                <option key={i} value={a.nome}>
                  {a.nome}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="container__nature">
          <select
            value={pokemon.natureza || ""}
            onChange={(e) => aplicarNature(e.target.value)}
            style={{ minWidth: 80 }}
          >
            <option value="">Nature</option>
            {natures.map((nat) => (
              <option key={nat.code} value={nat.code}>
                {nat.name} ({nat.statBuff})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tipos */}
      <div className="container__types">
        {pokemon.types?.map((t, idx) => (
          <div key={idx} className={`type__${idx + 1}`}>
            {editandoTipo === idx ? (
              <select
                value={t.nome}
                onChange={(e) => atualizarTipo(idx, e.target.value)}
                onBlur={() => setEditandoTipo(null)}
                autoFocus
              >
                {TYPES.map((tipo) => (
                  <option key={tipo} value={tipo}>
                    {tipo}
                  </option>
                ))}
              </select>
            ) : (
              <img
                src={t.imagem}
                alt={t.nome}
                onClick={() => setEditandoTipo(idx)}
                style={{ cursor: "pointer" }}
              />
            )}
          </div>
        ))}

        {pokemon.types?.length === 1 && (
          <button
            onClick={() => {
              const novoTipo = {
                nome: "normal",
                imagem:
                  "https://storage.googleapis.com/pokedex-ficha/Images/Types/NormalIC_SM.png",
              };
              atualizar({ types: [...pokemon.types, novoTipo] });
              setEditandoTipo(1);
            }}
            className="add__type__button"
            style={{ marginTop: 4 }}
          >
            + tipo
          </button>
        )}
      </div>

      {expandido && (
        <>
          {pokemon.status && (
            <div className="container__status">
              {statusOrder.map((key) => (
                <div key={key} className="container__status__box">
                  <label>
                    {key}{" "}
                    {pokemon.boostedKey === key && (
                      <span style={{ color: "green" }}>●</span>
                    )}
                    :
                  </label>
                  <input
                    type="number"
                    value={pokemon.status[key]}
                    onChange={(e) =>
                      atualizar({
                        status: {
                          ...pokemon.status,
                          [key]: parseInt(e.target.value) || 0,
                        },
                      })
                    }
                    style={{ width: 40 }}
                  />
                </div>
              ))}
            </div>
          )}
          <button onClick={onDelete} className="button__delete">
            Remover
          </button>
        </>
      )}
    </div>
  );
}
