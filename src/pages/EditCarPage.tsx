import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router';
import type { CarFormValues } from '../models/CarFormValues';
import { getCarById, getFeatures, updateCar } from '../services/carService';
import { queryKeys } from '../queries/queryKeys';

export default function EditCarPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const carId = id ?? '';

  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CarFormValues>({
    defaultValues: {
      brand: '',
      model: '',
      doorsNumber: 5,
      luggageCapacity: 0,
      engineCapacity: 0,
      fuelType: 0,
      productionDate: '',
      averageFuelConsumption: 0,
      bodyType: 0,
      featureIds: [],
    },
  });

  const {
    data: car,
    isPending: isCarPending,
    isError: isCarError,
    error: carError,
  } = useQuery({
    queryKey: queryKeys.car(carId),
    queryFn: ({ signal }) => getCarById(carId, signal),
    enabled: Boolean(id),
  });

  const {
    data: features = [],
    isPending: areFeaturesPending,
    isError: areFeaturesError,
    error: featuresError,
  } = useQuery({
    queryKey: queryKeys.features,
    queryFn: ({ signal }) => getFeatures(signal),
  });

  useEffect(() => {
    if (!car) {
      return;
    }

    reset({
      brand: car.brand,
      model: car.model,
      doorsNumber: car.doorsNumber,
      luggageCapacity: car.luggageCapacity,
      engineCapacity: car.engineCapacity,
      fuelType: car.fuelType,
      productionDate: car.productionDate.substring(0, 10),
      averageFuelConsumption: car.averageFuelConsumption,
      bodyType: car.bodyType,
      featureIds: car.features.map((feature) => feature.id),
    });
  }, [car, reset]);

  const updateMutation = useMutation({
    mutationFn: (values: CarFormValues) => updateCar(carId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.cars,
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.car(carId),
      });
      navigate(`/cars/${carId}`);
    },
  });

  function onSubmit(values: CarFormValues) {
    updateMutation.mutate(values);
  }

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

  if (isCarPending) {
    return (
      <div className="p-10">
        <p className="text-2xl">Ładowanie samochodu...</p>
      </div>
    );
  }

  if (isCarError) {
    return (
      <section className="p-10 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Błąd</h1>
        <p className="text-red-700 bg-red-100 border border-red-300 rounded-md p-3 mb-4">
          {carError.message}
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

  return (
    <section className="p-10 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Edytuj samochód</h1>

      {updateMutation.isError && (
        <p className="text-red-700 bg-red-100 border border-red-300 rounded-md p-3 mb-4">
          {updateMutation.error.message}
        </p>
      )}

      <form
        className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 grid grid-cols-1 md:grid-cols-2 gap-6"
        onSubmit={handleSubmit(onSubmit)}
      >
        {/* Marka */}
        <div className="flex flex-col">
          <label className="text-sm font-medium text-gray-700 mb-1">Marka</label>
          <input
            className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            {...register('brand', {
              required: 'Marka jest wymagana',
              minLength: {
                value: 2,
                message: 'Marka musi mieć co najmniej 2 znaki',
              },
            })}
          />
          {errors.brand && (
            <p className="text-red-600 text-sm mt-1">{errors.brand.message}</p>
          )}
        </div>

        {/* Model */}
        <div className="flex flex-col">
          <label className="text-sm font-medium text-gray-700 mb-1">Model</label>
          <input
            className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            {...register('model', {
              required: 'Model jest wymagany',
              minLength: {
                value: 1,
                message: 'Podaj model samochodu',
              },
            })}
          />
          {errors.model && (
            <p className="text-red-600 text-sm mt-1">{errors.model.message}</p>
          )}
        </div>

        {/* Liczba drzwi */}
        <div className="flex flex-col">
          <label className="text-sm font-medium text-gray-700 mb-1">
            Liczba drzwi
          </label>
          <input
            className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            type="number"
            {...register('doorsNumber', {
              valueAsNumber: true,
              required: 'Podaj liczbę drzwi',
              min: {
                value: 2,
                message: 'Minimum 2 drzwi',
              },
              max: {
                value: 5,
                message: 'Maksimum 5 drzwi',
              },
            })}
          />
          {errors.doorsNumber && (
            <p className="text-red-600 text-sm mt-1">
              {errors.doorsNumber.message}
            </p>
          )}
        </div>

        {/* Pojemność bagażnika */}
        <div className="flex flex-col">
          <label className="text-sm font-medium text-gray-700 mb-1">
            Pojemność bagażnika [l]
          </label>
          <input
            className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            type="number"
            {...register('luggageCapacity', {
              valueAsNumber: true,
              required: 'Podaj pojemność bagażnika',
              min: {
                value: 0,
                message: 'Wartość nie może być ujemna',
              },
            })}
          />
          {errors.luggageCapacity && (
            <p className="text-red-600 text-sm mt-1">
              {errors.luggageCapacity.message}
            </p>
          )}
        </div>

        {/* Pojemność silnika */}
        <div className="flex flex-col">
          <label className="text-sm font-medium text-gray-700 mb-1">
            Pojemność silnika [cm]
          </label>
          <input
            className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            type="number"
            {...register('engineCapacity', {
              valueAsNumber: true,
              required: 'Podaj pojemność silnika',
              min: {
                value: 1,
                message: 'Wartość musi być dodatnia',
              },
            })}
          />
          {errors.engineCapacity && (
            <p className="text-red-600 text-sm mt-1">
              {errors.engineCapacity.message}
            </p>
          )}
        </div>

        {/* Paliwo */}
        <div className="flex flex-col">
          <label className="text-sm font-medium text-gray-700 mb-1">
            Rodzaj paliwa
          </label>
          <select
            className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            {...register('fuelType', {
              valueAsNumber: true,
            })}
          >
            <option value="0">Petrol</option>
            <option value="1">Diesel</option>
            <option value="2">Hybrid</option>
            <option value="3">Electric</option>
            <option value="4">LPG</option>
          </select>
        </div>

        {/* Data produkcji */}
        <div className="flex flex-col">
          <label className="text-sm font-medium text-gray-700 mb-1">
            Data produkcji
          </label>
          <input
            className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            type="date"
            {...register('productionDate', {
              required: 'Podaj datę produkcji',
            })}
          />
          {errors.productionDate && (
            <p className="text-red-600 text-sm mt-1">
              {errors.productionDate.message}
            </p>
          )}
        </div>

        {/* Spalanie */}
        <div className="flex flex-col">
          <label className="text-sm font-medium text-gray-700 mb-1">
            Średnie spalanie [l/100 km]
          </label>
          <input
            className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            type="number"
            step="0.1"
            {...register('averageFuelConsumption', {
              valueAsNumber: true,
              required: 'Podaj średnie spalanie',
              min: {
                value: 0.1,
                message: 'Wartość musi być dodatnia',
              },
            })}
          />
          {errors.averageFuelConsumption && (
            <p className="text-red-600 text-sm mt-1">
              {errors.averageFuelConsumption.message}
            </p>
          )}
        </div>

        {/* Nadwozie */}
        <div className="flex flex-col md:col-span-2">
          <label className="text-sm font-medium text-gray-700 mb-1">
            Typ nadwozia
          </label>
          <select
            className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            {...register('bodyType', {
              valueAsNumber: true,
            })}
          >
            <option value="0">Hatchback</option>
            <option value="1">Sedan</option>
            <option value="2">Kombi</option>
            <option value="3">SUV</option>
            <option value="4">Roadster</option>
          </select>
        </div>

        {/* Wyposażenie */}
        <div className="flex flex-col md:col-span-2">
          <label className="text-sm font-medium text-gray-700 mb-2">
            Wyposażenie
          </label>
          {areFeaturesPending && (
            <p className="text-gray-600 text-sm">Ładowanie wyposażenia...</p>
          )}
          {areFeaturesError && (
            <p className="text-red-600 text-sm">{featuresError.message}</p>
          )}
          {!areFeaturesPending && !areFeaturesError && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {features.map((feature) => (
                <label
                  className="flex items-center gap-2 text-gray-700 cursor-pointer"
                  key={feature.id}
                >
                  <input
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    type="checkbox"
                    value={feature.id}
                    {...register('featureIds')}
                  />
                  <span>{feature.name}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Przyciski */}
        <div className="md:col-span-2 flex gap-3 mt-2">
          <button
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed text-white font-medium py-2.5 px-5 rounded-md transition-colors cursor-pointer"
            type="submit"
            disabled={updateMutation.isPending}
          >
            {updateMutation.isPending ? 'Zapisywanie...' : 'Zapisz zmiany'}
          </button>

          <Link
            className="bg-gray-500 hover:bg-gray-600 text-white font-medium py-2.5 px-5 rounded-md transition-colors"
            to={`/cars/${carId}`}
          >
            Anuluj
          </Link>
        </div>
      </form>
    </section>
  );
}
