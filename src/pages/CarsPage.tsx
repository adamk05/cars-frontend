import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import CarCard from '../components/CarCard';
import { deleteCar, getCars } from '../services/carService';
import { useCarUiStore } from '../store/useCarUiStore';
import { useAuthStore } from '../store/useAuthStore';
import { queryKeys } from '../queries/queryKeys';

export default function CarsPage() {
  const queryClient = useQueryClient();

  const {
    data: cars = [],
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: queryKeys.cars,
    queryFn: ({ signal }) => getCars(signal),
  });

  const user = useAuthStore((state) => state.user);

  const searchTerm = useCarUiStore((state) => state.searchTerm);
  const setSearchTerm = useCarUiStore((state) => state.setSearchTerm);
  const showFavoritesOnly = useCarUiStore((state) => state.showFavoritesOnly);
  const setShowFavoritesOnly = useCarUiStore(
    (state) => state.setShowFavoritesOnly,
  );
  const favoriteCarIdsByUser = useCarUiStore(
    (state) => state.favoriteCarIdsByUser,
  );
  const removeFavorite = useCarUiStore((state) => state.removeFavorite);

  const favoriteCarIds = user ? (favoriteCarIdsByUser[user.id] ?? []) : [];

  const deleteMutation = useMutation({
    mutationFn: deleteCar,
    onSuccess: (_data, deletedCarId) => {
      if (user) {
        removeFavorite(user.id, deletedCarId);
      }

      queryClient.invalidateQueries({
        queryKey: queryKeys.cars,
      });
    },
  });

  const normalizedSearch = searchTerm.trim().toLowerCase();

  const visibleCars = cars.filter((car) => {
    const matchesSearch =
      car.brand.toLowerCase().includes(normalizedSearch) ||
      car.model.toLowerCase().includes(normalizedSearch);

    const matchesFavorite =
      !showFavoritesOnly || favoriteCarIds.includes(car.id);

    return matchesSearch && matchesFavorite;
  });

  function handleDelete(id: string) {
    const confirmed = window.confirm(
      'Czy na pewno chcesz usunąć ten samochód?',
    );

    if (!confirmed) {
      return;
    }

    deleteMutation.mutate(id);
  }

  if (isPending) {
    return (
      <div className="p-10">
        <span className="text-2xl">Ładowanie samochodów...</span>
      </div>
    );
  }

  if (isError) {
    return (
      <section className="p-10">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Samochody</h1>
        <p className="text-red-700 bg-red-100 border border-red-300 rounded-md p-3">
          {error.message}
        </p>
      </section>
    );
  }

  return (
    <section className="p-10 w-full">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Samochody</h1>

      {deleteMutation.isError && (
        <p className="text-red-700 bg-red-100 border border-red-300 rounded-md p-3 mb-4">
          {deleteMutation.error.message}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-5 mb-4">
        <input
          type="search"
          placeholder="Szukaj po marce lub modelu..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          className="w-full sm:w-72 border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />

        <label className="flex items-center gap-2 text-gray-700 cursor-pointer">
          <input
            type="checkbox"
            checked={showFavoritesOnly}
            onChange={(event) => setShowFavoritesOnly(event.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          Tylko ulubione
        </label>
      </div>

      <p className="text-sm text-gray-600 mb-6">
        Wyświetlono: {visibleCars.length} z {cars.length}
      </p>

      {visibleCars.length === 0 ? (
        <p className="text-xl text-gray-700">
          Brak samochodów spełniających kryteria.
        </p>
      ) : (
        <div className="flex flex-row flex-wrap gap-10">
          {visibleCars.map((car) => (
            <CarCard key={car.id} car={car} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </section>
  );
}
