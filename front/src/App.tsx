import AppRouter from './routes';
import Header from './components/header';
import Footer from './components/footer';


export default function App() {
  return (
    <>
      <Header />
      <AppRouter />
      <Footer />
    </>
  );
}
