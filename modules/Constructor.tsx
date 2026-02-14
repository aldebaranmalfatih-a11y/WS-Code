// ...existing code...
import React from 'react';

export async function constructWebsite(): JSX.Element {
    return (
        <div style={{ padding: 8 }}>
            <header>
                <h1>Hello, World</h1>
            </header>

            <main>
                <p>Welcome — this component constructs the basic site shell.</p>
            </main>

            <footer style={{ marginTop: 16, fontSize: 12, color: '#666' }}>
                Built with constructWebsite()
            </footer>
        </div>
    );
}
// ...existing code...