// Fetch from data service order open, false
import React, {useEffect, useState}from 'react';
import CurrencySymbol from './CurrencySymbolComponent';
import { makeStyles } from '@material-ui/core/styles';
import Table from '@material-ui/core/Table';
import TableBody from '@material-ui/core/TableBody';
import TableCell from '@material-ui/core/TableCell';
import TableContainer from '@material-ui/core/TableContainer';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';
import Paper from '@material-ui/core/Paper';
import Button from '@material-ui/core/Button';
import Popover from '@material-ui/core/Popover';

import ToggleButton from '@material-ui/lab/ToggleButton';
import ToggleButtonGroup from '@material-ui/lab/ToggleButtonGroup';
import Select from '@material-ui/core/Select';
import MenuItem from '@material-ui/core/MenuItem';
import TextField from '@material-ui/core/TextField';

import FilterNoneIcon from '@material-ui/icons/FilterNone';
import AccessTimeIcon from '@material-ui/icons/AccessTime';
import FormatListNumberedIcon from '@material-ui/icons/FormatListNumbered';
import NewReleasesIcon from '@material-ui/icons/NewReleases';
import TimelapseIcon from '@material-ui/icons/Timelapse';
import CheckCircleOutlinedIcon from '@material-ui/icons/CheckCircleOutlined';
import FormControl from '@material-ui/core/FormControl';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import Switch from '@material-ui/core/Switch';

const ENV = require('../services/env-vars');

const useStyles = makeStyles({
  table: {
    minWidth: 650,
  },
  popover: {
    pointerEvents: 'none',
  },
  paper: {
    padding: '10px',
    width:'40vw',
    overflow:'auto'
  },
  delivery:{
    color:'#eb4034',
    backgroundColor: '#ff9b74',
    '&&:hover': {
      backgroundColor: '#b9f6ca',
    }
  },
  received:{
    color:'#eb4034',
    backgroundColor: "#00e676",
    '&&:hover': {
      backgroundColor: '#b9f6ca',
    }
  },
  preparing:{
    color:'#eb4034',
    backgroundColor: "#ffe082",
    '&&:hover': {
      backgroundColor: '#ffffb3',
    }
  },
  served:{
    color:'#eb4034',
    backgroundColor: "#cfd8dc",
    '&&:hover': {
      backgroundColor: '#ffffff',
    }
  },
  content: {
    flexGrow: 1,
    height: '500px',
    overflow: 'auto',
  },
});

function timeSince(date) {

  var seconds = Math.floor((new Date() - date) / 1000);
  var interval = seconds / 31536000;

  if (interval > 1) {
    return Math.floor(interval) + "y ago";
  }
  interval = seconds / 2592000;
  if (interval > 1) {
    return Math.floor(interval) + "mon ago";
  }
  interval = seconds / 86400;
  if (interval > 1) {
    return Math.floor(interval) + "d ago";
  }
  interval = seconds / 3600;
  if (interval > 1) {
    return Math.floor(interval) + "h ago";
  }
  interval = seconds / 60;
  if (interval > 1) {
    return Math.floor(interval) + "m ago";
  }
  return Math.floor(seconds) + "s ago";
}

export default function OrdersTable(props) {
  const classes = useStyles();
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [orderIndex, setOrderIndex] = React.useState(1);
  const [sortBy, setSortBy] = React.useState('time');
  const [statusOrder, setStatusOrder] = React.useState('All');
  const [searchQuery, setSearchQuery] = React.useState(false);
  // const [ordersTable, setOrdersTable] = React.useState(orders = props.orders.slice());
  const [filter, setFilter] = React.useState(false);
  const [toggle1, setToggle1]= React.useState(true);
  
  
  // Dishes / Items display function
  function format_name_uscore(name){
    return name.split('_')[0];
  }

  const txt_options = (options, flag=true)=>{
    // var strarr = []
    // var str = "";
    // console.log(options);
   
      if(options.length === 0 && flag){
        return ""
      }
      var option_value_count = 0;
      var opt_seperator = ",";
    return(
      <>
          {options.map((opt)=>{
              if(opt.values.length >0){
                // str = str + '<b>'+format_name_uscore(opt.title)+ " </b>: " ; 
                option_value_count = opt.values.length;
                return(
                  <span key={opt._id}>
                  <b>{format_name_uscore(opt.title)}&nbsp;</b><br/> 
                    {opt.values.map((val, idx)=>{
                      if(option_value_count === idx + 1){
                        opt_seperator = "";
                      }else{
                        opt_seperator = ",";
                      }
                      return (<span key={val._id}>{val.value}{opt_seperator}&nbsp;</span>);
                    })}<br/>
                  </span>)
              }
              })}
  
      </>
  
    );
  }
  
  const handlePopoverOpen = (event, index) => {
    setOrderIndex(index);
    setAnchorEl(event.currentTarget);
    
  };
  const handlePopoverClose = () => {
    setAnchorEl(null);
  };
  const open = Boolean(anchorEl);
  var orders  = props.orders
  // console.log(searchQuery)
  // console.log(props.id, props.open, props.orders, );
  const [state, setState] = useState(true) ;

  var rows =[];
  useEffect(()=>{
    setState(true);

  },[]);

  const handleChangeSortBy = (event, newSortBY) => {
    
    if(newSortBY){
      // console.log(newSortBY);
      setSortBy(newSortBY);
      filterOrders(orders, false, sortBy, false);
      setFilter(true);
    }
    
  };

  const handleChangeOrderStatus = (event) => {
    var newStatus = event.target.value;
    if(newStatus || newStatus === false){
      // console.log(newStatus);
      setStatusOrder(newStatus);
      filterOrders(orders, false, false, statusOrder);
      setFilter(true);
    }
    
  };

  function filterOrders(orders, search=false, sortby=false, status=false){
    // console.log(search, sortby, status, filter);
    if(filter){
      orders = props.orders.slice();
        if(search){
          orders = orders.filter(function (o){
            return (new RegExp(`${search.toUpperCase()}`)).test(o._id.slice(18, 24).toUpperCase())
          });
          // console.log(orders);
        }

        if(status){
          // Order Status
          if(status !== 'All'){
            orders = orders.filter(function (o){
              return (new RegExp(`${status}`)).test(o.status)
            });
          }
          
        }

        // sort by time or table
          if(sortby){
            // ascending
            switch(sortby){
              case 'time':
                orders.sort(function(a, b) {
                  var keyA = new Date(a.createdAt),
                    keyB = new Date(b.createdAt);
                  // Compare the 2 dates
                  if (keyA > keyB) return -1;
                  if (keyA < keyB) return 1;
                  return 0;
                });
                break;
              case 'table':
                orders.sort(function(a, b) {

                  var keyA = parseInt(a.tablenum),
                  keyB = parseInt(b.tablenum);
                  // nan for pickup table num
                  if(isNaN(keyA)) keyA = -2;
                  if(isNaN(keyB)) keyB = -1;

                  // console.log(keyA, keyB);
                  if (keyA > keyB) return 1;
                  if (keyA < keyB) return -1;
                  return 0;
                });
                break;
            }
          }
  }
  
    // Implement Algo Logic Here.

    return orders
  }

  var count = 0;
  if(props.orders.length === 0)
  {
    if(props.open)
    return(<center><h5>No Active Orders Yet.</h5></center>);
  else
    return(<center><h5>No Orders Yet.</h5></center>);

  } 

  return (
     <>
    <TableContainer className={classes.content} component={Paper}>
   
      <Table stickyHeader className={classes.table} aria-label="simple table">
      <TableHead>
          <TableRow>
          <TableCell align="center"><b>Received</b></TableCell>
            <TableCell align="center"><b>Table No.</b></TableCell>
            <TableCell align="center"><b>Order ID</b></TableCell>
            <TableCell align="left"><b>Items</b></TableCell>
            <TableCell align="center"><b>Total</b></TableCell>
            <TableCell align="right"><b>Status</b></TableCell>
            <TableCell align="right"><b>Action</b></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {filterOrders(orders, searchQuery, sortBy, statusOrder).map((order) => {
              var time_date = new Date(order.createdAt);
              var time = ('0'+time_date.getHours()).slice(-2) + " : " + ('0'+time_date.getMinutes()).slice(-2);
              count +=1;
              var updateParams = {
                order_id:order._id,
                open:true,
                isComplete:false,
                status:'None'
              }
              var btnText = {text:"", color:"primary", ended:false};
              var row_class;
              // June 2023 update, jump from received to served and show close order.
              switch(order.status){
                case 'Received':
                  btnText.text = "Accept Order";
                  btnText.color = "secondary";
                  updateParams.status = "Served";
                  // console.log(order.tablenum);
                  switch(order.tablenum){
                    case 'Delivery':
                    // Delivery Orange Color
                    btnText.color = "primary";
                    row_class = classes.delivery;
                    break;
                    default:
                    row_class = classes.received;                    
                  }
                  break;
                case 'Preparing':
                  btnText.text = "Serve Order";
                  btnText.color = "primary";
                  updateParams.status = "Served";
                  row_class = classes.preparing;
                  break;
                case 'Served':
                  btnText.text = "Close Order";
                  btnText.color = "default";
                  updateParams.status = 'Completed';
                  row_class = classes.served;
                  updateParams.isComplete = true;
                  updateParams.open = false;
                  break;
                default:
                  updateParams.status = order.status;
                  updateParams.open = order.open;
                  btnText.text = "Get Receipt";
                  btnText.color = "default";
                  btnText.ended = true;

              }
              var order_index = count -1;  
           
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
            return(

          <TableRow className={row_class} hover={true} key={order._id} >
           <TableCell onClick={()=>{props.btnfunction(order)}}  align="center">{time} <br/><small style={{color:order.tablenum === 'Delivery' ?  '#3f51b5': order.tablenum === 'Pickup' ? '#fc6b51' : 'gray' }}><b>({timeSince(time_date)})</b></small>

           </TableCell>
           <TableCell onClick={()=>{props.btnfunction(order)}} onMouseEnter={(e)=>{handlePopoverOpen(e, order_index)}}
              onMouseLeave={handlePopoverClose} align="center" component="th">
               <b>
               {typeof order.tablenum === 'number' && order.tablenum} {typeof order.tablenum !== 'number' && <><small><b>{order.tablenum}</b></small>  {String(parseInt(order._id.slice(18, 24), 16)).slice(5,8)}</>}
              </b>
          </TableCell>
              <TableCell onClick={()=>{props.btnfunction(order)}} align="center">{order._id.slice(18, 24).toUpperCase()}</TableCell>
              
              <TableCell onClick={()=>{props.btnfunction(order)}} onMouseEnter={(e)=>{handlePopoverOpen(e, order_index)}}
                  onMouseLeave={handlePopoverClose}  align="left">

                  {!toggle1 && <span>{order.cart.itemCount}</span>}
                  {toggle1 && <div style={{width:'150px'}}>
                    
                    {order.cart.dishes.map((item)=>{
                      return <div> 
                            <b>{item.dishCount}x {item.name}</b><br/>
                            {item.optionSets.map(optn=>{                              
                              return  <span><small>{optn.optionset.length >=2 && <span>{optn.option_dish_count}x</span>} {txt_options(optn.optionset)}</small></span>
                            })}
                            
                          </div>;
                    })}

                  </div>}
                  
                  
                  </TableCell>

              <TableCell onClick={()=>{props.btnfunction(order)}}  align="center"><CurrencySymbol currency={order.cart.currency}/> {order.cart.totalCost.toFixed(2)}</TableCell>
              <TableCell align="right">
                {/* June 2023 order status update jump */}
          <b>{order.status === 'Served' ? 'Accepted' : order.status }</b>
        </TableCell>
              <TableCell align="right">
                  {!btnText.ended && <Button size="small" onClick={()=>{props.updateorderstat(updateParams)}}
                      variant="contained" color={btnText.color}>
                      <b>{btnText.text}</b>
                  </Button>}
                  {btnText.ended && <a target="_blank" href={`${ENV.CDN_URL}/user_invoices/${order._id}.pdf`}><Button size="small" onClick={()=>{props.updateorderstat(updateParams)}}
                      variant="contained" color={btnText.color}>
                      <b>{btnText.text}</b>
                  </Button></a>}
               </TableCell>
              
            </TableRow>);
          })}
        </TableBody>
      </Table>
    </TableContainer>
    <Popover
        id="mouse-over-popover"
        className={classes.popover}
        classes={{
          paper: classes.paper,
        }}
        open={open}
        anchorEl={anchorEl}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        onClose={handlePopoverClose}
        disableRestoreFocus
      >
          {props.renderdishesfunc(props.orders[orderIndex])}
        
      </Popover>

        <br/>
      <div className="search-sort">
        
        {/* <input type="radio" name="sort" value="table" onClick={(e)=>{setFilter(true);setSortBy(e.target.value); filterOrders(orders, false, sortBy, false);}}/> Table Num &nbsp; */}
        {/* <input type="radio" name="sort" value="time" onClick={(e)=>{setFilter(true);setSortBy(e.target.value); filterOrders(orders, false, sortBy, false);}} /> Time */}

        <ToggleButtonGroup size="small" value={sortBy} exclusive onChange={handleChangeSortBy}>
          <ToggleButton value="time">
            <AccessTimeIcon/>
          </ToggleButton>
          <ToggleButton value="table">
            <FormatListNumberedIcon/>
          </ToggleButton>
        </ToggleButtonGroup>
      
        {/* <ToggleButtonGroup size="small" value={statusOrder} exclusive onChange={handleChangeOrderStatus}>
        <ToggleButton value={false}>
            <FilterNoneIcon/>
          </ToggleButton>
          
          <ToggleButton value="Received">
            <NewReleasesIcon/>
          </ToggleButton>
          <ToggleButton value="Preparing">
            <TimelapseIcon/>
          </ToggleButton>
          <ToggleButton value="Served">
          <CheckCircleOutlinedIcon/>
          </ToggleButton>
        </ToggleButtonGroup>
        */}
        &nbsp; &nbsp;

        <TextField size="small" id="outlined-basic" label="Search - ID" variant="outlined" onChange={(e)=>{ setFilter(true); setSearchQuery(e.target.value); filterOrders(orders, searchQuery, false, false);}}/>
        &nbsp; &nbsp;
        
        <FormControl size="small">
        <Select
          value={statusOrder}
          onChange={handleChangeOrderStatus}
          variant="outlined"
           >
          <MenuItem value="All">All</MenuItem>
          <MenuItem value="Received">Received</MenuItem>
          <MenuItem value="Preparing">Preparing</MenuItem>
          <MenuItem value="Served">Served</MenuItem>
          <MenuItem value="Cancelled">Cancelled</MenuItem>
          <MenuItem value="Completed">Completed</MenuItem>
          
        </Select>
        </FormControl>
        &nbsp;&nbsp; &nbsp;&nbsp; 
        <FormControlLabel
                value={toggle1}
                control={<Switch name={"toggle_items_view"} checked={toggle1} onChange={(e)=>{setToggle1(!toggle1)}}  color="primary"/>}
                label="Expand Items"
                labelPlacement="end"
          />
     </div>
    </>
  );
}