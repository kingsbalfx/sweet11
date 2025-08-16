import '../styles/globals.css';
import PlaceholderMessage from '../components/PlaceholderMessage';

export default function App({ Component, pageProps }){
  return (
    <>
      <Component {...pageProps} />
      <PlaceholderMessage />
    </>
  );
}
