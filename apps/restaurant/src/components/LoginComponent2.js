import React, { useEffect } from 'react';
import Avatar from '@material-ui/core/Avatar';
import Button from '@material-ui/core/Button';
import CssBaseline from '@material-ui/core/CssBaseline';
import TextField from '@material-ui/core/TextField';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import Checkbox from '@material-ui/core/Checkbox';
import Link from '@material-ui/core/Link';
import Paper from '@material-ui/core/Paper';
import Box from '@material-ui/core/Box';
import Grid from '@material-ui/core/Grid';
import LockOutlinedIcon from '@material-ui/icons/LockOutlined';
import Typography from '@material-ui/core/Typography';
import { makeStyles } from '@material-ui/core/styles';
import { Redirect } from "react-router-dom";
import {connect} from 'react-redux';
import {Image, Alert} from 'react-bootstrap';

// import { setState } from 'expect/build/jestMatchersObject';
// import history from '../history';
import LoadingOverlay from 'react-loading-overlay';
// import { Link } from "react-router-dom";
import Cookies from 'universal-cookie';
import AuthService from '../services/auth.service';
import { useDispatch} from "react-redux";
import getFormData from 'get-form-data';

const ENV = require('../services/env-vars');
const cookies = new Cookies();
var Actions = require("../redux/actions/index");

function generate_random(){
    return  Math.round(Math.random() * 10);
}
function Copyright() {
  return (
    <Typography variant="body2" color="textSecondary" align="center">
      {'Copyright © '}
      <Link color="inherit" href="https://tabme.io/">
        tabme
      </Link>{' '}
      {new Date().getFullYear()}
      {'.'}
      <br/>
      <span>
            <small>
            <a href="https://www.tabme.info/public_assets/app_public_assets/tc/AGBfurKunden.DOCX.html" target="_blank" >Terms and Conditions</a>
            <br/><a href="https://www.tabme.info/public_assets/app_public_assets/tc/Datenschutzerklarung_06012021.1_18.docx.html" target="_blank">Privacy & Data Protection Policy</a>
            <br/>
            <a href="https://www.tabme.info/public_assets/app_public_assets/tc/Impressum_00062977.DOCX.html" target="_blank">Imprint</a>
            </small>
                </span>
    </Typography>
  );
}

const useStyles = makeStyles((theme) => ({
  root: {
    height: '100vh',
  },
  image: {
    backgroundImage: `url(${ENV.CDN_URL}/public_assets/random_restaurants/${generate_random()}.jpg)`,
    backgroundRepeat: 'no-repeat',
    backgroundColor:
      theme.palette.type === 'light' ? theme.palette.grey[50] : theme.palette.grey[900],
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  },
  paper: {
    margin: theme.spacing(8, 4),
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  avatar: {
    margin: theme.spacing(1),
    backgroundColor: 'rgb(70, 109, 214)',
  },
  form: {
    width: '100%', // Fix IE 11 issue.
    marginTop: theme.spacing(1),
  },
  submit: {
    margin: theme.spacing(3, 0, 2),
    backgroundColor:'rgb(70, 109, 214)',
    color:'white',
    fontWeight:"800",
    borderRadius:'1.25rem'
  },
  title: {
    flexGrow: 1,
    "letter-spacing":"-2px"
  },
}));

export default function SignInSide() {
  const classes = useStyles();
  const [loading, setLoading] = React.useState(false);
  const [alert, setAlert] = React.useState({show:false});
  const [redirect, setRedirect] = React.useState(false);
  var dispatch = useDispatch();
    useEffect(()=>{
        dispatch(Actions.setRestaurant({_id:"test", rname:""}));
        var rem_restaurant = cookies.get('gastro');
        if(rem_restaurant){
            // console.log(rem_restaurant);
            dispatch(Actions.setRestaurant(rem_restaurant));
            setAlert({show:true, response:"Already Logged!", variant:"info"})
            setRedirect('/dashboard');
        }
    }, []);

   const handleSubmit = async (event) =>{
            
        try{
            event.preventDefault();        
            let form = document.querySelector('#loginForm');
            let data = getFormData(form);
            console.log(data);
            setLoading(true);
            AuthService.login(data.email, data.password)
            .then( (response) => {
            console.log(response.data);
            
            //Login Succeess
                if(response.data.login){                        
                    // Set user in Redux Store 
                    var user_data = response.data.data.gastro;                    
                    // Dispatch to store
                    dispatch(Actions.setRestaurant(user_data));
                    // Cookie set  
                    console.log(user_data);                      
                    cookies.set('token', response.data.token, {path: '/'});
                    if(data.remember){
                        cookies.set('gastro', user_data, { path: '/' });
                    }else{
                        var expiry = new Date();
                        // var weekInMilliseconds = 7 * 24 * 60 * 60 * 1000;
                        expiry.setTime(expiry.getTime() + (7 * 24 * 60 * 60 * 1000));
                        cookies.set('gastro', user_data, { path: '/', expires:expiry});
                        cookies.set('token', response.data.token, {path: '/'});
                    }
                    setLoading(false);
                    // Display Login Success
                    // this.setState({redirect:"/dashboard", status:true, alert:{show:true, variant:"success"}, response:response.data.response});
                    setAlert({show:true, variant:'success', response:"Login Successful!"})
                   
                    setRedirect('/dashboard');
                    
                    // history.push("/home");
                    // Redirect to the Home Page   
                }else{
                    // Login Failure
                    // Display Login Failure
                    // setRedirect('/login');
                    setAlert({show:true, variant:"danger", response:"Incorrect Credentials!"})
                    setLoading(false);
                    // Display Error Message using BS component Alert
                }

          }).catch((err) => {
              console.log(err);
            setLoading(false);
            // setRedirect('/');
            setAlert({show:true, variant:"warning", response:"Some Error Occured! - Please try again later."})
            });
          
        //   console.log(response);
        // this.setState({loading:false});
        }catch(error){
            console.log(error);
        }
    
  };
  return (
    <Grid container component="main" className={classes.root}>
      <CssBaseline />
      <Grid item xs={false} sm={4} md={7} className={classes.image} />
      <Grid item xs={12} sm={8} md={5} component={Paper} elevation={6} square>

      <LoadingOverlay
                    active={loading}
                    spinner
                    text='Checking Credentials...'
                    >
                   
        <div className={classes.paper}>
          <Typography component="h1" variant="h5"><center>
          <span className="logo_large">tabme</span><span className="orangedot_large">.</span>
          </center>
          </Typography>
          <span className="tabme_semi_large_text">Dashboard Login</span>
          {alert.show && <Alert variant={alert.variant}>{alert.response}</Alert>}
            {alert.show && <Redirect to={redirect}/>}

          <form  id="loginForm" className={classes.form} noValidate>
            <TextField
              variant="outlined"
              margin="normal"
              required
              fullWidth
              id="email"
              label="Email Address"
              name="email"
              autoComplete="email"
              autoFocus

            />
            <TextField
              variant="outlined"
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type="password"
              id="password"
              autoComplete="current-password"
            />
            <FormControlLabel
              control={<Checkbox value="true" name="remember" color="primary" />}
              label="Remember me"
            />
            <Button
            //   type="submit"
              fullWidth
              onClick={handleSubmit}
              variant="contained"
              color="primary"
              className={classes.submit}
            >
              LogIn
            </Button>
            <Grid container>
              <Grid item xs>
                <Link href="#" variant="body2">
                  {/* Forgot password?  */}
                </Link>
              </Grid>
              <Grid item>
                <Link href="/register" variant="body2">
                  {"Don't have an account? Sign Up"}
                </Link>
              </Grid>
            </Grid>
            <Box mt={5}>
              <Copyright />
            </Box>
          </form>
          
        </div>
        </LoadingOverlay>
      </Grid>
    </Grid>
  );
}