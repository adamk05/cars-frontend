import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHeart as solidHeart } from '@fortawesome/free-solid-svg-icons';
import { faHeart as regularHeart } from '@fortawesome/free-regular-svg-icons';
import { deleteCarPhoto, getCarById } from '../services/carService';
import { queryKeys } from '../queries/queryKeys';
import { useAuthStore } from '../store/useAuthStore';
import { useCarUiStore } from '../store/useCarUiStore';
import { bodyTypeNames, fuelTypeNames } from '../models/car';
import CarPhotoUpload from '../components/CarPhotoUpload';

export default function CarDetailPage() {
  const { id } = useParams();
  const carId = id ?? '';

  const queryClient = useQueryClient();

  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.roles.includes('Admin') ?? false;

  const favoriteCarIdsByUser = useCarUiStore(
    (state) => state.favoriteCarIdsByUser,
  );
  const toggleFavorite = useCarUiStore((state) => state.toggleFavorite);
  const favoriteCarIds = user ? (favoriteCarIdsByUser[user.id] ?? []) : [];

  const {
    data: car,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: queryKeys.car(carId),
    queryFn: ({ signal }) => getCarById(carId, signal),
    enabled: Boolean(id),
  });

  const deletePhotoMutation = useMutation({
    mutationFn: (photoId: string) => deleteCarPhoto(carId, photoId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.car(carId),
      });
    },
  });

  if (!id) {
    return (
      <section className="p-10 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Błąd</h1>
        <p className="text-red-700 bg-red-100 border border-red-300 rounded-md p-3 mb-4">
          Brak identyfikatora samochodu.
        </p>
        <Link
          className="inline-block bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-md transition-colors"
          to="/cars"
        >
          Wróć do listy
        </Link>
      </section>
    );
  }

  if (isPending) {
    return (
      <div className="p-10">
        <p className="text-2xl">Ładowanie samochodu...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <section className="p-10 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Błąd</h1>
        <p className="text-red-700 bg-red-100 border border-red-300 rounded-md p-3 mb-4">
          {error.message}
        </p>
        <Link
          className="inline-block bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-md transition-colors"
          to="/cars"
        >
          Wróć do listy
        </Link>
      </section>
    );
  }

  if (!car) {
    return (
      <section className="p-10 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">
          Nie znaleziono samochodu
        </h1>
        <Link
          className="inline-block bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-md transition-colors"
          to="/cars"
        >
          Wróć do listy
        </Link>
      </section>
    );
  }

  const isFavorite = favoriteCarIds.includes(car.id);
  const mainPhoto = car.photos.find((photo) => photo.isMain) ?? car.photos[0];

  function handleDeletePhoto(photoId: string) {
    const confirmed = window.confirm('Czy na pewno chcesz usunąć to zdjęcie?');
    if (!confirmed) {
      return;
    }

    deletePhotoMutation.mutate(photoId);
  }

  return (
    <section className="p-10 max-w-5xl mx-auto">
      {/* Tytuł */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">
          {car.brand} {car.model}
        </h1>

        {user && (
          <button
            type="button"
            className={`flex items-center gap-2 font-medium py-2 px-4 rounded-md transition-colors cursor-pointer ${
              isFavorite
                ? 'bg-amber-400 hover:bg-amber-500 text-gray-900'
                : 'border border-amber-500 text-amber-600 hover:bg-amber-50'
            }`}
            onClick={() => toggleFavorite(user.id, car.id)}
          >
            <FontAwesomeIcon icon={isFavorite ? solidHeart : regularHeart} />
            {isFavorite ? 'Ulubiony' : 'Dodaj do ulubionych'}
          </button>
        )}
      </div>

      {/* Błąd usuwania zdjęcia */}
      {deletePhotoMutation.isError && (
        <p className="text-red-700 bg-red-100 border border-red-300 rounded-md p-3 mb-4">
          {deletePhotoMutation.error.message}
        </p>
      )}

      {/* Główne zdjęcie */}
      {mainPhoto ? (
        <div className="mb-6">
          <img
            className="w-full max-h-[420px] object-cover rounded-xl shadow-sm"
            src={mainPhoto.url}
            alt={`${car.brand} ${car.model}`}
          />
        </div>
      ) : (
        <div className="border border-gray-300 rounded-xl p-12 text-center bg-gray-100 text-gray-500 mb-6">
          Brak zdjęcia
        </div>
      )}

      {/* Dane samochodu */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Dane samochodu
        </h2>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6 text-gray-700">
          <div className="flex justify-between sm:justify-start sm:gap-4 border-b border-gray-100 pb-2">
            <dt className="font-semibold text-gray-900 sm:w-44">Marka</dt>
            <dd>{car.brand}</dd>
          </div>
          <div className="flex justify-between sm:justify-start sm:gap-4 border-b border-gray-100 pb-2">
            <dt className="font-semibold text-gray-900 sm:w-44">Model</dt>
            <dd>{car.model}</dd>
          </div>
          <div className="flex justify-between sm:justify-start sm:gap-4 border-b border-gray-100 pb-2">
            <dt className="font-semibold text-gray-900 sm:w-44">
              Liczba drzwi
            </dt>
            <dd>{car.doorsNumber}</dd>
          </div>
          <div className="flex justify-between sm:justify-start sm:gap-4 border-b border-gray-100 pb-2">
            <dt className="font-semibold text-gray-900 sm:w-44">
              Pojemność bagażnika
            </dt>
            <dd>{car.luggageCapacity} l</dd>
          </div>
          <div className="flex justify-between sm:justify-start sm:gap-4 border-b border-gray-100 pb-2">
            <dt className="font-semibold text-gray-900 sm:w-44">
              Pojemność silnika
            </dt>
            <dd>{car.engineCapacity} cm</dd>
          </div>
          <div className="flex justify-between sm:justify-start sm:gap-4 border-b border-gray-100 pb-2">
            <dt className="font-semibold text-gray-900 sm:w-44">
              Rodzaj paliwa
            </dt>
            <dd>{fuelTypeNames[car.fuelType] ?? 'Nieznany'}</dd>
          </div>
          <div className="flex justify-between sm:justify-start sm:gap-4 border-b border-gray-100 pb-2">
            <dt className="font-semibold text-gray-900 sm:w-44">
              Data produkcji
            </dt>
            <dd>{car.productionDate.substring(0, 10)}</dd>
          </div>
          <div className="flex justify-between sm:justify-start sm:gap-4 border-b border-gray-100 pb-2">
            <dt className="font-semibold text-gray-900 sm:w-44">
              Średnie spalanie
            </dt>
            <dd>{car.averageFuelConsumption} l/100 km</dd>
          </div>
          <div className="flex justify-between sm:justify-start sm:gap-4 pb-2">
            <dt className="font-semibold text-gray-900 sm:w-44">
              Typ nadwozia
            </dt>
            <dd>{bodyTypeNames[car.bodyType] ?? 'Nieznany'}</dd>
          </div>
        </dl>
      </div>

      {/* Wyposażenie */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-3">
          Wyposażenie
        </h2>

        {car.features.length === 0 ? (
          <p className="text-gray-600">Brak przypisanego wyposażenia.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {car.features.map((feature) => (
              <span
                className="bg-gray-600 text-white text-xs font-semibold px-3 py-1 rounded-full"
                key={feature.id}
              >
                {feature.name}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Galeria zdjęć */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Galeria zdjęć
        </h2>

        {car.photos.length === 0 ? (
          <p className="text-gray-600">Brak zdjęć samochodu.</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {car.photos.map((photo) => (
              <div
                className="border border-gray-200 rounded-lg overflow-hidden flex flex-col bg-white shadow-xs"
                key={photo.id}
              >
                <img
                  className="w-full h-[150px] object-cover"
                  src={photo.url}
                  alt={`Zdjęcie ${car.brand} ${car.model}`}
                />
                <div className="p-2 flex flex-col gap-2 mt-auto">
                  {photo.isMain && (
                    <span className="self-start bg-blue-600 text-white text-xs font-semibold px-2.5 py-0.5 rounded-full">
                      Główne
                    </span>
                  )}

                  {isAdmin && (
                    <button
                      type="button"
                      className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white text-sm font-medium py-1.5 px-3 rounded-md transition-colors cursor-pointer"
                      disabled={deletePhotoMutation.isPending}
                      onClick={() => handleDeletePhoto(photo.id)}
                    >
                      Usuń
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upload nowego zdjęcia */}
      <CarPhotoUpload carId={car.id} />

      {/* Akcje */}
      <div className="flex gap-3 mt-6">
        <Link
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition-colors"
          to={`/cars/${car.id}/edit`}
        >
          Edytuj
        </Link>
        <Link
          className="bg-gray-500 hover:bg-gray-600 text-white font-medium py-2 px-4 rounded-md transition-colors"
          to="/cars"
        >
          Wróć do listy
        </Link>
      </div>
    </section>
  );
}
