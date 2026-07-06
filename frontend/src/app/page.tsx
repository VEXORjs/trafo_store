'use client';

import FormWrapper from './FormWrapper'; // 🚨 Zwykły, bezpośredni import z tego samego folderu

export default function Home() {
    return (
        <main style={{ padding: '2rem', maxWidth: '400px', margin: '0 auto', fontFamily: 'sans-serif' }}>
            <h1>Podsumowanie zamówienia 🛒</h1>
            <p>Do zapłaty: 21,00 pln</p>
            <hr style={{ margin: '1.5rem 0', borderColor: '#eee' }} />
            <FormWrapper />
        </main>
    );
}