'use client';

import { useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';
import React, { useState } from 'react';

export default function CheckoutForm() {
    const stripe = useStripe();
    const elements = useElements();
    const [message, setMessage] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        // 🔍 KROK 1: Sprawdzamy czy funkcja w ogóle startuje
        console.log("Kliknięto Submit!");
        console.log("Status Stripe:", !!stripe, "Status Elements:", !!elements);

        if (!stripe || !elements) {
            console.log("🛑 STOP: Stripe lub Elements nie są jeszcze gotowe!");
            return;
        }

        setIsProcessing(true);
        setMessage("");

        try {
            console.log("🚀 Próba zatwierdzenia płatności...");
            const { error } = await stripe.confirmPayment({
                elements,
                confirmParams: {
                    return_url: `${window.location.origin}/completion`,
                },
            });

            if (error) {
                console.log("❌ Błąd ze Stripe:", error.message);
                setMessage(error.message || "Wystąpił błąd płatności");
            } else {
                console.log("✅ Sukces!");
                setMessage("Płatność powiodła się!");
            }
        } catch (err) {
            console.error("💥 Krytyczny błąd w handleSubmit:", err);
        }

        setIsProcessing(false);
    };

    return (
        // 🚨 1. Formularz MUSI mieć zapięte onSubmit={handleSubmit}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

            <PaymentElement />

            {/* 🚨 2. Przycisk MUSI być wewnątrz tagu <form> i NIE MOŻE mieć type="button" */}
            <button
                type="submit" // 👈 Jawnym typem wymuszamy wysyłanie formularza
                disabled={isProcessing || !stripe || !elements}
                style={{
                    padding: '0.75rem',
                    backgroundColor: (isProcessing || !stripe || !elements) ? '#ccc' : '#635bff',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontWeight: 'bold'
                }}
            >
                {isProcessing ? "Przetwarzanie..." : "Zapłać teraz"}
            </button>

            {message && <div style={{ marginTop: '1rem', color: 'red' }}>{message}</div>}
        </form>
    );
}