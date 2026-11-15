import { useState, type ChangeEvent, type SyntheticEvent } from "react";
import { forgotPassword } from "../services/authService";
import { Link } from "react-router";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState<string | null>(null);

    function handleEmailChange(event: ChangeEvent<HTMLInputElement>) {
        setEmail(event.target.value);
    }

    async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
        event.preventDefault();

        try {
            setIsSubmitting(true);
            setError(null);

            const message = await forgotPassword(email);

            setMessage(message);
        } catch (caughtError) {
            if (caughtError instanceof Error) {
                setError(caughtError.message);
            } else {
                setError('Nie udało się wysłać żądania zmiany hasła.');
            }
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="flex flex-col items-center justify-center p-10 w-full h-full">
            <div className="w-full max-w-md bg-white border border-gray-300 rounded-lg shadow-sm p-8 flex flex-col gap-6">
                <h2 className="text-2xl font-bold text-gray-800 text-center">Reset hasła</h2>

                <form className="car-form flex flex-col gap-4" onSubmit={handleSubmit}>
                    <div className="flex flex-col">
                        <label className="text-sm font-medium text-gray-700 mb-1">E-mail</label>
                        <input
                            type="email"
                            value={email}
                            onChange={handleEmailChange}
                            className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer mt-2"
                    >
                        {isSubmitting ? 'Wysyłanie...' : 'Resetuj hasło'}
                    </button>
                </form>

                {error && (
                    <p className="error-message text-sm text-red-600 bg-red-50 border border-red-200 p-3 rounded-md">
                        {error}
                    </p>
                )}

                {!isSubmitting && message && (
                    <p className="info-message text-sm border border-red-200 p-3 rounded-md">
                        {message}
                    </p>
                )}

                <p>
                    <Link to="/login" className="text-blue-600 hover:text-blue-800 hover:underline">
                        Wróć do logowania
                    </Link>
                </p>
            </div>
        </div>
    );
}