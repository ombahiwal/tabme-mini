import React, {useEffect, useState}from 'react';
// import {Form, Image, InputGroup} from 'react-bootstrap';
// import RestaurantProfile from './ProfileComponent';
// import DataService from '../services/data-service';
import Cookies from 'universal-cookie';
import Snackbar from '@material-ui/core/Snackbar';
import Button from '@material-ui/core/Button';
import CloseIcon from '@material-ui/icons/Close';
import IconButton from '@material-ui/core/IconButton';
import axios from 'axios'
const cookies = new Cookies();
const ENV = require('../services/env-vars');

// Dev
// const payment_server_url = "http://localhost:8006/api/";
// Production
const payment_server_url = ENV.API_URL+'/api/v1/ps/';


export default function UpdatePayoutStripe(props){

    const [restaurant, setRestaurant] = React.useState(props.restaurant);
    const [openSnackbar, setOpenSnackbar] = React.useState({open:false, msg:""});
    function handleSubmit(event){   
        event.preventDefault();        
            // console.log((event));
    }
      
    const handleSnackbarClose = () => {
        setOpenSnackbar({isOpen:false, msg:""});
        return
    }


    async function ConnectStripeRedirect(){
        
        // Request 
        setOpenSnackbar({open:true, msg:"Redirecting to Stripe Onboarding Process..."});
        const response = await axios.post(payment_server_url+'stripe/connect/express/create_account_onboard_link', {restaurant:restaurant});
        // console.log(response.data);
        if(response.data.success){
            // console.log(response.data.accountLinks.url);
            window.open( 
                response.data.accountLinks.url, "_blank"
            );
            setOpenSnackbar({open:false, msg:""});     
        }else{
          setOpenSnackbar({open:true, msg:"Some Error Occured with Stripe!"});
        }
        // console.log(response.data)
        if(response.data.updated_restaurant){
          props.update(response.data.updated_restaurant);
        }
    }

    async function StripeLoginRedirect(){
      setOpenSnackbar({open:true, msg:"Loading..."});  
      const response = await axios.post(payment_server_url+'stripe/connect/express/create_account_login_link', {restaurant:restaurant});
        console.log(response.data);
        if(response.data.success){
      
            console.log(response.data.link);
            window.open( 
                response.data.link.url, "_blank"
            );     
            setOpenSnackbar({open:false, msg:""});
        }else{
          setOpenSnackbar({open:true, msg:"Stripe Account Not Connected."});
        }
    }



return(<React.Fragment>
    <div className="container">

    <Button size="small" onClick={StripeLoginRedirect} variant="outlined" color="primary">
        Stripe Dashboard
      </Button>
      <br/><br/>
    <Button size="small" onClick={ConnectStripeRedirect} variant="outlined" color="secondary">
        Connect Stripe Account
      </Button>

      
     </div>
     {openSnackbar.open &&  <Snackbar
                      anchorOrigin={{
                        vertical: 'bottom',
                        horizontal: 'left',
                      }}
                      onClose={handleSnackbarClose}
                      open={openSnackbar.open}
                      autoHideDuration={10000}
                      message={openSnackbar.msg}
                      action={
                        <React.Fragment>
                          <IconButton size="small" aria-label="close" color="inherit" onClick={handleSnackbarClose}>
                            <CloseIcon fontSize="small" />
                          </IconButton>
                        </React.Fragment>
                      }
                  />}
  </React.Fragment>);

}