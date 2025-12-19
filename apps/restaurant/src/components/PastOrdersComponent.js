import React, {useEffect, useState}from 'react';
// import {Form, Image, InputGroup} from 'react-bootstrap';
import OrdersTable from './OrdersTableComponent';
import DataService from '../services/data-service';
import CurrencySymbol from './CurrencySymbolComponent';
import Cookies from 'universal-cookie';
import LoadingOverlay from 'react-loading-overlay';
import { Button} from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';
import TextField from '@material-ui/core/TextField';
// import TablePagination from '@material-ui/core/TablePagination';
import Select from '@material-ui/core/Select';
import InputLabel from '@material-ui/core/InputLabel';
import GetAppIcon from '@material-ui/icons/GetApp';
import IconButton from '@material-ui/core/IconButton';
import KeyboardArrowRightIcon from '@material-ui/icons/KeyboardArrowRight';
import KeyboardArrowLeftIcon from '@material-ui/icons/KeyboardArrowLeft';

import {
  JsonToCsv,
  useJsonToCsv
} from 'react-json-csv';

const useStyles = makeStyles((theme) => ({
  container: {
    display: 'flex',
    flexWrap: 'wrap',
  },
  textField: {
    marginLeft: theme.spacing(1),
    marginRight: theme.spacing(1),
    width: 200,
  },
}));
const cookies = new Cookies();

export default function PastOrders(props){
  const classes = useStyles();
    var restaurant = props.restaurant;
    var [loading, setLoading] = useState(false);
    var [Orders, setOrders] = useState([]);
    const { saveAsCsv } = useJsonToCsv();

    const [page, setPage] = React.useState(0);
    const [rowsPerPage, setRowsPerPage] = React.useState(10);
   

   async function updateFetch(e){
     e.preventDefault();

     var formEl = document.forms.filterform;
     var formData = new FormData(formEl);
 
    // console.log(filter, new Date(filter.start))
      try{
        var filter = {start:(new Date(formData.get('start_date'))).toISOString(), end:(new Date(formData.get('end_date'))).toISOString()};
        setLoading(true);
        var OrdersReqFiltered  = await DataService.fetchOpenOrders({restaurant_id:restaurant._id, open:false, filter:filter, page:page, perpage:rowsPerPage}).then((orders, err)=>{
          console.log(err, orders);
          if(orders.data.success)
          setOrders(orders.data.orders);
          setLoading(false);
      });
      }catch(e){
        
      }
    }

    const downloadOrdersCsv = () =>{
      setLoading(true);
      const filename = restaurant.rname + ' Orders Export',
      fields = {
        "index" : "No.",
        "_id": "Order ID (system)",
        "createdAt": "Created",
        "updatedAt" : "Last Updated",
        "status" : "Status",
        "user_email":"Customer Email",
        "tablenum":"Type / Table No.",
        "itemCount":"Total Items",
        "cartTotal" : "Order Price",
        "promo":"Promo",
        "discountpercent":"Discount",
        "tip":"Tip",
        "totalCost" : "Total Price",
        "currency" : "Currency",
        "pmethod":"Payment Method",
        "notes":"notes",
        "paymentInfo":"Payment ID",
        "menu_id":"Menu ID",
      },
      style = {
        padding: "5px"
      };
      // Create data from orders 
      var data = [];
      Orders.map((order, idx) =>{
        data.push(new Object({
          index : idx + 1,
          _id:order._id,
          createdAt:order.createdAt,
          updatedAt:order.updatedAt,
          status:order.status,
          user_email:order.user_email,
          cartTotal:order.cartTotal,
          paymentInfo:order.paymentInfo,
          menu_id:order.menu_id,
          tablenum : order.tablenum,
          cartTotal:order.cart.cartTotal,
          itemCount:order.cart.itemCount,
          notes:order.cart.notes,
          tip:order.cart.tip,
          totalCost:order.cart.totalCost,
          promo:order.cart.promo,
          currency:order.cart.currency,
          discountpercent:order.cart.discountpercent,
          pmethod:order.cart.pmethod,
        }));
      });
      
      saveAsCsv({ data, fields, filename });
      setLoading(false);
    }

    const handleChangePage = (action) => {
      if(page >= 0 && (page-1 !== -1 || action)){
        setPage(action ? page + 1: page - 1);
        try{
          setLoading(true);
          setTimeout(async ()=>{
            await DataService.fetchOpenOrders({restaurant_id:restaurant._id, open:false, page:action ? page + 1: page - 1, perpage:rowsPerPage}).then((orders, err)=>{
              console.log(err, orders);
              setOrders(orders.data.orders);
              setLoading(false);
          });
          }, 0);
         
        }catch(e){
          
        }
      }
    };
  
    const handleChangeRowsPerPage = (event) => {
      var new_rows_val = parseInt(event.target.value, 10);
      setRowsPerPage(new_rows_val);
      setPage(0);
      try{
        setLoading(true);
        setTimeout(async ()=>{
          await DataService.fetchOpenOrders({restaurant_id:restaurant._id, open:false, page:0, perpage:new_rows_val}).then((orders, err)=>{
            console.log(err, orders);
            setOrders(orders.data.orders);
            setLoading(false);
        });
        }, 0);
       
      }catch(e){
      }

    };

    useEffect(()=>{
    setTimeout(async ()=>{
        // fetch orders.

        try{
          setLoading(true);
          var OrdersReq  = await DataService.fetchOpenOrders({restaurant_id:restaurant._id, open:false, page:page, perpage:rowsPerPage}).then((orders, err)=>{
            // console.log(err, orders);
            setOrders(orders.data.orders);
            setLoading(false);
        });
        }catch(e){
          
        }
      
        
      }, 0);
    
    }, []);

    function handleSubmit(event){
        event.preventDefault();        

            // console.log((event));

    }

    function renderTotalSales(){
        var totalSales = 0;
      if(Orders.length >0){
        Orders.map((order)=>{
            totalSales += order.cart.totalCost;
        })
      }
      return (<span><CurrencySymbol/> {totalSales.toFixed(2)}</span>); 
    }


return(<React.Fragment>
   <LoadingOverlay
        active={loading}
        spinner
        text='Loading...'
        >
    <div className="container d-flex">
      <div className=" my-auto">
     
      <div className="register-form col-12 m-1 align-items-center">
      <br/>
      <h5><b>Past Orders</b></h5>
      <OrdersTable id="13"  orders={Orders} renderdishesfunc={props.rdf} btnfunction={props.openmodal} open={false} updateorderstat={()=>{console.log('print receipt')}}/>
     </div>
  
     <div className="register-form col-12 m-1 align-items-center">
     <IconButton onClick={()=>{downloadOrdersCsv()}}>
        <GetAppIcon/>        </IconButton>
     &nbsp;
     <Select
          native
          value={rowsPerPage}
          onChange={handleChangeRowsPerPage}
          inputProps={{
            name: 'rows',
            id:'per-page-orders'
          }}
        >
          <option aria-label="All" value={0}>All</option>
          <option value={10}>10</option>
          <option value={20}>20</option>
          <option value={30}>30</option>
          <option value={100}>100</option>
        </Select> 
        <IconButton size="small" onClick={()=>handleChangePage(false)}>
     <KeyboardArrowLeftIcon/>
        </IconButton> 
          &nbsp;<b>{page+1}</b>&nbsp;
        <IconButton size="small" onClick={()=>handleChangePage(true)}>
        <KeyboardArrowRightIcon/>
        </IconButton>
        
{/*         
<JsonToCsv
  data={data}
  filename={filename}
  fields={fields}
  style={style}
  text={}
  
/> */}
        <br/>
      <br/>
      <h5><b>Sales : {renderTotalSales()}</b></h5>
      <h6>No. of Orders : {Orders.length}</h6>      
      {/* <br/> */}
       
     

     </div>

     <div className="register-form col-12 m-1 align-items-center">
     <h5><b>Date Range</b></h5>
     <form id="filterform" onSubmit={updateFetch} className={classes.container} noValidate>
      <TextField
        id="datetime-from"
        label="Start"
        type="datetime-local"
        name="start_date"
        className={classes.textField}
        InputLabelProps={{
          shrink: true,
        }}
      />
    
      <TextField
        id="datetime-to"
        label="End"
        type="datetime-local"
        className={classes.textField}
        name="end_date"
        InputLabelProps={{
          shrink: true,
        }}
      /><br/>
      <Button variant="contained" color="primary" type="submit">Fetch</Button>
    </form>
      
      <br/>
     </div>


     </div>
     </div>
     </LoadingOverlay>
  </React.Fragment>);
}