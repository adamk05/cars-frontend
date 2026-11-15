import { NavLink } from "react-router";
import type { Car } from "../models/car";
import { useAuthStore } from "../store/useAuthStore";
import { useCarUiStore } from "../store/useCarUiStore";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHeart as solidHeart } from '@fortawesome/free-solid-svg-icons';
import { faHeart as regularHeart } from '@fortawesome/free-regular-svg-icons';

export default function CarCard({ car, onDelete }: { car: Car; onDelete: (id: string) => void }) {
    const user = useAuthStore((state) => state.user);
    const favoriteCarIdsByUser = useCarUiStore((state) => state.favoriteCarIdsByUser);
    const toggleFavorite = useCarUiStore((state) => state.toggleFavorite);

    const favoriteCarIds = user ? favoriteCarIdsByUser[user.id] ?? [] : [];
    const isFavorite = favoriteCarIds.includes(car.id);
    const isAdmin = user?.roles.includes('Admin') ?? false;

    return (
        <div key={car.id} className="flex flex-col w-50 rounded-2xl p-5 bg-blue-200">
            <div className="w-full cursor-pointer">
                <FontAwesomeIcon
                    onClick={() => {
                        if (user) {
                            toggleFavorite(user.id, car.id);
                        }
                    }}
                    icon={isFavorite ? solidHeart : regularHeart}
                />
            </div>
            <span className="w-full text-xl">Brand: {car.brand}</span>
            <span className="w-full text-xl">Model: {car.model}</span>
            <div className="w-full flex flex-row gap-1 mt-3">
                <NavLink to={`/cars/${car.id}`} className="bg-blue-800 rounded-xl p-2 text-white hover:bg-blue-950">
                    Details
                </NavLink>
                {isAdmin && (
                    <button
                        onClick={() => onDelete(car.id)}
                        type="button"
                        className="bg-red-800 rounded-xl p-2 text-white hover:bg-red-950 cursor-pointer"
                    >
                        Delete
                    </button>
                )}
            </div>
        </div>
    );
}
