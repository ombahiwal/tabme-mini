import React, {useEffect, useState}from 'react';
import {Form, Image} from 'react-bootstrap';
import Button from '@material-ui/core/Button';
import Grid from '@material-ui/core/Grid';
import TextField from '@material-ui/core/TextField';
import Snackbar from "@material-ui/core/Snackbar";
import DataService from '../services/data-service';
import Cookies from 'universal-cookie';
import { FormControl } from '@material-ui/core';
import getFormData from 'get-form-data';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from "@material-ui/icons/Close";
import { useDispatch} from "react-redux";
import Axios from 'axios';
// import { Modal, CheckboxToggle } from "react-rainbow-components";
import CurrencySymbol from './CurrencySymbolComponent';
import { makeStyles } from '@material-ui/core/styles';
import Table from '@material-ui/core/Table';
import TableBody from '@material-ui/core/TableBody';
import TableCell from '@material-ui/core/TableCell';
import TableContainer from '@material-ui/core/TableContainer';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';
import Paper from '@material-ui/core/Paper';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import Switch from '@material-ui/core/Switch';

const cookies = new Cookies();
const ENV = require('../services/env-vars');
// AaztiV6NziBPJeZ5z1ozBlr_uytjUjgFO5p8btAxJVwxlkmBCDdu2AqUO04bdwgT00T-FEjem36g2X5i

const user_service_url = ENV.API_URL+'/api/v1/us/';
var app_url = ENV.APP_URL;
var Actions = require("../redux/actions/index");


const useStyles = makeStyles({
  table: {
    minWidth: 500,
  },
});


export default function UpdateSettings(props){
    const [selectedFile, setSelectedFile] = useState(false);
    var [menus, setMenusArray] = React.useState([]);
    var [restaurant, setRestaurant] = React.useState(cookies.get('gastro'));
    var pickup_timings = [0, 15, 30, 45, 60];
    var payment_options = [{type:'cash', label:'Cash / External'}, {type:'stripe', label:'Stripe - Credit / Debit Cards, Google Pay, Apple Pay.'}, {type:'paypal', label:'Paypal (Client ID Required)'}];
    var default_order_options = [{value:"table", id:"topen", label:"In-Restaurant or Curbside Pickup"}, {value:"delivery", id:'dopen', label:"Delivery"}, {value:"pickup", id:'popen', label:"Pickup"}];
    var [modalOpen, setModalOpen] = React.useState(false);
    const [selectedDate, setSelectedDate] = React.useState(new Date('2014-08-18T21:11:54'));
    const [openSnackbar, setOpenSnackbar] = React.useState({
        isOpen: false,
        msg: "Welcome!"
      });
    const handleDateChange = (date) => {
      setSelectedDate(date);
    };
    var dispatch = useDispatch();
    const classes = useStyles();
    const hours_rows = [
      {day:'Sunday', day_id:'sunday', open:true, opening:"00:00", closing:"00:00"},
      {day:'Monday', day_id:'monday', open:false, opening:"00:00", closing:"00:00"},
      {day:'Tuesday', day_id:'tuesday', open:true, opening:"00:00", closing:"00:00"},
      {day:'Wednesday', day_id:'wednesday', open:true, opening:"00:00", closing:"00:00"},
      {day:'Thursday',day_id:'thursday', open:true, opening:"00:00", closing:"00:00"},
      {day:'Friday',day_id:'friday', open:true, opening:"00:00", closing:"00:00"},
      {day:'Saturday',day_id:'saturday', open:true, opening:"00:00", closing:"00:00"},
    ]

    useEffect(()=>{
    setTimeout(async ()=>{
        console.log(props.restaurant);
        if(props.restaurant._id === 'test'){
            // restaurant = cookies.get('gastro');
            setRestaurant(cookies.get('gastro'));
            console.log(restaurant);
            dispatch(Actions.setRestaurant(restaurant));
        }else{
            setRestaurant(props.restaurant);
            // restaurant = props.restaurant;
        }
        var menus = await DataService.getMenus({restaurant_id:restaurant._id});
        if(menus){
            setMenusArray(menus.data.menus);
            // console.log(menus.data.menus);
        }
      }, 0);}, []);
    
    function SnackbarMessage(msg_obj){
        console.log('snackbar invoked ', msg_obj);
        setOpenSnackbar({isOpen:msg_obj.isOpen, msg:msg_obj.msg});
    }

    const handleSnackbarClose = () => {
        setOpenSnackbar({ isOpen: false, msg: "" });
        return;
    };

    function openModal(modal_data) {
        setModalOpen({ isOpen: true, modal_data});
        // console.log(order);
        // console.log(openOrders);
        return;
      }
    
      function closeModal() {
        // setShowCustomerInfo(false);
        setModalOpen({ isOpen: false});
      }
    function validate_form_data(data){
        return true;
    }
    async function handleUpdateSubmit(event){
        event.preventDefault();        
        openModal(0);
        let form = document.querySelector('#updateProfileForm');
        let data = getFormData(form);
        // console.log(data);
        // return
        var mod_info = restaurant.info;       
        // for each selected ordering option
        if(restaurant.info){
            for (const [key, value] of Object.entries(mod_info)){
              // if info key is present in data 
              if(data[key]!== undefined){
                // Modify value
                mod_info[key] = data[key]; 
              }
            }

          try{
            restaurant.order_options.forEach(optn=>{
              console.log(optn);
              for (const [key, value] of Object.entries(mod_info[optn])) {
                // if info key is present in data 
                if(data[key]!== undefined){
                  // Modify value
                  mod_info[optn][key] = data[key]; 
                }
              }
            });
          }catch(e){
            console.log(e, 'error modifying info');
          }
          data.info = mod_info;
        }
        else{
            var info_default =            
                {
                    paypal_client_id:" ",
                    telegram_chat_id:"",
                    delivery:{
                        delivery_msg:" ",
                        delivery_fee:"0.00",
                        delivery_time:60,
                        delivery_open:true
                    },
                    pickup:{
                        pickup_msg:" ",
                        pickup_address:" ",
                        pickup_time:25,
                        pickup_open:true
                    },
                    table:{
                        table_open:true,
                        table_msg:" ",
                        table_time:25,                                              
                        table_count:20,
                    }
                };
              
              // return;
              data.info = info_default;
        }
        
        
        
        if(validate_form_data(data)){
            setOpenSnackbar({isOpen:true, msg:"Updating Profile..."});
            var resp = await Axios.post(user_service_url+'gastro/update/async', {_id:restaurant._id, updates:data, password:data.password, email:restaurant.email});
            if(resp.data.success === true){
                setOpenSnackbar({isOpen:true, msg:"Profile Updated!"});
                if(resp.data.restaurant){
                    setRestaurant(resp.data.restaurant);
                    dispatch(Actions.setRestaurant(resp.data.restaurant));
                    console.log(resp.data.restaurant);
                    cookies.remove('gastro');
                    cookies.set('gastro', resp.data.restaurant);                    
                    props.update(resp.data.restaurant);
                }
            }else{
                if(resp.data.invalid){
                    // Incorrect password
                    setOpenSnackbar({isOpen:true, msg:"Invalid Password!"});
                }else{
                    setOpenSnackbar({isOpen:true, msg:"Some Error Occured, Please try again later."});
                }
                
            }
            console.log(resp.data);
        }
            console.log(data);    
    }
    
    const handleUpload = async (event ) => {
      setOpenSnackbar({isOpen:true, msg:'Logo Upload In Progress...'});
      event.preventDefault();
      console.log(selectedFile);
      let file = selectedFile;
      let data = new FormData();
      data.append('upl', file);
      data.append('restaurant_id', "This is the restaurant ID");
      try{
        var resp = await DataService.uploadFiletoS3Post(data, "logo");
  
        if(resp.data.success){
            setOpenSnackbar({isOpen:true, msg:'Logo Uploaded!, the changes will reflect shortly.'});
        }else{
            setOpenSnackbar({isOpen:true, msg:'Logo Upload Failed!'});
        }
      }catch(e){}
      
  
      // const data = new FormData() 
      // console.log(selectedFile);
      // data.append('file', selectedFile)
      // var resp = await DataService.uploadFiletoS3Post(data);
      // console.log(resp.data);
     }  

    const handleUploadBanner = async (event ) => {
      setOpenSnackbar({isOpen:true, msg:'Logo Upload In Progress...'});
      event.preventDefault();
      console.log(selectedFile);
      let file = selectedFile;
      let data = new FormData();
      data.append('upl2', file);
      data.append('restaurant_id', "This is the restaurant ID");
  
      var resp = await DataService.uploadFiletoS3Post(data, "banner");
  
          if(resp.data.success){
              setOpenSnackbar({isOpen:true, msg:'Logo Uploaded!, the changes will reflect shortly.'});
          }else{
              setOpenSnackbar({isOpen:true, msg:'Logo Upload Failed!'});
          }
  
     } 

    const handleFileChange = async (event ) => {
      event.preventDefault();
      setSelectedFile(event.target.files[0]);
     }
return(<React.Fragment>
    <div className="">
      <div className="my-auto">
      
      <Grid container spacing={3}>
          <Grid item xs={12} md={6} lg={6}>
      <Form 
      onSubmit={handleUpdateSubmit}
        
       id="updateProfileForm" method="post">

      <div className="m-1 align-items-center">
      <h4><b>Settings</b></h4>
      <hr/>
      <small>Fill the fields that you would like to be updated and press the "update" button.</small>
      <hr/>
      <b>Restaurant : {restaurant.open && 'Open'} {!restaurant.open && 'Closed'}</b>
      <br/>
          <small>Select if you are accepting orders.</small>
          <br/>
          <br/>
          <Form.Group controlId="exampleForm.ControlSelect3">

                <Form.Control name="open" defaultValue={''} as="select">
                <option value="" disabled hidden>Choose here</option>
                <option value={true}>Open</option>
                <option value={false}>Closed</option>

                </Form.Control>
                
        </Form.Group> 
          <b>Mode</b>
          <br/>
          <small>Hide or show dashboard features.</small>
          <br/><br/>
          <Form.Group controlId="exampleForm.ControlSelect3">

                <Form.Control name="mode" defaultValue={restaurant.mode} as="select">
                <option value={true}>Pro</option>
                <option value={false}>Lite</option>

                </Form.Control>
                
        </Form.Group> 

        <b>Set Active Menu</b>
      <br/>
          <small>Select a menu to be displayed to your guests.</small>
          <br/>
          <br/>

          <Form.Group controlId="exampleForm.ControlSelect1">

                <Form.Control name="active_menu_id" defaultValue={''} as="select">
                <option value="" disabled hidden>Choose here</option>
                {menus.length == 0 && <option value="null" disabled> No Menus </option>}
                {menus.map((menu)=>{
                    if(restaurant.active_menu_id === menu._id){
                        return(<option key={menu._id} value={menu._id}>{menu.name} (Active Now)</option>);
                    }

                    return (<option key={menu._id} value={menu._id}>{menu.name}</option>);
                })}
                </Form.Control>
        </Form.Group>
        <br/>
        <b>About The Restaurant</b>
          <br/>
          <small>This info will be displayed to your guests when they scan a tabme. QR code in your restaurant.</small>
          <br/>
          <br/>
              <Form.Group>
                  <Form.Control as="textarea" defaultValue={restaurant.about} rows={3} name="about" type="text"  placeholder="About" />
                  <Form.Text className="text-muted">
                  </Form.Text>
              </Form.Group>
            <br/>

        <b>Operating Hours</b>
      <br/>
          <small>Select the opening and closing hours.</small>
          <br/>
          <br/>
          <Form.Group controlId="exampleForm.ControlSelect4">
                <FormControl>
                        <TextField
                            id="time-opening-id"
                            label="Opening Time"
                            type="time"
                            name="time_opening"
                            defaultValue={restaurant.time_opening}
                            InputLabelProps={{
                            shrink: true,
                            }}
                            inputProps={{
                            step: 900, // 15 min
                            }}
                        />
                </FormControl>  
                <br/>   
                <FormControl>
                        <TextField
                            id="time-closing-id"
                            label="Closing Time"
                            type="time"
                            name="time_closing"
                            defaultValue={restaurant.time_closing}
                            InputLabelProps={{
                              shrink: true,
                            }}
                            inputProps={{
                            step: 900, // 15 min
                            }}
                        />
                </FormControl>  
        </Form.Group> 
         
        <TableContainer component={Paper}>
          {/* Weekly Opening and closing input */}
      {/* <Table className={classes.table} aria-label="simple table">
      <b style={{color:'red'}}>Under Development</b>
        <TableHead>
          <TableRow>
            <TableCell><b>Day</b></TableCell>
            <TableCell align="right"><b>Open/Close</b></TableCell>
            <TableCell align="right"><b>Opening</b></TableCell>
            <TableCell align="right"><b>Closing</b></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {hours_rows.map((row) => (
            <TableRow key={row.day_id}>
              <TableCell component="th" scope="row">
                {row.day}
              </TableCell>
              <TableCell align="right">
              <FormControlLabel
                            
                              defaultValue={row.open}
                              control={<Switch name={"open_"+row.day_id} defaultValue={row.open} defaultChecked={row.open} color="primary"/>}
                              label=""
                              labelPlacement="end"
                            />
              {row.open}</TableCell>
              <TableCell align="right">
              
              <FormControl>
                        <TextField
                            id={"time-opening-id-"+row.day_id}
                            label="Opening Time"
                            type="time"
                            name={"time_opening_"+row.day_id}
                            defaultValue={row.opening}
                            InputLabelProps={{
                            shrink: true,
                            }}
                            inputProps={{
                            step: 900, // 15 min
                            }}
                        />
                </FormControl> 
              
              </TableCell>
              <TableCell align="right">
              

              <FormControl>
                        <TextField
                            id={"time-closing-id-"+row.day_id}
                            label="Closing Time"
                            type="time"
                            name={"time_closing_"+row.day_id}
                            defaultValue={row.closing}
                            InputLabelProps={{
                            shrink: true,
                            }}
                            inputProps={{
                            step: 900, // 15 min
                            }}
                        />
                </FormControl> 

              
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table> */}
    </TableContainer>

          { restaurant.mode && <div>
            <Form.Group controlId="exampleForm.ControlSelect2">
            <br/>
                <b>Order Options</b>
                {/* <Form.Check id="ropen" name="order_options" value="table" type="checkbox" label={'In-Restaurant / Curbside'}/>
                <Form.Check id="popen" name="order_options" value="pickup" type="checkbox" label={'Pickup '}/>
                <Form.Check id="dopen" name="order_options" value="delivery" type="checkbox" label={'Delivery '} /> */}
                {default_order_options.map((optn)=>{
                  return <Form.Check id={optn.id} name="order_options" value={optn.value} type="checkbox" label={optn.label} defaultChecked={restaurant.order_options.includes(optn.value)} />
                })}
                <br/>
                <b>Delivery </b> 
                <Form.Text>Set a delivery Charge (default <CurrencySymbol/>0.00) and a message.</Form.Text>
                <br/><Form.Control name="delivery_fee" type="number"  placeholder={"Delivery Charge"}
                defaultValue={parseFloat(restaurant.info.delivery.delivery_fee)}
                />
                <Form.Control as="textarea" rows={2} name="delivery_msg" type="text" placeholder="Delivery Message"
                defaultValue={restaurant.info.delivery.delivery_msg}
                 />
                
                <br/>
                <b>Pickup</b> 
                <Form.Control name="pickup_address" type="text"placeholder="Pickup Address"
                 defaultValue={restaurant.info.pickup.pickup_address}   
                  />
                <Form.Control name="pickup_msg"  as="textarea" rows={2}  type="text"  placeholder="Pickup Message" 
                defaultValue={restaurant.info.pickup.pickup_msg}  
                />
                <br/>
                
        </Form.Group>  
    <b>Set Pickup Time</b>
      <br/>
          <small>Select a pickup time be displayed to your guests.</small>
          <br/>
          <br/>
          <Form.Group controlId="exampleForm.ControlSelect2">
                <Form.Control name="pickup_time" defaultValue={''} as="select">
                <option value="" disabled hidden>Choose here</option>
                {pickup_timings.map((pt)=>{
                    if(pt === 0){
                        if(pt === parseInt(restaurant.pickup_time)){
                            return (<option key={pt} value={pt}>
                                Pickup (Disabled)
                                </option>);
                        }else{
                            return (<option key={pt} value={pt}>
                                Disable pickup
                                </option>);
                        }   
                    }
                    if(parseInt(restaurant.pickup_time) === pt){
                        return(<option key={pt} value={pt}>
                            {pt} (Active)
                            </option>);
                    }else{
                        return(<option key={pt} value={pt}>
                            {pt} 
                            </option>);
                    }
                })}

                </Form.Control>
        </Form.Group>   
      <b>Telegram Chat ID </b>
      <br/>
      <small>Receive order notifications on telegram </small>
      <Form.Group>
                <Form.Control name="telegram_chat_id" type="text" defaultValue={restaurant.info.telegram_chat_id} placeholder="Add Telegram ID"/>
                        <Form.Text className="text-muted">
                            Telegram Chat ID
                            <br/>
                        </Form.Text>
      </Form.Group>
      <br/>
        <b>Payment Methods</b>
          <br/>
          <small>These payment options will be availble to your guests when they scan a tabme QR code in your restaurant. Please complete the onboarding for payment methods before selecting any.</small>
        
              {restaurant.payment_methods && <Form.Group>
              <Form.Text className="text-muted">
                    Select Appropriate Option(s)
                    <br/>
                  </Form.Text>
                    {/* <Form.Check type="checkbox" name="payment_methods[]" value="stripe" label="Stripe" defaultChecked={true}/> */}
                    
                    {payment_options.map(p_opt=>{
                      return (<><Form.Check defaultChecked={restaurant.payment_methods.includes(p_opt.type)} name="payment_methods" type="checkbox" value={p_opt.type} label={p_opt.label}/></>);
                    })}
                    <br/>
                    <Form.Control name="paypal_client_id" type="text" defaultValue={restaurant.info.paypal_client_id} placeholder="Add Paypal Client ID"/>
                        <Form.Text className="text-muted">
                            Paypal Client ID
                            <br/>
                        </Form.Text>
              </Form.Group>}
            
              {!restaurant.payment_methods && 
              <Form.Group>
                  <Form.Text className="text-muted">
                      Select Default Option(s)
                      <br/>
                  </Form.Text>
                   <Form.Check type="checkbox" name="payment_methods[]" value="stripe" label="Stripe" defaultChecked={true}/>
                </Form.Group>}

                </div>}
                          {/* </div> */}
                          <br/>
                          <div style={{float:'right'}}>  
                          <Button variant="contained" color="secondary" onClick={handleUpdateSubmit}>
                            Update
                            </Button>
                            <br/><br/>
                          </div>
      </div>
      
      </Form>
      
      </Grid>
        <Grid item xs={12} md={5} lg={4}>
                      {/* <h5><b>Uploads</b></h5> */}
                      <Paper className={classes.pads} >
                            <br/>
                            <center>
                            
                        <Image style={{borderRadius:"50%"}} height="200px" src={`${ENV.CDN_URL}/user_public_assets/logos/${restaurant._id}.png`}/>
                        <h5><b>Logo</b></h5>
                        <p>
                        <small>The image should be in a small, PNG format with dimensions in 1:1 ratio.</small>
                        </p>
                        
                        <br/>
                        <Form method="POST" onSubmit = {handleUpload} encType="multipart/form-data">
                            <div className="field">
                                    <input type="file" onChange={handleFileChange} name="upl" id="upl"/>
                                </div>
                                <br/>
                                <Button variant="contained" color="primary" type="submit"> Save </Button>
                        </Form>
                        
                        </center>
                        <hr/>
                        </Paper>

                        <Paper className={classes.pads} >
                            
                            <br/>
                            <center>
                        <Image style={{borderRadius:"8px"}}  height="175px" src={`${ENV.CDN_URL}/user_public_assets/banners/${restaurant._id}.png`}/>
                        <h5><b>Banner</b></h5>

                        <p>
                        <small>The image should be of PNG format with width : height ratio "9:4"</small>
                        </p>
                        
                        <br/>
                        <Form method="POST" onSubmit = {handleUploadBanner} encType="multipart/form-data">
                            <div className="field">
                                    <input type="file" onChange={handleFileChange} name="upl2" id="upl2"/>
                                </div>
                                <br/>
                                <Button variant="contained" color="primary" type="submit"> Save </Button>
                                <br/><br/>
                        </Form>
                        
                        </center>
                        
                        </Paper>


        </Grid>
      </Grid>

     </div>
     </div>

     <div className="snackbar-div">    
    {openSnackbar.isOpen && (
            <Snackbar
              anchorOrigin={{
                vertical: "bottom",
                horizontal: "center"
              }}
              style={{zIndex:10000000}}
              onClose={handleSnackbarClose}
              open={openSnackbar.isOpen}
              autoHideDuration={10000}
              message={openSnackbar.msg}
              action={
                <React.Fragment>
                  <IconButton
                    size="small"
                    aria-label="close"
                    color="inherit"
                    onClick={handleSnackbarClose}
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </React.Fragment>
              }
            />
          )}
          
          </div>

  </React.Fragment>);
}