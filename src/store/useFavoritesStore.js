import { create } from "zustand";

const useFavoritesStore = create((set) => ({
  favorites: ["Alexandria"],

  addFavorite: (cityName) =>
    set((state) => {
      const cleanName = cityName.trim();
      if (!cleanName) return state;
      const exists = state.favorites.some(
        (item) => item.toLowerCase() === cleanName.toLowerCase()
      );
      if (exists) return state;
      return { favorites: [...state.favorites, cleanName] };
    }),

  removeFavorite: (cityName) =>
    set((state) => ({
      favorites: state.favorites.filter((item) => item !== cityName),
    })),
}));

export default useFavoritesStore;