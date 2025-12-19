import React from 'react';
// import logo from './logo.svg';
// import './App.css';
//App Components
import Dashboard from './components/dashboard/Dashboard';
import Register from './components/RegisterComponent';
// import GastroLogin from './components/LoginComponent';

import QRGeneratorAdmin from './components/QRGeneratorAdmin';
// Redux
import {Provider} from 'react-redux';
import Store from './redux/Store';
import {
  BrowserRouter as Router,
  Switch,
  Route
} from "react-router-dom";

// import { MuiThemeProvider, createMuiTheme } from 'material-ui/styles';
import { createMuiTheme } from '@material-ui/core/styles';
import { ThemeProvider } from '@material-ui/styles';

import history from './history';
import SignInSide from "./components/LoginComponent2";
import Button from '@material-ui/core/Button';

const THEME = createMuiTheme({
  typography: {
   "fontFamily": `"Roboto", sans-serif`,
   "fontSize": 14,
   "fontWeightLight": 300,
   "fontWeightRegular": 400,
   "fontWeightMedium": 500
  },
  palette: {
    primary: {
      main: 'rgb(70, 109, 214)',
      dark: '#284db0'
    },
    secondary: {
      main: '#e33371',
    },
  },
  shape:{
    borderRadius:'1.25rem',
  }
  // overrides: {
  //   MuiButton: {
  //     // Name of the rule
  //     text: {
  //       // Some CSS
  //       background: 'rgb(70, 109, 214)',
  //       borderRadius: '1.5rem',
  //       fontWeight:600,
  //       border: 0,
  //       padding:'0.375rem 0.75rem',
  //       color: 'white',
  //       boxShadow:"0 2px 2px rgb(45 45 45 / 5%), 0 4px 4px rgb(49 49 49 / 5%), 0 8px 8px rgb(42 42 42 / 5%)",
  //       textAlign:"center",
  //       verticalAlign:"middle",
  //       lineHeight:"1.5",
  //       transition:"color 0.15s ease-in-out 0s, background-color 0.15s ease-in-out 0s, border-color 0.15s ease-in-out 0s, box-shadow 0.15s ease-in-out 0s"

  //     },
  //   },
  // },
});

function App() {
  return (
    <ThemeProvider theme={THEME}>
    <Provider store={Store}>
        <Router history={history}>
        <Switch>
          <Route path="/dashboard" >
          <Dashboard/>
          </Route>
          <Route path="/register">
          <Register/>
          </Route>
          <Route path="/login">
          <SignInSide/>
          </Route>
          <Route path="/admin/create/qr">
            <QRGeneratorAdmin/>
          </Route>
          <Route path="/">
          <SignInSide/>
          </Route>
        </Switch>
        </Router>
    </Provider>
    </ThemeProvider>
  );
}

export default App;
