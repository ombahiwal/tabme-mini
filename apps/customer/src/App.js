import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import ReactGA from 'react-ga';
import Store from './redux/Store';
import AppInner from './AppInner';

const App = () => {
  useEffect(() => {
    ReactGA.initialize('UA-90856241-1');
    ReactGA.pageview(window.location.pathname + window.location.search);
  }, []);

  return (
    <Provider store={Store}>
      <AppInner />
    </Provider>
  );
};

export default App;