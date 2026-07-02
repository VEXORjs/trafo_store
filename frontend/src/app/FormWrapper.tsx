'use client';

import { useEffect, useState } from 'react';
import { Elements } from '@stripe/react-stripe-js';
import stripePromise from './stripe';
import CheckoutForm from './CheckoutForm';
import Loading from "@/app/completion/loading"; // upewnij się, że ścieżka jest poprawna

export default function FormWrapper() {
    const [clientSecret, setClientSecret] = useState('');
    const [error, setError] = useState(null);

    useEffect(() => {
        // Pobieramy clientSecret TYLKO RAZ przy uruchomieniu strony
        fetch("http://127.0.0.1:8080/api/payment/create-payment-intent", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ amount: 2100, currency: "USD" }),
        })
            .then((res) => {
                if (!res.ok) throw new Error("Backend zwrócił błąd połączenia");
                return res.json();
            })
            .then((data) => setClientSecret(data.clientSecret))
            .catch((err) => {
                console.error("Błąd pobierania klucza:", err);
                setError(err.message);
            });
    }, []); // <-- Pusta tablica gwarantuje brak nieskończonej pętli!

    if (error) return <div style={{ color: 'red' }}>Błąd połączenia z backendem: {error}</div>;
    if (!clientSecret) return <Loading message="Inicjalizowanie bezpiecznej płatności..."/>;

    return (
        <Elements stripe={stripePromise} options={{ clientSecret }}>
            <CheckoutForm />
        </Elements>
    );
}