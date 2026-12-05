import './globals.css';
import Shell from '../components/Shell';
import AuthProvider from '../components/AuthProvider';
import { Analytics } from '@vercel/analytics/next';
export const metadata = { title: 'NARIVA — Every story leaves a mark', description: 'Dramas littéraires en épisodes.' };
export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>
        <AuthProvider><Shell>{children}</Shell></AuthProvider>
        <Analytics />
      </body>
    </html>
  );
}
