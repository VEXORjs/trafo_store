'use client';

export default function Loading({message}: { message: string }) {
    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '60vh',
            fontFamily: 'sans-serif',
            textAlign: 'center',
            padding: '2rem'
        }}>

            <style>{`
            @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
            }
            `}</style>

            {/* Spinner */}
            <div style={{
                border: '4px solid #f3f3f3',
                borderTop: '4px solid #635bff', // Kolor Stripe
                borderRadius: '50%',
                width: '40px',
                height: '40px',
                animation: 'spin 1s linear infinite',
                marginBottom: '1.5rem'
            }} />

            <p style={{ color: '#666', fontSize: '0.9rem', maxWidth: '300px', margin: '0 auto' }}>
                Prosimy nie odświeżać strony i nie klikać przycisku wstecz.
            </p>
        </div>
    );
}