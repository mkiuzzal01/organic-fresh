import Footer from '../components/footer/Footer';
import Navbar from '../components/header/Navbar';

export const dynamic = 'force-dynamic';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="min-h-screen flex-1">{children}</main>
      <Footer />
    </div>
  );
}
