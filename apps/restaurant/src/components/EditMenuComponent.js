// Fetch from data service order open, false
import React, {useEffect, useState}from 'react';
import CurrencySymbol from './CurrencySymbolComponent';
import { makeStyles,  useTheme } from '@material-ui/core/styles';
import Table from '@material-ui/core/Table';
import TableBody from '@material-ui/core/TableBody';
import TableCell from '@material-ui/core/TableCell';
import TableContainer from '@material-ui/core/TableContainer';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';
import Paper from '@material-ui/core/Paper';
import Button from '@material-ui/core/Button';
// import Popover from '@material-ui/core/Popover';
// import {Modal} from 'react-rainbow-components';
import { useDispatch, useSelector } from "react-redux";
import Cookies from 'universal-cookie';
import dataService from '../services/data-service';
import {Form, Alert, ListGroup, InputGroup,Card, ListGroupItem} from 'react-bootstrap';
import ButtonGroup from '@material-ui/core/ButtonGroup';
// import InputLabel from '@material-ui/core/InputLabel';
// import FormHelperText from '@material-ui/core/FormHelperText';
// import TextField from '@material-ui/core/TextField';
// import Radio from '@material-ui/core/Radio';
// import RadioGroup from '@material-ui/core/RadioGroup';
// import FormGroup from '@material-ui/core/FormGroup';
// import FormControlLabel from '@material-ui/core/FormControlLabel';
// import FormLabel from '@material-ui/core/FormLabel';
// import FormControl from '@material-ui/core/FormControl';
// import Select from '@material-ui/core/Select';
import Grid from '@material-ui/core/Grid';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from "@material-ui/icons/Close";
// import DeleteIcon from '@material-ui/icons/Delete';
import ExpandLessIcon from '@material-ui/icons/ExpandLess';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
// import MenuItem from '@material-ui/core/MenuItem';
// import Chip from '@material-ui/core/Chip';
// import Input from '@material-ui/core/Input';
import Snackbar from "@material-ui/core/Snackbar";
// toggle
import ModifyModal from './shared/ModifyModal';
// import Switch from '@material-ui/core/Switch';
import MenuImporter from './shared/MenuImporter';

const cookies = new Cookies();
const Actions  = require('../redux/actions/index');

const useStyles = makeStyles({
  table: {
    },
    right:{
        float:'right'
    },
    formControl: {
      minWidth: 120,
    },
    chips: {
      display: 'flex',
      flexWrap: 'wrap',
    },
    chip: {
      margin: 2,
    },
  popover: {
    pointerEvents: 'none',
  },
  paper: {
    padding: '10px',
    width:'40vw',
    overflow:'auto'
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
    maxHeight: '500px',
    overflow: 'auto',
  },
});

function format_name_uscore(name){
  return name.split('_')[0];
}
const swapArrayLocs = (arr, index1, index2) => {
  [arr[index1], arr[index2]] = [arr[index2], arr[index1]]
}

export default function EditMenu(props) {
  const classes = useStyles();

  var orders  = props.orders
  const [openSnackbar, setOpenSnackbar] = React.useState({
    isOpen: false,
    msg: "Welcome!"
  });
  // console.log(searchQuery)
  // console.log(props.id, props.open, props.orders, );
  const [state, setState] = useState(true) ;
  const [menus, setMenus] = useState([]);
  const [showDishInfo, setShowDishInfo] = useState(false);
  var [modalOpen, setModalOpen] = useState({isOpen:false, info:{}});
  var restaurant = cookies.get('gastro');
  var dispatch = useDispatch();
  // var [selected_menu_id, setSelectedMenuId] = useState("");
  // const [update_menu_name, setUpdateMenuName] = useState("");
  var [selected_menu_id, setSelectedMenuId] = useState(useSelector(state => state.menu._id));
  const [update_menu_name, setUpdateMenuName] = useState(useSelector(state => state.menu.name));

  var [menu, setMenu] = useState(useSelector(state => state.menu));
//   var [menu, setMenu] = useState(false);

  
  var [modText, setModText] = useState("");
 
  useEffect(()=>{
      // Fetch menus
    setTimeout(async ()=>{
        var fetched_menus = await dataService.getMenus({restaurant_id:restaurant._id});
        if(fetched_menus){
            setMenus(fetched_menus.data.menus);
        }
        
      }, 0);

      }, []);
    

      const handleSnackbarClose = () => {
        setOpenSnackbar({ isOpen: false, msg: "" });
        return;
      };

    function handleSave(current_menu=false){
        // Fetch Current Menu
    
        if(current_menu){
            try{
                console.log(selected_menu_id);
                menus.map((a_menu)=>{
                    
                    if(a_menu._id === selected_menu_id){
                        console.log(a_menu);
                        menu = a_menu;
                        setMenu(a_menu);
                        dispatch(Actions.setMenu(a_menu));
                        setUpdateMenuName(a_menu.name);
                    }
                });
                console.log(menu);
        }catch(e){}
            return;
        }
        // save current menu 
    }

    const swapArrayLocs = (arr, index1, index2) => {
      // console.log(arr, index1, index2);
      if(index2 !== -1 && index2 !== arr.length){
        [arr[index1], arr[index2]] = [arr[index2], arr[index1]];
        dispatch(Actions.setMenu(menu));
        setModalOpen({isOpen:false})
      }
    }

    function handleUpdateMenu(){
        try{
          console.log(menu, selected_menu_id);
          if(menu && selected_menu_id){
            dataService.updateMenu({menu_id:selected_menu_id, menu:menu}).then((resp, err)=>{
              if(!err){
                  if(resp.data.success){    
                      console.log(resp.data.success);
                      setOpenSnackbar({isOpen:true, msg:"Menu Updated Online!"});
                      // this.setState({alert:{show:true, variant:"success", msg:`Menu : ${this.update_menu_name} Updated!`}});

                  }else{
                      // this.setState({alert:{show:true, variant:"warning", msg:`Menu : ${this.update_menu_name} Not Updated!`}});
                  }
              }else{
                  // this.setState({alert:{show:true, variant:"danger", msg:"Some Error Occured!, Please Try Again Later."}});
              }
          });
          }else{
            setOpenSnackbar({isOpen:true, msg:"No Menu Selected"});
          }
            
        }catch(e){
            console.log(e);
            // this.setState({alert:{show:true, variant:"danger", msg:"Some Error Occured!, Please Try Again Later."}});
        }
    }

    function editSelectedMenu(menu_id){
        if(selected_menu_id !== ""){
            menus.map((menu)=>{
                if(menu._id === selected_menu_id){
                    console.log(menu);
                    setMenu(menu);
                    setSelectedMenuId(menu._id);
                    setUpdateMenuName(menu.name);
                }
            });
            setState(true)
            return;
        }else{
            return;
        }
    }

  // UI functions

  function openModal(info){
    setModalOpen({isOpen:true, info:info});
    return;
  }

  function closeModal(){
    setShowDishInfo(false);
    setModText("");
    setModalOpen({isOpen:false, order:null});
  };

  function filterDishes(dishes){
      return dishes;
  }

    function verifyChanges(){

    }
    function SnackbarMessage(msg_obj){

      console.log('snackbar invoked ', msg_obj);
      setOpenSnackbar({isOpen:msg_obj.isOpen, msg:msg_obj.msg});
    }

    function renderModal(){
      if(modalOpen.info.type){
        return(<ModifyModal menu={menu} modalOpen={modalOpen} closeModal={closeModal} snackbar={SnackbarMessage}/>);
      }      
    }


      function renderCategories(){
        return(  
                  
                <div className="cat-div">
                    <h5><b>Categories</b></h5><br/>
                    <Grid container spacing={3} >
                        <Grid xs={12} md={5} lg={4} item={true}>
                    <TableContainer className={classes.content} component={Paper}>

              <Table stickyHeader aria-label="simple table4">
              <TableHead>
                  <TableRow>
                  <TableCell align="left"><b>No.</b></TableCell>
                  <TableCell align="left"><b>Category</b></TableCell>
                  <TableCell align="left"><b>Order.</b></TableCell>
                  </TableRow>
                  
                </TableHead>

                <TableBody>

                  { (menu && state) && menu.categories.map((cat, idx)=>{
                      // mods
                    return(
                    <TableRow key={cat} hover={true} >
                        <TableCell onClick={()=>{openModal({data:{cat:cat, idx:idx}, type:'category'})}}  align="left">{idx+1}</TableCell>
                        <TableCell onClick={()=>{openModal({data:{cat:cat, idx:idx}, type:'category'})}} align="left"><b>{cat}</b></TableCell>   
                        <TableCell  align="left">
                            <ButtonGroup
                                  orientation="vertical"
                                  color="primary"
                                  aria-label="vertical contained primary button group"
                                  size="small"
                                >
                                    <Button onClick={()=>{swapArrayLocs(menu.categories, idx, idx-1)}}><ExpandLessIcon size="small"/></Button>
                                    <Button onClick={()=>{swapArrayLocs(menu.categories, idx, idx+1)}}><ExpandMoreIcon size="small"/></Button>
                                </ButtonGroup>
                        </TableCell> 
                    </TableRow>
                    );
                  })}
                    
                </TableBody>
              </Table>
            </TableContainer>
            </Grid> 
            <Grid item={true} xs={1} md={1} lg={1}></Grid>
            <Grid  item={true} xs={12} md={5} lg={4}>
                <TableContainer className={classes.content} component={Paper}>

              <Table stickyHeader aria-label="simple table3">
              <TableHead>
                  <TableRow>
                    <TableCell align="left"><b>No.</b></TableCell>
                    <TableCell align="left"><b>SubCategory</b></TableCell>
                    <TableCell align="left"><b>Order.</b></TableCell>
                  </TableRow>
                  
                </TableHead>

                <TableBody>

                  { menu && menu.subcategories.map((subcat, idx)=>{
                      // mods
                    return(
                    <TableRow  key={subcat} hover={true} >
                        <TableCell onClick={()=>{openModal({data:{subcat:subcat, idx:idx}, type:'subcategory'})}}  align="left">{idx+1}</TableCell>
                        <TableCell onClick={()=>{openModal({data:{subcat:subcat, idx:idx}, type:'subcategory'})}}  align="left"><b>{subcat}</b></TableCell>    
                        <TableCell  align="left">
                            <ButtonGroup
                                  orientation="vertical"
                                  color="primary"
                                  aria-label="vertical contained primary button group"
                                  size="small"
                                >
                                    <Button onClick={()=>{swapArrayLocs(menu.subcategories, idx, idx-1)}}><ExpandLessIcon size="small"/></Button>
                                    <Button onClick={()=>{swapArrayLocs(menu.subcategories, idx, idx+1)}}><ExpandMoreIcon size="small"/></Button>
                                </ButtonGroup>
                        </TableCell>
                    </TableRow>
                    );
                  })}  
                </TableBody>
              </Table>
            </TableContainer>
            </Grid>
            </Grid>
                </div>
   );
 }
  return (
     <div>
        {menu._id &&
        <div>
        <div className="-div">
            {menu && <h5 onClick={()=>{openModal({data:{menu_name:menu.name}, type:'menu_name'})}}><b>Menu Title  : {menu.name}</b></h5>}
            <br/>
        </div>
              {state && renderCategories()}
           <br/>
      
      
       <div className="customisations-div">
            <h5><b>Customisations</b></h5>
            <br/>
            <Grid container spacing={3} >
                <Grid item={true} xs={12} md={5} lg={4}>
            <TableContainer className={classes.content} component={Paper}>
          
              <Table stickyHeader aria-label="simple table4">
              <TableHead>
                  <TableRow>
                    <TableCell align="left"><b>No.</b></TableCell>
                    <TableCell align="left"><b>Customisation</b></TableCell>
                  </TableRow>
                  
                </TableHead>

                <TableBody>

                  { menu.allChoices && menu.allChoices.map((cust, idx)=>{
                      // mods
                    return(
                    <TableRow key={idx} onClick={()=>{openModal({data:{cust:cust, idx:idx}, type:'customisation'})}} hover={true}>
                        <TableCell  align="left">{idx+1}</TableCell>
                        <TableCell  align="left"><b>{cust.title}</b></TableCell>    
                    </TableRow>
                    );

                  })}
                  
                    
                </TableBody>
              </Table>
            </TableContainer>
            </Grid> 
            </Grid>

        </div>

          <br/>
     <div className="dishes-div">

     <h5><b>Dishes</b></h5>

    <TableContainer className={classes.content} component={Paper}>
   
      <Table stickyHeader aria-label="simple table2">
      <TableHead>
          <TableRow>
          <TableCell align="left"><b>No. / ID</b></TableCell>
          <TableCell align="left"><b>Name</b></TableCell>
          <TableCell align="left"><b>Category</b></TableCell>
          <TableCell align="left"><b>Sub Category</b></TableCell>
          <TableCell align="left"><b>Order.</b></TableCell>
          {/* <TableCell align="right"><b>Action</b></TableCell> */}

          </TableRow>
          
        </TableHead>

        <TableBody>

          { menu && filterDishes(menu.dishes).map((dish, idx)=>{
              // mods 
            return(
            <TableRow key={dish.name} hover={true} >
                <TableCell onClick={()=>{openModal({data:{dish:dish, idx:idx}, type:'dish'})}}  align="left">{idx+1} / {dish._id && dish._id.slice(18, 24)}</TableCell>
                <TableCell onClick={()=>{openModal({data:{dish:dish, idx:idx}, type:'dish'})}}  align="left"><b>{dish.name}</b></TableCell>
                <TableCell onClick={()=>{openModal({data:{dish:dish, idx:idx}, type:'dish'})}}  align="left">{dish.category}</TableCell>
                <TableCell onClick={()=>{openModal({data:{dish:dish, idx:idx}, type:'dish'})}} align="left">{dish.subcategory}</TableCell>
                <TableCell  align="left">
                    <ButtonGroup
                          orientation="vertical"
                          color="primary"
                          aria-label="vertical contained primary button group"
                          size="small"
                        >
                            <Button onClick={()=>{swapArrayLocs(menu.dishes, idx, idx-1)}}><ExpandLessIcon size="small"/></Button>
                            <Button onClick={()=>{swapArrayLocs(menu.dishes, idx, idx+1)}}><ExpandMoreIcon size="small"/></Button>
                         </ButtonGroup>
                </TableCell>
                {/* <TableCell  align="right"><DeleteIcon/></TableCell> */}
            </TableRow>
            );
           })}         
        </TableBody>
      </Table>
    </TableContainer>
    </div>   
        <br/>
      <div className="search-sort">
        
        {/* <input type="radio" name="sort" value="table" onClick={(e)=>{setFilter(true);setSortBy(e.target.value); filterOrders(orders, false, sortBy, false);}}/> Table Num &nbsp; */}
        {/* <input type="radio" name="sort" value="time" onClick={(e)=>{setFilter(true);setSortBy(e.target.value); filterOrders(orders, false, sortBy, false);}} /> Time */}

     </div></div>}

     <div className="update-menu-div">
          <h5><b>Modify Menus</b></h5>
            <div className="col-sm-12 col-lg-4 col-md-6" >
                    <br/> 
                    <b>{update_menu_name}</b> &nbsp; &nbsp; <Button variant="contained" color="secondary" onClick={()=>handleUpdateMenu()}> Update</Button>  &nbsp; 
                        <br/><br/>
                        <Form.Group controlId="exampleForm.ControlSelect1">
                            <InputGroup>
                            <Form.Control onChange={(e)=>{setSelectedMenuId(e.target.value)}} name="active_menu_id" defaultValue={'DEFAULT'} as="select">
                            <option value="DEFAULT" disabled hidden>Choose here</option>
                            {menus.length == 0 && <option value="null" disabled> No Menus </option>}
                            {menus.map((menu)=>{
                                if(restaurant.active_menu_id === menu._id){
                                    return(<option onSelect={(e)=>{console.log(e.target.value)}} key={menu._id} value={menu._id}>{menu.name} (Active Now)</option>);
                                }
                                return (<option key={menu._id} value={menu._id}>{menu.name}</option>);
                            })}
                            </Form.Control>
                            &nbsp;&nbsp;
                            <Button onClick={()=>handleSave(true)} variant="contained" color="primary" > Edit </Button> 
                            </InputGroup>        
                            </Form.Group>
                       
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

     <div className="modal-div">
        {modalOpen.isOpen && renderModal()}
     </div>
    </div>
  );
}