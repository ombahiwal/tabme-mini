import React, { useEffect } from "react";
import { Redirect } from "react-router-dom";
import clsx from "clsx";
import LoadingOverlay from "react-loading-overlay";
import { makeStyles } from "@material-ui/core/styles";
import CssBaseline from "@material-ui/core/CssBaseline";
import Drawer from "@material-ui/core/Drawer";
import Box from "@material-ui/core/Box";
import AppBar from "@material-ui/core/AppBar";
import Toolbar from "@material-ui/core/Toolbar";
import List from "@material-ui/core/List";
import Typography from "@material-ui/core/Typography";
import Divider from "@material-ui/core/Divider";
import IconButton from "@material-ui/core/IconButton";
import ExitToAppIcon from "@material-ui/icons/ExitToApp";
import RestoreIcon from '@material-ui/icons/Restore';
import Chip from "@material-ui/core/Chip";
import BadgeAvatars from './BadgeAvatars';

import FormControlLabel from '@material-ui/core/FormControlLabel';
// import FormControl from '@material-ui/core/FormControl';

import FiberManualRecordIcon from "@material-ui/icons/FiberManualRecord";
import Badge from "@material-ui/core/Badge";
import Container from "@material-ui/core/Container";
import Grid from "@material-ui/core/Grid";
import Paper from "@material-ui/core/Paper";
import Link from "@material-ui/core/Link";
import MenuIcon from "@material-ui/icons/Menu";
import ChevronLeftIcon from "@material-ui/icons/ChevronLeft";
import NotificationsIcon from "@material-ui/icons/Notifications";
import { Button, FormGroup } from "@material-ui/core";
import Switch from '@material-ui/core/Switch';
// import from '@bit/nexxtway.react-rainbow.checkbox-toggle';

// Comp
import CDCard from "../shared/CartDishCard";
// import CreateMenu from "../CreateMenuComponent";
// import CreateMenu2 from "../CreateMenuComponent.2";
import MenuCreator from "../MenuCreatorPanelComponent";
import RestaurantProfile from "../ProfileComponent";
// import QRGenerator from "../QRGeneratorComponent";
import OrdersTable from "../OrdersTableComponent";
import PastOrders from "../PastOrdersComponent";
// import CoronaList from "../CoronaListComponent";
import PaymentsLiteDataTable from '../PaymentLiteTable';
import ChannelsPanel from '../ChannelsPanel'
// import QRGeneratorPanel from "../QRGeneratorPanel";
// Modal
import { Modal } from "react-rainbow-components";
import Snackbar from "@material-ui/core/Snackbar";

// Nav
import ListSubheader from "@material-ui/core/ListSubheader";
import DashboardIcon from "@material-ui/icons/Dashboard";
import RestaurantIcon from "@material-ui/icons/Restaurant";
import CloseIcon from "@material-ui/icons/Close";
import PeopleIcon from "@material-ui/icons/People";
import StorefrontIcon from "@material-ui/icons/Storefront";
import BarChartIcon from "@material-ui/icons/BarChart";
import MenuBookIcon from "@material-ui/icons/MenuBook";
import CropFreeIcon from "@material-ui/icons/CropFree";
import PaymentIcon from '@material-ui/icons/Payment';
import PrintIcon from '@material-ui/icons/Print';
// ListItems
import ListItem from "@material-ui/core/ListItem";
import MenuItem from "@material-ui/core/MenuItem";
import ListItemIcon from "@material-ui/core/ListItemIcon";
import ListItemText from "@material-ui/core/ListItemText";
import NewReleasesIcon from "@material-ui/icons/NewReleases";
import TimelapseIcon from "@material-ui/icons/Timelapse";
import CheckCircleOutlinedIcon from "@material-ui/icons/CheckCircleOutlined";
// import { mainListItems, secondaryListItems } from './listItems';
// import Chart from './Chart';
// import Deposits from './Deposits';
import Cookies from "universal-cookie";
import DataService from "../../services/data-service";
import { useDispatch, useSelector } from "react-redux";

// import { light } from "@material-ui/core/styles/createPalette";
import CurrencySymbol from "../CurrencySymbolComponent";
import useSound from "use-sound";
// import boopSfx from "./tring.m4a";
// import { setState } from "expect/build/jestMatchersObject";
import SimpleNotification from '../shared/SimpleNotification';
import axios from 'axios';

import Store from '../../redux/Store';


var _ = require('lodash');
const ENV = require('../../services/env-vars');
var Actions = require("../../redux/actions/index");
const cookies = new Cookies();
// import Orders from './Orders';

function Copyright(){
  return (
    <Typography variant="body2" color="textSecondary" align="center">
      {"Copyright © "}
      <Link color="inherit" target="_blank" href="https://tabme.io/">
        tabme
      </Link>{" "}
      {new Date().getFullYear()}
      {"."}<br/>
      <span>
      <small><center>
        <br/><br/>
    <a href={`${ENV.CDN_URL}/agb.html`} rel="noopener noreferrer" target="_blank" >Terms & Conditions</a>
    <br/><a href={`${ENV.CDN_URL}/datapolicy.html`} rel="noopener noreferrer" target="_blank">Data and Privacy Policy</a>
    &nbsp;|&nbsp; <a href={`${ENV.CDN_URL}/impressum.html`} rel="noopener noreferrer" target="_blank">Imprint</a>
    </center></small>
      </span>
      <audio className="audio-element">
        <source muted={true} src={`${ENV.CDN_URL}/app-public-assets/tring.m4a`}></source>
      </audio>
    </Typography>
  );
}

const drawerWidth = 220;

const useStyles = makeStyles(theme =>({
  root: {
    display: "flex"
  },
  toolbar: {
    paddingRight: 24 // keep right padding when drawer closed
  },
  toolbarIcon: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    padding: "0 8px",
    ...theme.mixins.toolbar
  },
  appBar: {
    background: "#282c34",
    zIndex: theme.zIndex.drawer + 1,
    transition: theme.transitions.create(["width", "margin"], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen
    })
  },

  appBarShift: {
    marginLeft: drawerWidth,
    width: `calc(100% - ${drawerWidth}px)`,
    transition: theme.transitions.create(["width", "margin"], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen
    })
  },
  menuButton: {
    marginRight: 36
  },
  menuButtonHidden: {
    display: "none"
  },
  title: {
    flexGrow: 1
  },
  drawerPaper: {
    position: "relative",
    whiteSpace: "nowrap",
    width: drawerWidth,
    transition: theme.transitions.create("width", {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen
    })
  },
  drawerPaperClose: {
    overflowX: "hidden",
    transition: theme.transitions.create("width", {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen
    }),
    width: theme.spacing(7),
    [theme.breakpoints.up("sm")]: {
      width: theme.spacing(9)
    }
  },
  appBarSpacer: theme.mixins.toolbar,
  content: {
    flexGrow: 1,
    height: "100vh",
    overflow: "auto"
  },
  container: {
    paddingTop: theme.spacing(4),
    paddingBottom: theme.spacing(4)
  },
  paper: {
    padding: theme.spacing(2),
    display: "flex",
    overflow: "auto",
    flexDirection: "column"
  },
  fixedHeight: {
    height: 240
  },
  typography: {
    fontFamily: [
      "'Rubik'",
      'san serif',
    ].join(','),
  }
}));

// const user_service_url = "http://localhost:8002/api/";
const user_service_url = ENV.API_URL+"/api/v1/us/";

async function sendToPrinter(order, restaurant){
  console.log('printing Order ', order);
  try{
    var resp  = await axios.post('http://localhost:9000/print/order', {order:order}, {timeout:5000});
    if(resp.data.success){
      console.log('print success');
    }else{
      console.log('print failed');
    }
  }catch(e){}
  // Send to rpi printer
  try{
    var resp2 = await axios.post('https://api.tabme.io/api/v1/ds/' + 'print/cloud/rpi/job/enqueue', {job:{m_id:restaurant._id, status:"QUEUED", job:order, type:"ORDER", active:true}});
  }catch(e){
    console.log(e)
  }
}

export default function Dashboard() {
  const classes = useStyles();
  const [status, setstatus] = React.useState(false);
  const [open, setOpen] = React.useState(false);

  const [openSnackbar, setOpenSnackbar] = React.useState({
    isOpen: true,
    msg: "Welcome!"
  });

  var [restaurant, setRestaurantState] = React.useState(cookies.get("gastro"));
  const [loading, setLoading] = React.useState(false);
  const [dashNav, setDashNav] = React.useState(restaurant.mode ? 1 : 6); // 1 6 Dashboard
  const [showCustomerInfo, setShowCustomerInfo] = React.useState(false);
  var order_store = useSelector(state => state.order);
  var [openOrders, setOpenOrders] = React.useState({
    isOpen: false,
    orders: useSelector(state => state.order)
  });
  
  var [modalOpen, setModalOpen] = React.useState(false);
  var [redirect, setRedirect] = React.useState(false);
  var restaurant_p = useSelector(state => state.restaurant);
  // var [soundToggle, setSoundToggle] = React.useState('');
  var soundToggle = true;
  var countOrders = 0;
  
  // const [play] = useSound(boopSfx);
  // var soundInterval;
  // var test_val = false;
  var [autoToggle, setAutoToggle] = React.useState(useSelector(state=>state.config.auto_print));
  var [autoPrintToggle, setAutoPrintToggle] = React.useState(useSelector(state=>state.config.auto_print));
  // var config = useSelector(state=>state.config);
 
  const handleAutoToggle = async (event) => {
    dispatch(Actions.setUserConfig({auto_print:autoPrintToggle, auto_toggle:event.target.value === 'true'}));
    // console.log(autoToggle, event.target.value);
    setAutoToggle(!autoToggle);
    
  };

  const handleAutoPrintToggle = async (event) => {
    dispatch(Actions.setUserConfig({auto_print:event.target.value === 'true', auto_toggle:autoToggle}));
    console.log(autoPrintToggle, event.target.value);
    setAutoPrintToggle(!autoPrintToggle);
  };

  const handleUpdateProfileParams = async (event, type) => {
    // setAutoToggle(!autoToggle);
    var data = new Object(restaurant);
    data.open = (!restaurant.open).toString();
    // data.mode = (!restaurant.mode).toString();
    console.log(data);
    try{
      setOpenSnackbar({isOpen:true, msg:"Updating ..."});
      var resp = await axios.post(user_service_url+'gastro/update/async', {_id:restaurant._id, updates:data, password:data.password, email:restaurant.email});
      if(resp.data.success === true){
          setOpenSnackbar({isOpen:true, msg:"Updated!"});
          if(resp.data.restaurant){
              // setRestaurant(resp.data.restaurant);
              dispatch(Actions.setRestaurant(resp.data.restaurant));
              console.log(resp.data.restaurant);
              cookies.remove('gastro');
              cookies.set('gastro', resp.data.restaurant);
              // props.update(resp.data.restaurant);
              setRestaurantState(resp.data.restaurant);
              
          }else{
                setOpenSnackbar({isOpen:true, msg:"Some Error Occured, Please try again later."});
            } 
          
          }
  
    }catch(e){}
      // console.log(resp.data);  
  
  };


  // var [new_orders_interval, setNewOrdersInterval] = React.useState(0);
  function updateDashboardState(state_update_call){
    console.log('---updated dashboard status ', state_update_call);
    setRestaurantState(state_update_call);
      cookies.set('gastro', state_update_call, {path:'/'});
      setstatus(false);
      setstatus(true);
  }
  const handleSoundToggle = event => {
    soundToggle = !soundToggle;
    // setSoundToggle(!soundToggle);
    // setstatus(false);
  };

  const handleSnackbarClose = () => {
    setOpenSnackbar({ isOpen: false, msg: "" });
    return;
  };

  const handleDrawerOpen = () => {
    setOpen(true);
  };
  const handleDrawerClose = () => {
    setOpen(false);
  };
  const fixedHeightPaper = clsx(classes.paper, classes.fixedHeight);
  var count = 0;
  var Orders = [];
  var dispatch = useDispatch();
  // Set Restaurant in store from cookies

  useEffect(() => {
    const audioEl = document.getElementsByClassName("audio-element")[0];
    // console.log(audioEl.play());
    // var oldOrders;
    setTimeout(async () => {
      // Check restaurant Login
      if (restaurant)
        if (restaurant._id === "test") {
          var r = cookies.get("gastro");
          if (r === undefined) {
            // redirect
            console.log("hello");
            setRedirect(true);
          } else {
            // set Store
            setstatus(true);
            console.log(restaurant_p);
            setRestaurantState(cookies.get("gastro"));
            restaurant_p = cookies.get("gastro");
            dispatch(Actions.setRestaurant(restaurant_p));

            // Fetch Orders
            setLoading(true);
            Orders = await DataService.fetchOpenOrders({
              restaurant_id: restaurant._id,
              open: true
            });
            Orders = Orders.data.orders;
            console.log(Orders);
            dispatch(Actions.setOrder(Orders));
            setOpenOrders({ isOpen: true, orders: Orders });
            setLoading(false);
          }
        } else {
          setstatus(true);
          // Fetch Orders
          setLoading(true);
          Orders = await DataService.fetchOpenOrders({
            restaurant_id: restaurant._id,
            open: true
          });
          Orders = Orders.data.orders;
          console.log(Orders);
          dispatch(Actions.setOrder(Orders));
          setOpenOrders({ isOpen: true, orders: Orders });
          setLoading(false);
        }

    }, 0);

    function containsObject(obj, list) {
      var res = _.find(list, function(val){ return _.isEqual(obj, val)});
      return (_.isObject(res))? true:false;
     }

     var new_orders_idxs = [];

    const ordersTimerFunction = async () => {
      console.log()
      
      if (restaurant)
        if (restaurant._id === "test") {
          var r = cookies.get("gastro");

          if (r === undefined) {
            // redirect
            // console.log("hello");
            setRedirect(true);
          } else {
            // set Store
            setstatus(true);
            restaurant_p = cookies.get("gastro");
            setRestaurantState(cookies.get("gastro"));
            dispatch(Actions.setRestaurant(restaurant_p));
          }
        } else {
          setstatus(true);
          
          var check_autoprint = false;
          var oldOrders = countOrders;
          var oldOrders_arr = [];  
          
          try{
            oldOrders_arr = Array.isArray(Orders) ? Orders.slice() : [];
            // check_autoprint = autoPrintToggle;
            check_autoprint = Store.getState().config.auto_print;
          // check_autoprint = Boolean(document.getElementById('auto-print-toggle').value === 'true');
          }catch(e){
            console.log(e);
          }
          Orders = await DataService.fetchOpenOrders({
            restaurant_id: restaurant._id,
            open: true
          });
          Orders = Orders.data.orders;
          dispatch(Actions.setOrder(Orders));
          setOpenOrders({ isOpen: true, orders: Orders });
          // Check New Orders
          countOrders = 0;
          
          
          // new_orders_idxs = [];
          Orders.map((order, idx) => {
            // console.log(order.status);
            if (order.status === "Received"){
              countOrders += 1;
              // Auto Accepying
              // console.log('update012'); 
                // hack for getting auto toggle value in interval function.
                try{
                  // if(Boolean(document.getElementById('auto-toggle').value === 'true')){
                if(Store.getState().config.auto_toggle){
                  console.log('update012');
                  updateOrderStatusAuto({
                      order_id: order._id,
                      status: "Preparing",
                      isComplete: false,
                      open: true
                    });
                }
                // console.log(check_autoprint)
                if(check_autoprint){

                    if(!containsObject(order, new_orders_idxs)){
                      sendToPrinter(order, restaurant);
                      new_orders_idxs.push(order);
                      // return true;
                      }else{
                        // return true
                      }
                  
                  // sendToPrinter(order);
                }
              }catch(e){
                console.log('auto-toggle element not set');
              }
            }
          });

          try{
          if (countOrders > 0) {
            // console.log(new_orders_idxs, oldOrders_arr);
            // Auto Print
              // if( Boolean(document.getElementById('auto-print-toggle').value === 'true')){
              //   new_orders_idxs.map((new_order)=>{
              //     console.log('n', new_order)
              //     if(!containsObject(new_order, oldOrders_arr))
              //       {sendToPrinter(new_order) 
              //       console.log('n', new_order)
              //       }
              //   });
              // }
          
            if (soundToggle) {
              
              var noti = new SimpleNotification();
              if(oldOrders !== countOrders){
                noti.showNotification("New Order Received!");
           
              }
              var ua = navigator.userAgent.toLowerCase(); 
              // console.log(ua);
              // console.log(ua.indexOf('firefox'), ua.indexOf('chrome') > -1, ua.indexOf('safari'))
              // playSound();
              
              if(ua.indexOf('firefox')> -1){
                audioEl.muted = false;
                    audioEl.play();
              }
                if (ua.indexOf('safari') != -1) { 
                  if (ua.indexOf('chrome') > -1 || ua.indexOf('firefox') > -1 ) {
                    audioEl.muted = false;
                    audioEl.play();
                  } else {
                    // alert("2") // Safari
                    try{
                      audioEl.muted = false;
                      audioEl.play();
                    }catch(e){}
                    
                  }
                }        
            }
          }else{
            // Notification.requestPermission();
          }
        }catch(e){}

          // console.log(soundToggle);
          // console.log(Orders);
        }
    };

    window.new_orders_interval = setInterval(ordersTimerFunction, 10000);
    // window.update_interval = setInterval(()=>{
      
    // }, 12000);
    /*
      setInterval(()=>{
        // audioEl.play();
      }, 3000);
      */
  }, []);

  // Data Functions
  function updateOrderStatusAuto(params) {
    // Order Update
    var resp;
    setLoading(true);
    setTimeout(async () => {
      // setLoading(true);
      resp = await DataService.updateOrderStatus(params);
      Orders = await DataService.fetchOpenOrders({
        restaurant_id: restaurant._id,
        open: true
      });
      // console.log(Orders);
      Orders = Orders.data.orders;
      setOpenOrders({ isOpen: true, orders: Orders });

      if (resp.data.success === true) {
        setOpenSnackbar({ isOpen: true, msg: "New Orders Accepted!" });
        // sendToPrinter(params)
      } else {
        setOpenSnackbar({ isOpen: true, msg: "Couldnot Update Order!" });
      }

      setLoading(false);
    }, 0);
    // setLoading(false);
    closeModal();
  }

  function updateOrderStatus(params) {
    // Order Update
    var resp;
    setLoading(true);
    
    // Print Orders when accepted if autoprint is selected
    // if(params.status === 'Preparing' && Boolean(document.getElementById('auto-print-toggle').value === 'true')){
    //   Orders.find(ord=>{
    //     if(params.order_id === ord._id){
    //       sendToPrinter(ord);    
    //       return true;
    //     }
    //   }) 
    // }

    setTimeout(async () => {
      setLoading(true);
      resp = await DataService.updateOrderStatus(params);
      Orders = await DataService.fetchOpenOrders({
        restaurant_id: restaurant._id,
        open: true
      });
      // console.log(Orders);
      Orders = Orders.data.orders;
      setOpenOrders({ isOpen: true, orders: Orders });

      if (resp.data.success === true) {
        setOpenSnackbar({ isOpen: true, msg: "Order Updated!" });
      } else {
        setOpenSnackbar({ isOpen: true, msg: "Couldnot Update Order!" });
      }
      

      setLoading(false);
    }, 0);
    setLoading(false);
    closeModal();
  }

  // Dish Function
  function renderCartDishCard(dish, currency) {
    var rem = false;

    return (
      <div key={dish.dish_id}>
        {dish.optionSets.map((optsobj, idx) => {
          return (
            <CDCard
              currency={currency}
              optionobj={optsobj}
              cartdish={dish}
              remove={rem}
              key={idx}
              optidx={idx}
            />
          );
        })}
      </div>
    );
  }

  function renderDishes(order) {
    if (!order) {
      return;
    }
    var count;
    if (order.cart.dishes.length > 0) {
      count = 0;
      return (
        <div>
          {order.cart.dishes.map(cartdish => {
            count += 1;
            return (
              <div key={cartdish.dish_id}>
                {renderCartDishCard(cartdish, order.cart.currency)}
              </div>
            );
          })}{" "}
        </div>
      );
    } else {
      return (
        <div className="col-12">
          <center>No Dishes.</center>
        </div>
      );
    }
  }

  // UI Functions

  function openModal(order) {
    setModalOpen({ isOpen: true, order: order });
    console.log(order);
    console.log(openOrders);
    return;
  }

  function closeModal() {
    setShowCustomerInfo(false);
    setModalOpen({ isOpen: false, order: null });
  }

  function customerInfo(order) {
    if (order.cart.currency) {
      if (showCustomerInfo) {
        return (
          <>
            <b>Customer : </b>
            {order.user.fname} {order.user.lname}
            <br />
            <b>Contact : </b>
            {order.user.email} <br/>
            {(order.user.phone !== order.user.email) && order.user.phone} 
            {order.cart.pmethod === 'Paypal Client' && <span><small>Check your paypal account for details</small></span>} 
          </>
        );
      } else {
        return (
          <a
            href="#"
            onClick={() => {
              setShowCustomerInfo(!showCustomerInfo);
            }}
          >
            <small>customer info</small>
            <br />
          </a>
        );
      }
    } else {
      return;
    }
  }

  function renderModal() {
    var order;
    if (modalOpen.isOpen) {
      order = modalOpen.order;
      var dt_order = new Date(order.createdAt);
      dt_order =
        ("0" + (dt_order.getMonth() + 1)).slice(-2) +
        "/" +
        dt_order.getDate() +
        "/" +
        dt_order.getFullYear() +
        " at " +
        ("0" + dt_order.getHours()).slice(-2) +
        ":" +
        ("0" + dt_order.getMinutes()).slice(-2);
      var dt_order_update = new Date(order.updatedAt);
      dt_order_update =
        ("0" + (dt_order_update.getMonth() + 1)).slice(-2) +
        "/" +
        dt_order_update.getDate() +
        "/" +
        dt_order_update.getFullYear() +
        " at " +
        ("0" + dt_order_update.getHours()).slice(-2) +
        ":" +
        ("0" + dt_order_update.getMinutes()).slice(-2);

      var updateParams = {
        order_id: order._id,
        open: true,
        isComplete: false,
        status: "None"
      };
      var btnText = "Accept Order";
      // Change status update mechanism June 2023 Update.
      // Jump from accept to close order.
      switch (order.status) {
        case "Received":
          btnText = "Accept Order";
          updateParams.status = "Served";
          break;
        case "Preparing":
          btnText = "Order Served!";
          updateParams.status = "Served";
          break;
        case "Served":
          btnText = "Close Order";
          updateParams.status = "Completed";
          updateParams.isComplete = true;
          updateParams.open = false;
          break;
      }
     
      switch(parseInt(order.tablenum)){
        case -1:
          order.tablenum = 'Pickup';
        break;
        case -2:
          order.tablenum = 'Delivery';
        break;
        case -4:
          order.tablenum = order.cart.order_label;
        break;
      }
      return (
        <div className="d-flex">
          <Modal
            id="modal-2"
            className="mw-90 w-90 d-flex"
            isOpen={modalOpen.isOpen}
            onRequestClose={() => {
              closeModal();
            }}
          >
            <div className="container">
              <div className="row">
                <div className="col-12">
                  <center>
                    <h5>
                      <b>
                        Order Details ({order._id.slice(18, 24).toUpperCase()})
                      </b>
                    </h5>
                    {(typeof order.tablenum !== "number") && (
                      <h6>
                        <b>
                          {order.tablenum +
                            ` (${String(
                              parseInt(order._id.slice(18, 24), 16)
                            ).slice(5, 8)})`}
                        </b>
                      </h6>
                    )}
                    {(order.tablenum === "number") && (
                      <h6>
                        <b>Table No. {order.tablenum}</b>
                      </h6>
                    )}
                  </center>
                </div>
              </div>
              <hr />

              <div className="row">
                <div className="col-12">
                  <h5>
                    <b>Items</b>
                  </h5>
                  {renderDishes(order)}
                  <br />
                  {order.cart.notes && (
                    <>
                      {" "}
                      <b>Notes : </b>{" "}
                      <p style={{ "max-width": "75%" }}>{order.cart.notes}</p>{" "}
                    </>
                  )}
                  {order.cart.pickup_date && <b>Pickup : {(new Date(order.cart.pickup_date.toString())).toString()} </b>}
                </div>
              </div>
              <hr/>
              <div className="row">
                <div className="col-8">
                  <h5>
                    <b>Info <a href="#" onClick={()=>{sendToPrinter(order, restaurant)}}><PrintIcon/></a></b>
                  </h5>
                
                  {order.tablenum === "Delivery" && <h6><b>Delivery Address :</b><br/>{`${order.user.address} - ${order.user.zip}`}<hr/></h6>}
                  <b>
                    Total Price :{" "}
                    <CurrencySymbol currency={order.cart.currency} />{" "}
                    {order.cart.totalCost.toFixed(2)}
                  </b>
                  <br />
                  <b>Total Items : {order.cart.itemCount}</b>
                  <br />
                  <b>Status : </b>
                  {order.status === 'Served' ? 'Served / Accepted' : order.status }
                  <br />
                  <b>Method : </b> {order.cart.pmethod}
                  <br/>
                  {order.cart.promo_data && <><b>Promo : </b> {order.cart.promo_data.promo}</>}
                  <br/>
                  {customerInfo(order)}
                  <hr />
                  <b>Updated On : </b>
                  <small>{dt_order_update}</small>
                  <br />
                  <b>Placed On : </b>
                  <small>{dt_order}</small>
                  <br />
                  <hr />
                  <h5>
                    <b>IDs</b>
                  </h5>
                  <b>Order ID : </b> {order._id.slice(18, 24).toUpperCase()}
                  <br />
                  <b>Payment ID : </b>
                  {order.paymentInfo.slice(18, 24).toUpperCase()}
                  <br />
                  <b>Menu ID : </b>
                  {order.menu_id.slice(18, 24).toUpperCase()}
                  <br />
                  <br />
                  {order.open && order.status !== "Served" && (
                    <Button
                      onClick={() => {
                        updateOrderStatus({
                          order_id: order._id,
                          status: "Cancelled",
                          isComplete: false,
                          open: false
                        });
                      }}
                      size="small"
                      variant="contained"
                      color="secondary"
                    >
                      Reject Order
                    </Button>
                  )}
                </div>

                <div className="col-4">
                  {order.open && (
                    <Button
                      onClick={() => {
                        updateOrderStatus(updateParams);
                      }}
                      variant="contained"
                      color="primary"
                    >
                      <b>{btnText}</b>
                    </Button>
                  )}
                  <br />
                  <br />
                </div>
              </div>
            </div>
          </Modal>
        </div>
      );
    } else {
      return <div></div>;
    }
  }
  if (redirect || restaurant === undefined) {
    return <Redirect to="/" />;
  }
  function getNewOrderCount() {
    var new_order_count = 0;
    openOrders.orders.map(order => {
      if (order.status === "Received") {
        new_order_count += 1;
        }
    });
    // console.log('test');
    return new_order_count;

  }
  var drawer_items_lite =[
    // {label:"Profile", icon:<StorefrontIcon/>, n:6, func:()=>{setDashNav(6)}},
    {label:"Channels", icon:<CropFreeIcon/>, n:8, func:()=>{setDashNav(8)}},
    // {label:"Menu Creator", icon:<MenuBookIcon/>, n:7, func:()=>{setDashNav(7)}},
    {label:"Logout", icon:<ExitToAppIcon/>, n:9, func:() => {
      window.clearInterval(window.new_orders_interval);
      dispatch(Actions.setRestaurant({_id:"test", rname:""}));
      setDashNav(9);
      cookies.remove("gastro", { path: "/" });
    }},
  ];

  var drawer_items_pro =[
    {label:"Dashboard", icon:<DashboardIcon/>, n:1, func:()=>{setDashNav(1)}, mode:true},
    // {label:"Payments Lite", icon:<PaymentIcon/>, n:2, func:()=>{setDashNav(2)}, mode:true},
    {label:"Past Orders", icon:<RestoreIcon/>, n:3, func:()=>{setDashNav(3)}, mode:true},
  ];

  if(restaurant !== undefined)
    return (
      <div className={classes.root}>
        {redirect && <Redirect to="/" />}
        <CssBaseline />
        <AppBar
          position="absolute"
          className={clsx(classes.appBar, open && classes.appBarShift)}
        >
          <Toolbar className={classes.toolbar}>
            <IconButton
              edge="start"
              color="inherit"
              aria-label="open drawer"
              onClick={handleDrawerOpen}
              className={clsx(
                classes.menuButton,
                open && classes.menuButtonHidden
              )}
            >
              <MenuIcon />
            </IconButton>
          
            <Typography
              component="h1"
              variant="h6"
              color="inherit"
              noWrap
              className={classes.title}
            >
              <span className="logo">
                tabme<span className="greendot">.</span>
              </span>{" "}
              <span className="restaurant-name"> </span>
              Dashboard
              <input type="hidden" id="auto-toggle" value={!autoToggle}/>
          <input type="hidden" id="auto-print-toggle" value={!autoPrintToggle}/>
            </Typography>

          {getNewOrderCount()>0 && <Chip
                        icon={<NotificationsIcon/>}
                        color="primary"
                        label={<span><b>{getNewOrderCount().toString()}</b> <small>New Orders</small></span>}
                      />}

            <IconButton
            onClick={()=>{setDashNav(6)}}
            >
            <BadgeAvatars r_id={restaurant._id} state={restaurant.open}/>
            </IconButton>
          </Toolbar>
        </AppBar>
        <Drawer
          variant="permanent"
          classes={{
            paper: clsx(classes.drawerPaper, !open && classes.drawerPaperClose)
          }}
          open={open}
        >
          <div className={classes.toolbarIcon}>
            <IconButton onClick={handleDrawerClose}>
              <ChevronLeftIcon />
            </IconButton>
          </div>
          <Divider />
          
          {restaurant.mode && drawer_items_pro.map((drawer_item)=>{
              return(
                <MenuItem
                  onClick={drawer_item.func}
                  button
                  selected={dashNav===drawer_item.n}
                >
                <ListItemIcon >
                {drawer_item.icon}
                </ListItemIcon>
                <ListItemText primary={drawer_item.label} />
                </MenuItem>
                );
          })}
          <Divider />
          <List>
            {/* <ListSubheader inset>Restaurant</ListSubheader> */}
            {drawer_items_lite.map((drawer_item)=>{
              return(
                <MenuItem
                  onClick={drawer_item.func}
                  button
                  selected={dashNav===drawer_item.n}
                >
                <ListItemIcon >
                {drawer_item.icon}
                </ListItemIcon>
                <ListItemText primary={drawer_item.label} />
                </MenuItem>
                );
          })}

          </List>
        </Drawer>

        <main className={classes.content}>
          <LoadingOverlay active={loading} spinner text="Loading...">
            <div className={classes.appBarSpacer} />
            {dashNav === 1 && (
              <Container className={classes.container}>
                <Grid container spacing={4}>

                  <Grid item xs={12}>
                    <center>
                      <h5>
                        <b>Current Orders</b>
                      </h5>
                    </center>
                    {openOrders.isOpen && (
                      <OrdersTable
                        id="12"
                        orders={openOrders.orders}
                        renderdishesfunc={renderDishes}
                        updateorderstat={updateOrderStatus}
                        btnfunction={openModal}
                        printfunc={sendToPrinter}
                        open={true}
                      />
                    )}
                  </Grid>

                  <Grid item xs={6} md={3} lg={3}>
                    <Paper className={fixedHeightPaper}>
                  <FormGroup>
                    <h5><b>Quick Access</b></h5>
                      <small>
                        <b>Pickup time : {restaurant.pickup_time} min.</b>
                      </small>
                      <br/>
                       <FormControlLabel
                              value={!autoToggle}
                              control={<Switch onChange={handleAutoToggle} checked={autoToggle} color="primary"/>}
                              label="Auto Accept"
                              labelPlacement="end"
                            />
                            <FormControlLabel
                              value={!autoPrintToggle}
                              control={<Switch onChange={handleAutoPrintToggle} checked={autoPrintToggle} color="primary"/>}
                              label="Auto Print"
                              labelPlacement="end"
                            />
                        <FormControlLabel
                              value={restaurant.open}
                              control={<Switch onChange={handleUpdateProfileParams} checked={restaurant.open} color="secondary" />}
                              label="Open / Close"
                              labelPlacement="end"
                            />
                      </FormGroup>
                    </Paper>
                  </Grid>

                  <Grid item xs={4} md={4} lg={6}></Grid>
                  <Grid item xs={4} md={4} lg={4}></Grid>
                  <Grid item xs={4} md={4} lg={4}></Grid>
                  <Grid item xs={4} md={4} lg={4}></Grid>
                </Grid>

                <Box pt={4}>
                  <Copyright />
                </Box>
              </Container>
            )}

            {dashNav === 2 && <PaymentsLiteDataTable merchant={restaurant}/>}

            {dashNav === 3 && (
              <PastOrders
                restaurant={restaurant}
                rdf={renderDishes}
                openmodal={openModal}
              />
            )}
            {/* {dashNav === 4 && <CoronaList />} */}
            {/* {dashNav === 5 && (
              <Container>
                {" "}
                <br />
                Analytics (Coming Soon...){" "}
              </Container>
            )} */}
            {dashNav === 6 && <RestaurantProfile updateDashboardState={updateDashboardState} restaurant={restaurant} />}
            {dashNav === 7 && <MenuCreator />}
            {dashNav === 8 && <ChannelsPanel restaurant={restaurant} />}
            {dashNav === 9 && <Redirect to="/" />}
            {/* {dashNav === 10 && } */}
          </LoadingOverlay>
          {renderModal()}
          {openSnackbar.isOpen && (
            <Snackbar
              anchorOrigin={{
                vertical: "bottom",
                horizontal: "left"
              }}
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
        </main>
      </div>
    );
}
