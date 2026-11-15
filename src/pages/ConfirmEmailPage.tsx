import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { confirmEmail } from '../services/authService';

export default function ConfirmEmailPage() {
    const [searchParams] = useSearchParams();
    const userId = searchParams.get('userId');
    const token = searchParams.get('token');
    const [message, setMessage] = useState('Potwierdzanie konta...');

    useEffect(() => {
        if (!userId || !token) {
            return;
        }

        async function confirm() {
            try {
                const result = await confirmEmail(userId!, token!);
                setMessage(result);
            } catch {
                setMessage('Nie udało się potwierdzić konta.');
            }
        }

        confirm();
    }, [userId, token]);

    if (!userId || !token) {
        return (
            <div className="flex flex-col items-center justify-center p-10 w-full h-full">
                <div className="w-full max-w-md bg-white border border-gray-300 rounded-lg shadow-sm p-8 flex flex-col gap-6 text-center">
                    <h2 className="text-2xl font-bold text-red-600">Nieprawidłowy link</h2>
                    <p className="text-gray-600">Brak wymaganych parametrów weryfikacyjnych.</p>
                    <Link
                        to="/login"
                        className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-md transition-colors"
                    >
                        Przejdź do logowania
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center p-10 w-full h-full">
            <div className="w-full max-w-md bg-white border border-gray-300 rounded-lg shadow-sm p-8 flex flex-col gap-6 text-center">
                <h2 className="text-2xl font-bold text-gray-800">Potwierdzenie konta</h2>
                <p className="text-gray-700">{message}</p>
                <Link
                    to="/login"
                    className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-md transition-colors"
                >
                    Przejdź do logowania
                </Link>
            </div>
        </div>
    );
}
