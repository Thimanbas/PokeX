export function getPokemons() {
  return new Promise((resolve) => {
    if (window.chrome && chrome.storage) {
      chrome.storage.local.get("pokemons", (result) => {
        resolve(result.pokemons || []);
      });
    } else {
      const data = localStorage.getItem("pokemons");
      resolve(data ? JSON.parse(data) : []);
    }
  });
}

export function setPokemons(pokemons) {
  return new Promise((resolve) => {
    if (window.chrome && chrome.storage) {
      chrome.storage.local.set({ pokemons }, () => resolve());
    } else {
      localStorage.setItem("pokemons", JSON.stringify(pokemons));
      resolve();
    }
  });
}
