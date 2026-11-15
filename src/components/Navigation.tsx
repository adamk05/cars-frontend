import { NavLink, useNavigate } from 'react-router';
import { useAuthStore } from '../store/useAuthStore';
import { useCarUiStore } from '../store/useCarUiStore';

export default function Navigation() {
    const navigate = useNavigate();

    const user = useAuthStore((state) => state.user);
    const logout = useAuthStore((state) => state.logout);

    const favoriteCount = useCarUiStore((state) =>
        user ? (state.favoriteCarIdsByUser[user.id] ?? []).length : 0,
    );

    function handleLogout() {
        logout();
        navigate('/login');
    }

    return (
        <nav className="navigation flex flex-row w-screen min-h-12 bg-blue-900 items-center justify-between px-6 text-gray-200">
            <div className="flex flex-row items-center h-full gap-2">
                <NavLink
                    to="/"
                    className="flex items-center justify-center text-center h-full hover:bg-blue-950 font-bold text-lg px-4 py-2 rounded-md transition-colors"
                >
                    Strona główna
                </NavLink>

                {user && (
                    <>
                        <NavLink
                            to="/cars"
                            end
                            className="flex items-center justify-center text-center h-full hover:bg-blue-950 font-bold text-lg px-4 py-2 rounded-md transition-colors"
                        >
                            Samochody
                        </NavLink>
                        <NavLink
                            to="/cars/new"
                            className="flex items-center justify-center text-center h-full hover:bg-blue-950 font-bold text-lg px-4 py-2 rounded-md transition-colors"
                        >
                            Dodaj samochód
                        </NavLink>
                    </>
                )}

                <NavLink
                    to="/about"
                    className="flex items-center justify-center text-center h-full hover:bg-blue-950 font-bold text-lg px-4 py-2 rounded-md transition-colors"
                >
                    O aplikacji
                </NavLink>
            </div>

            <div className="flex flex-row items-center gap-4">
                {user ? (
                    <>
                        <span className="favorite-counter bg-blue-800 text-yellow-300 font-semibold px-3 py-1 rounded-full text-sm">
                            Ulubione: {favoriteCount}
                        </span>
                        <span className="user-info text-sm font-medium">
                            {user.userName} ({user.roles.join(', ')})
                        </span>
                        <button
                            type="button"
                            className="nav-button bg-red-700 hover:bg-red-800 text-white font-bold px-4 py-1.5 rounded-md text-sm transition-colors cursor-pointer"
                            onClick={handleLogout}
                        >
                            Wyloguj
                        </button>
                    </>
                ) : (
                    <>
                        <NavLink
                            to="/login"
                            className="flex items-center justify-center text-center h-full hover:bg-blue-950 font-bold text-lg px-4 py-2 rounded-md transition-colors"
                        >
                            Logowanie
                        </NavLink>
                        <NavLink
                            to="/register"
                            className="flex items-center justify-center text-center h-full bg-blue-700 hover:bg-blue-800 font-bold text-lg px-4 py-2 rounded-md transition-colors"
                        >
                            Rejestracja
                        </NavLink>
                    </>
                )}
            </div>
        </nav>
    );
}
