import React, {useEffect, useState} from 'react';
// import {useParams, Redirect} from "react-router-dom";

// Material UI
// import Button from '@material-ui/core/Button';
// import Container from '@material-ui/core/Container';
import EditIcon from '@material-ui/icons/Edit';
import Grid from '@material-ui/core/Grid';
import Paper from '@material-ui/core/Paper';
// import Card from '@material-ui/core/Card';
import { makeStyles } from '@material-ui/core/styles';
import Snackbar from '@material-ui/core/Snackbar';
import IconButton from '@material-ui/core/IconButton';
import CancelRoundedIcon from '@material-ui/icons/CancelRounded';
import CloseIcon from '@material-ui/icons/Close';
import AppBar from '@material-ui/core/AppBar';
import Tabs from '@material-ui/core/Tabs';
import Tab from '@material-ui/core/Tab';
import Typography from '@material-ui/core/Typography';
import Box from '@material-ui/core/Box';
import PropTypes from 'prop-types';

// Comp
import UpdateProfile from './UpdateProfileComponent';
import StripeConnect from './UpdatePayoutStripeComponent';
import PromoSystem from './PromoComponent';
import SetAlias from './SetAliasComponent';
import LoadingOverlay from 'react-loading-overlay';
import {ListGroup, Navbar, Container} from 'react-bootstrap';

import UpdateSettings from './UpdateSettingsComponent';

const ENV = require('../services/env-vars');

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box p={3}>
          <Typography component="span" >{children}</Typography>
        </Box>
      )}
    </div>
  );
}

TabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.any.isRequired,
  value: PropTypes.any.isRequired,
};

const useStyles = makeStyles((theme) => ({
    toolbar: {
      paddingRight: 24, // keep right padding when drawer closed
    },
    pads:{
      padding:'1rem'
    },
    toolbarIcon: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-end',
      padding: '0 8px',
      ...theme.mixins.toolbar,
    },
    content: {
      flexGrow: 1,
      height: '100vh',
      overflow: 'auto',
    },
    container: {
      paddingTop: theme.spacing(4),
      paddingBottom: theme.spacing(4),
    },
    paper: {
      padding: theme.spacing(2),
      display: 'flex',
      overflow: 'auto',
      flexDirection: 'column',
    },
    fixedHeight: {
      height: 240,
    },
    root: {
      flexGrow: 1,
      backgroundColor: theme.palette.background.paper,
    },
    appBar: {
      background:'#282c34',
      zIndex: theme.zIndex.drawer + 1,
      transition: theme.transitions.create(['width', 'margin'], {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen,
      }),
    },
  }));
// const flag = false;


function Process(subprop){

    const classes = useStyles();
    const [loading, setLoading] = useState(false);
    // const [qr, setQr] = useState(false);
    const [openSnackbar, setOpenSnackbar] = React.useState({isOpen:false, msg:"Welcome!"});
    // const id = subprop.id;  
    var restaurant = subprop.restaurant;
    const [value, setValue] = React.useState(0); // Initial active tab
    const [updateToggle, setUpdateToggle] = React.useState(false);
    const handleChange = (event, newValue) => {
      setValue(newValue);
    };
  
    // const [selectedFile, setSelectedFile] = useState(false);


    function a11yProps(index){
      return{
        id: `simple-tab-${index}`,
        'aria-controls': `simple-tabpanel-${index}`,
      };
    }
   useEffect(()=>{
      
   },[]);
  
   const showDate = (date)=>{
    date = new Date(date);
    // console.log(('0'+date.getMonth()+1).slice(-2)+ '/'+ date.getDate()+'/'+date.getFullYear());
    return  ('0'+(date.getMonth()+1)).slice(-2)+ '/'+ date.getDate()+'/'+date.getFullYear()
   }

    return (
        <LoadingOverlay
        active={loading}
        spinner
        text='Loading...'
        >
         <AppBar className={classes.appBar} position="static">
            <Tabs value={value} onChange={handleChange} aria-label="simple tabs example">
              <Tab label="Profile" {...a11yProps(0)} />
              {/* <Tab label="Uploads" {...a11yProps(1)} /> */}
              <Tab label="Settings" {...a11yProps(1)} />
              <Tab label="Alias" {...a11yProps(2)} />
              {restaurant.mode && <Tab label="Promotions" {...a11yProps(3)} />}
            </Tabs>
        </AppBar>

        <div className="col-12">
            <div className="row">
                <div className="col-12">
                <div className="loading-div">
                </div>
                </div>    
            </div>

 <TabPanel value={value} index={0}>
                          <Grid>
                              <Grid item xs={12} md={6} lg={6}>
                                <ListGroup  variant="flush">
                                  <ListGroup.Item variant="secondary">
                                  <Navbar>
                                    <Container>
                                      <Navbar.Brand><h3><b>{restaurant.rname}</b></h3></Navbar.Brand>
                                      <Navbar.Toggle />
                                      <Navbar.Collapse className="justify-content-end">
                                        <Navbar.Text>
                                          <IconButton onClick={()=>{setUpdateToggle(!updateToggle)}}variant="primary">
                                            {updateToggle ? <CancelRoundedIcon color="secondary"/> : <EditIcon color="primary"/>}
                                          </IconButton>
                                        </Navbar.Text>
                                      </Navbar.Collapse>
                                    </Container>
                                  </Navbar>
                                  </ListGroup.Item>
                                  </ListGroup>
                              </Grid>
                            </Grid>
      {updateToggle &&   <Grid>
                            <Grid item xs={12} md={6} lg={6}>
                                      <Paper>
                                        <UpdateProfile update={subprop.update} restaurant={restaurant}/>
                                      </Paper>
                            </Grid>
                          </Grid>}
      {!updateToggle && <Grid container>
      <Grid item xs={12} md={6} lg={6}>
          <Paper className={classes.pads}>

          <ListGroup  variant="flush">
              
          <ListGroup.Item>
              <small>Owner's Name</small>
              <br/>
              <b>{restaurant.fname} {restaurant.lname}</b>
            </ListGroup.Item>
          
          <ListGroup.Item>
              <small>Email</small>
              <br/>
              <b>{restaurant.email}</b>
          </ListGroup.Item>

          <ListGroup.Item>
              <small>Phone</small>
              <br/>
              <b>{restaurant.phone}</b>
          </ListGroup.Item>
        
          <ListGroup.Item>
              <small>Restaurant Phone</small>
              <br/>
              <b>{restaurant.rphone}</b>
          </ListGroup.Item>

          <ListGroup.Item>
              <small>Geo Coordinates</small>
              <br/>
              <b>{restaurant.location}</b>
          </ListGroup.Item>

            
          <ListGroup.Item>
              <small disabled>Address & Zip</small>
              <br/>
              <b>{restaurant.address} - {restaurant.zip}</b>
          </ListGroup.Item>

          <ListGroup.Item>
              <small>Region & Country</small>
              <br/>
              <b>{restaurant.region}, {restaurant.country}</b>
          </ListGroup.Item>
          <ListGroup.Item>
              <small>Business Name</small>
              <br/>
              <b>{restaurant.bname}</b>
            </ListGroup.Item>
          <ListGroup.Item>
              <small>Last Updated</small>
              <br/>
              <b>{showDate(restaurant.updatedAt)}</b>
          </ListGroup.Item>

          <ListGroup.Item>
              <small>Joined</small>
              <br/>
              <b>{showDate(restaurant.createdAt)}</b>
          </ListGroup.Item>

          <ListGroup.Item variant="light">
              <small>Profile ID ({restaurant._id.slice(18, 24).toUpperCase()})</small>
              <br/>
              <small>{restaurant._id}</small>
          </ListGroup.Item>

          <ListGroup.Item>
            </ListGroup.Item>
        </ListGroup>

          </Paper>
{/*         
      </Grid>

      <Grid item xs={12} md={6} lg={4}> */}
        {restaurant.mode && <Paper className={classes.pads}>
        
            <ListGroup variant="flush">
            <ListGroup.Item>
              
              <h5><b>Payout Details</b></h5>
            
            </ListGroup.Item>
          <ListGroup.Item>
              <small>Beneficiary</small>
              <br/>
              <b>{restaurant.bank_beneficiary}</b>
            
            </ListGroup.Item>
          
          <ListGroup.Item>
              <small>A/C No.</small>
              <br/>
              <b>{restaurant.bank_account_number}</b>
          </ListGroup.Item>

          <ListGroup.Item>
              <small>Bank Code (if applicable)</small>
              <br/>
              <b>{restaurant.bank_code}</b>
          </ListGroup.Item>
          <ListGroup.Item>
              <br/>                          
              <StripeConnect  update={subprop.update} restaurant={restaurant}/>
          </ListGroup.Item>

              </ListGroup>  
              </Paper>}
          </Grid>

      </Grid>}
   </TabPanel>

            

            {/* <TabPanel value={value} index={2}>
                <Grid>
                    <Grid item xs={12} md={6} lg={6}>
                              <Paper>
                                <UpdateProfile update={subprop.update} restaurant={restaurant}/>
                              </Paper>
                    </Grid>
                    </Grid>
              </TabPanel> */}

              <TabPanel value={value} index={1}>
                                <UpdateSettings update={subprop.update} restaurant={restaurant}/>
              </TabPanel>

              <TabPanel value={value} index={3}>
                <Grid>
                    <Grid item xs={12} md={6} lg={6}>
                              <Paper>
                                <PromoSystem  update={subprop.update} restaurant={restaurant}/>
                              </Paper>
                    </Grid>
                    </Grid>
              </TabPanel>
              <TabPanel value={value} index={2}>
                  <SetAlias/>
              </TabPanel>

                </div>    
            
        {openSnackbar.isOpen &&  <Snackbar
                      anchorOrigin={{
                        vertical: 'bottom',
                        horizontal: 'left',
                      }}
                      open={openSnackbar.isOpen}
                      autoHideDuration={10000}
                      message={openSnackbar.msg}
                      action={
                        <React.Fragment>
                          <IconButton size="small" aria-label="close" color="inherit" onClick={()=>{setOpenSnackbar({isOpen:false})}}>
                            <CloseIcon fontSize="small" />
                          </IconButton>
                        </React.Fragment>
                      }
                  />}
        </LoadingOverlay>
    );
}


function RestaurantProfile(props){
    return <Process update={props.updateDashboardState}restaurant={props.restaurant}/>
}

export default RestaurantProfile;
