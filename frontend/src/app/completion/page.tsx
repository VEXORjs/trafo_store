
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default async function CompletionPage({searchParams}: {
    searchParams: Promise<{ redirect_status?: string }>;
}) {
    // 📬 Pobieramy parametry z obietnicy
    const params = await searchParams;
    const status = params.redirect_status;

    // ⏳ Sztucznie blokujemy serwer na 2 sekundy, aby wywołać loading.jsx
    await delay(2000);

    return (
        <main style={{ padding: '3rem', textAlign: 'center', fontFamily: 'sans-serif' }}>
            {status === 'succeeded' ? (
                <div style={{ color: '#2e7d32', background: '#e8f5e9', padding: '2rem', borderRadius: '8px', maxWidth: '400px', margin: '0 auto' }}>
                    <h1>Dziękujemy za płatność! 🎉</h1>
                    <p>Twoje zamówienie zostało pomyślnie opłacone i przekazane do realizacji.</p>
                </div>
            ) : (
                <div style={{ color: '#c62828', background: '#ffebee', padding: '2rem', borderRadius: '8px', maxWidth: '400px', margin: '0 auto' }}>
                    <h1>Coś poszło nie tak... ❌</h1>
                    <p>Status płatności: {status || 'Nieznany'}</p>
                </div>
            )}

            <a href="/" style={{ display: 'inline-block', marginTop: '1.5rem', color: '#635bff', fontWeight: 'bold' }}>
                Powrót do strony głównej
            </a>
        </main>
    );
}