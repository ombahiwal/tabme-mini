// Fetch from data service order open, false
import React, {useEffect, useState}from 'react';
import CurrencySymbol from '../CurrencySymbolComponent';
import { makeStyles,  useTheme } from '@material-ui/core/styles';
import Table from '@material-ui/core/Table';
import TableBody from '@material-ui/core/TableBody';
import TableCell from '@material-ui/core/TableCell';
import TableContainer from '@material-ui/core/TableContainer';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';
import Paper from '@material-ui/core/Paper';
import Button from '@material-ui/core/Button';
import Popover from '@material-ui/core/Popover';
import {Modal} from 'react-rainbow-components';
import { useDispatch, useSelector } from "react-redux";
import Cookies from 'universal-cookie';
// import dataService from '../services/data-service';
import {Form, Image} from 'react-bootstrap';
import ButtonGroup from '@material-ui/core/ButtonGroup';
import InputLabel from '@material-ui/core/InputLabel';
import FormHelperText from '@material-ui/core/FormHelperText';
import TextField from '@material-ui/core/TextField';
import Radio from '@material-ui/core/Radio';
import RadioGroup from '@material-ui/core/RadioGroup';
import FormGroup from '@material-ui/core/FormGroup';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import FormLabel from '@material-ui/core/FormLabel';
import FormControl from '@material-ui/core/FormControl';
import Select from '@material-ui/core/Select';
import Grid from '@material-ui/core/Grid';
import IconButton from '@material-ui/core/IconButton';
import DeleteIcon from '@material-ui/icons/Delete';
import ExpandLessIcon from '@material-ui/icons/ExpandLess';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
import MenuItem from '@material-ui/core/MenuItem';
import Chip from '@material-ui/core/Chip';
import Input from '@material-ui/core/Input';
import DataService from '../../services/data-service';
import DropZone from './DropZone';
// get form data
import getFormData from 'get-form-data';

// toggle
import Switch from '@material-ui/core/Switch';


const cookies = new Cookies();
const Actions  = require('../../redux/actions/index');

const special_char_format = /[ `!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~]/;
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

  
export default function ModifyModal(props){
    const classes = useStyles();
    const [selectedFile, setSelectedFile] = useState(false);
    // var [modalOpen, setmodalOpen] = useState({isOpen:false, info:{}});
    var restaurant = cookies.get('gastro');
    var dispatch = useDispatch();
    var [selected_menu_id, setSelectedMenuId] = useState(useSelector(state => state.menu._id));
    const [update_menu_name, setUpdateMenuName] = useState(useSelector(state => state.menu.name));
    // const [openSnackbar, setOpenSnackbar] = React.useState({isOpen:false, msg:"Welcome!"});

    var [menu, setMenu] = useState(useSelector(state => state.menu));
    var [action, setAction] = useState(false);
    var [showErrow,setShowError] = useState({show:false, msg:"", pop:false, pop_msg:""});

    const [showDishInfo, setShowDishInfo] = useState(false);
    var [modText, setModText] = useState("");
    var [radio1, setRadio1] = useState(false);
    var [radio2, setRadio2] = useState(true);
    var [radio3, setRadio3] = useState(false);
    const [age, setAge] = React.useState('');
    // const theme = useTheme();
    const [custName, setCustName] = React.useState([]);
    const [allergenName, setAllergenName] = React.useState([]);
    // list of customisations 
    const customisations = props.menu.allChoices;
    const allergens_fixed = ['Soja', 'Milch oder Laktose', 'Ei', 'glutenhaltiges Getreide', 'Sesamsamen', 
                              'alle Arten von Fisch', ' Krebstiere', 'Weichtiere', 'Erdnüsse', 'Schalenfrüchte Se. Sellerie', 'Senf', 
                              'Geschmacksverstärker', ' Phosphat ', 'Konservierungsstoffe', 'Antioxidationsmittel', 'Farbstoff', 'geschwärzt',
                              'Süßungsmittel', 'Weichkase ', 'Säurungsmittel', 'Koffein', 'Phenylanalinquelle', 'Taurin ', 'Sulfite', 
                              'Stabilisatoren', 'geschwefelt ', 'chininhaltig', 'gewachst', 'gentechnisch verändert'];

    const theme = useTheme();
    var ModalStructure = <></>;
    var custs =[];
    var allergens =[];

    function closeModal(){
        setShowDishInfo(false);
        setModText("");
        props.snackbar({isOpen:true, msg:"Modal Closed!"});
        // setmodalOpen({isOpen:false, order:null});
    };
    
    const handleChangeMultiple = (event) => {
      const { options } = event.target;
      const value = [];
      for (let i = 0, l = options.length; i < l; i += 1) {
        if (options[i].selected) {
          value.push(options[i].value);
        }
      }
      setCustName(value);
    };

    const handleChangeMultiple2 = (event) => {
      const { options } = event.target;
      const value = [];
      for (let i = 0, l = options.length; i < l; i += 1) {
        if (options[i].selected) {
          value.push(options[i].value);
        }
      }
      setAllergenName(value);
    };

    const ITEM_HEIGHT = 48;
    const ITEM_PADDING_TOP = 8;
    const MenuProps = {
      PaperProps: {
        style: {
          maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
          width: 250,
          zIndex: 10000
        },
        
      },
    };
  
    function getStyles(name, custName, theme){
      return {
        fontWeight:
          custName.indexOf(name) === -1
            ? theme.typography.fontWeightRegular
            : theme.typography.fontWeightMedium,
      };
    }
    
    const handleUpload = async (event ) => {
      // setOpenSnackbar({isOpen:true, msg:'Logo Upload In Progress...'});
      event.preventDefault();
      console.log(selectedFile);
      let file = selectedFile;
      let data = new FormData();
      data.append('upl_item_image', file);
      data.append('restaurant_id', "This is the restaurant ID");
      
      try{
        var resp = await DataService.uploadFiletoS3Post(data, "item_image", {item_id:dish._id, menu_id:menu._id});
        if(resp.data.success){
            props.snackbar({isOpen:true, msg:'Image Uploaded!, the changes will reflect shortly.'});
        }else{
            props.snackbar({isOpen:true, msg:'Image Upload Failed!'});
        }
      }catch(e){}
     }  

    const handleChange = (event) => {
      setAge(event.target.value);
    };
  
    const [alignment, setAlignment] = React.useState('left');
  
    const handleAlignment = (event, newAlignment) => {
      setAlignment(newAlignment);
    };

    function addCustValue(cust){
                cust.values.push(new Object({addPrice:0, value:""}));
      setAction(Math.floor((Math.random() * 20) + 1));
      // console.log("+", cust.values);
    } 

    function removeCustValue(cust, value){
      if(cust.values.length >1)
        cust.values = cust.values.filter(item => item !== value);
      setAction(Math.floor((Math.random() * 20) + 1));
      // console.log("-", cust.values);
    }

    function verify_changes(data){

      switch(data.type){
        case 'category': 
          // console.log(data,menu);
          if(data.category.length <= 0){
            props.snackbar({isOpen:true, msg:`Error! ${data.type} - title cannot be blank` });
            return false;
          }

          if(menu.categories.includes(data.category)){
            props.snackbar({isOpen:true, msg:`Error! ${data.type} - ${data.category} exists with duplicate name!` });
            return false;
          }
          
          
        break;

        case 'subcategory': 

        if(data.subcategory.length <= 0){
          props.snackbar({isOpen:true, msg:`Error! ${data.type} - title cannot be blank` });
          return false;
        }

        if(menu.subcategories.includes(data.subcategory)){
          props.snackbar({isOpen:true, msg:`Error! ${data.type} - ${data.subcategory} exists with duplicate name!` });
          return false;
        }

        break;

       

        case 'menu_name': 
        if(data.menu_name_changed.length <= 0 || special_char_format.test(data.menu_name_changed) ){
          props.snackbar({isOpen:true, msg:`Error! ${data.type} - ${data.subcategory} is not valid. (No Special Characters Allowed!)` });
          return false;
        }

        break;

        case 'customisation': 
          if(data.cust_name.length <= 0){
            props.snackbar({isOpen:true, msg:`Error! ${data.type} - title cannot be blank` });
            return false;
          }
            // check if name already exits
          if(data.cust_name !== data.cust_title && menu.allChoices.find(ch=>ch.title === data.cust_name)){

              props.snackbar({isOpen:true, msg:`Error! ${data.type} - ${data.cust_name} exists with duplicate name!, use "_" to display choices with same name. eg. - Size, Size_2.` });
              return false;
          }
            // Check Prices in the choice.
          //   console.log(data["cust_values[]"]);
          // if(data["cust_values[]"].map((cust_val, val_idx)=>{
          //     if(!isNaN(parseFloat(cust_val)) ){
          //       return true;
          //     }
          // })){
          //   return false;
          // }


        break;

        case 'dish': 
          // price
          if((parseFloat(data.price) ? parseFloat(data.price) : 0) < 0){
            props.snackbar({isOpen:true, msg:`Error! ${data.type} - Price must be greater than or equal to 0!` });
            return false;
          }
          // name
          if(data.name !== data.dish_id && menu.dishes.find(ch=>ch.name === data.name)){
            props.snackbar({isOpen:true, msg:`Error! ${data.type} - ${data.name} exists with duplicate name! Please use a unique name for each dish.` });
            return false;
          }

        break;
      }
      
      return true;
    }
  


    // Data Capture from Form.


    const handleSubmit = (e) => {
      // Hello
      
      e.preventDefault();
      // console.log('form - submitted');
      let form = document.querySelector('#modifyForm');
      let data = getFormData(form);
      // console.log(data);
      // return
      if(verify_changes(data)){
        var new_menu = menu;
        switch(data.type){
          case 'category': 
               new_menu.categories[data.idx] = data.category;
               Actions.setMenu(new_menu);
              //  console.log(new_menu.categories);
               setMenu(new_menu);

          break;

          case 'subcategory': 
              new_menu.subcategories[data.idx] = data.subcategory;
              Actions.setMenu(new_menu);
              // console.log(new_menu.subcategories);
              setMenu(new_menu);
          break;

          case 'menu_name': 
            new_menu.name = data.menu_name_changed;
              Actions.setMenu(new_menu);
              // console.log(new_menu.name);
              setMenu(new_menu);
          break;

          case 'customisation': 
            var new_cust = new Object(new_menu.allChoices[data.idx]);
              // console.log(new_menu.allChoices[data.idx]);
              // Make Changes
              new_cust.title = data.cust_name;
              new_cust.values = [];
              
              // push values
              if(Array.isArray(data["cust_values[]"])){
                // Multiple values;
                data["cust_values[]"].map((cust_val, val_idx)=>{
                  new_cust.values.push(new Object({
                    // _id: data["cust_value_ids[]"][val_idx],
                    value:cust_val,
                    addPrice:parseFloat(data["cust_addPrice[]"][val_idx]) ? parseFloat(data["cust_addPrice[]"][val_idx]) : 0
                  }));
                });
              }else{
                // Single value
                new_cust.values.push(new Object({
                  // _id: data["cust_value_ids[]"],
                  value:data['cust_values[]'],
                  addPrice:parseFloat(data["cust_addPrice[]"]) ? parseFloat(data["cust_addPrice[]"]) : 0
                }));
              }
              // type
              new_cust.type = data.cust_type;
              
              // requrired
              new_cust.required = data.required !== undefined  ? true : false;

              // replace in allchoices array
               new_menu.allChoices[data.idx] = new_cust;
          
              // Find Dishes with the customisation name or id and replace;

              new_menu.dishes.map((dish, idx)=>{
                // Check values of dishes
                  dish.options.map((opt, idx)=>{
                    if(opt.title === data.cust_title){
                      dish.options[idx] = new_cust;
                    }
                  });
              });

              Actions.setMenu(new_menu);
              // console.log(new_menu.name);
              setMenu(new_menu);


          break;

          case 'dish': 
          console.log(data);
          var new_dish = new_menu.dishes[data.idx];
          new_dish.options = [];

          // Set customisations
          if(data['customisations[]'] && data['customisations[]'].length){  
            data['customisations[]'].map(new_cust =>{
              new_dish.options.push(JSON.parse(new_cust));
            }); 
          }
          // Set Allergens
          if(data['allergenList[]'] && data['allergenList[]'].length){
            data['allergenList[]'].map(new_aller=>{
                new_dish.allergenList.push(new_aller);
            }); 
          }
          // console.log(new_dish.options);
          // Set category 
          new_dish.category = data.category;
          new_dish.subcategory = data.subcategory;
          new_dish.allergen = Boolean(data.allergen);
          new_dish.active = Boolean(data.active);
          new_dish.price = parseFloat(data.price) ? parseFloat(data.price) : 0;
          new_dish.description = data.description;
          new_dish.name = data.name;
          new_dish.veg = data.veg;
          new_dish.itemtype = data.itemtype;

          // Show Image 
          console.log(data);
          new_dish.image = Boolean(data.image);
          console.log(new_dish);
          Actions.setMenu(new_menu);
          setMenu(new_menu);
          // return 
          break;
        }
        props.closeModal();
        props.snackbar({isOpen:true, msg:`Message : ${data.type} Modified!` });
      }else{
        // props.snackbar({isOpen:true, msg:`Couldn't Modify ${data.type}!`});
      }

    };

    const handleFileChange = async (event ) => {
      event.preventDefault();
      setSelectedFile(event.target.files[0]);
     }
     
    
    useEffect(()=>{
      if(props.modalOpen.info.type){
        // console.log(props.modalOpen.info.type);
        switch(props.modalOpen.info.type){
          case 'dish':

            setRadio1(props.modalOpen.info.data.dish.allergen);
            setRadio2(props.modalOpen.info.data.dish.active);
            setRadio3(props.modalOpen.info.data.dish.image ? true : false);
            
            props.modalOpen.info.data.dish.options.map((cust)=>{
              custs.push(JSON.stringify(cust));
            });
            props.modalOpen.info.data.dish.allergenList.map((aller)=>{
              allergens.push(JSON.stringify(aller))
            })
            setCustName(custs);
            setAllergenName(allergens)          
            break;
          }
        }
    }, []);

    if(props.modalOpen.info.type){
      // console.log(props.modalOpen.info.type);
      
        switch(props.modalOpen.info.type){
            case 'dish':
                var dish = props.modalOpen.info.data.dish;
                
                // setRadio1(dish.allergen);
                // setRadio2(dish.active);
                ModalStructure = 
                    <Modal id="modal-2" className="mw-90 w-90 d-flex" isOpen={props.modalOpen.isOpen} onRequestClose={()=>{props.closeModal();}} style={{zIndex:1000}}>
                    <Form id="modifyForm" method="post" onSubmit={handleSubmit}>
                            <h4><b>{dish.name}</b></h4>
                            <span>{dish.category} {">"} {dish.subcategory}</span>
                            <br/>
                            <div className="container">
                              <div className="row"> 
                                <div className="col-sm-4">
                                <br/>
                                <TextField name="price" defaultValue={dish.price} id="outlined-basic5" label="Price" variant="outlined" />                            
                                <br/><br/>
                                <TextField name="itemtype" defaultValue={dish.itemtype} id="outlined-basic5" label="item Type" variant="outlined" />                            
                                <br/><br/>
                                <FormGroup row>
                                  
                                  <FormControlLabel
                                    control={
                                      <Switch
                                        checked={radio1}
                                        onChange={(e)=>{setRadio1(Boolean(e.target.checked))}}
                                        name="allergen"
                                        value={radio1}
                                        color="primary"
                                      />
                                    }
                                    label="Allergen?"
                                  />
                                  <FormControlLabel
                                    control={
                                      <Switch
                                        checked={radio2}
                                        value={radio2}
                                        defaultValue={dish.active}
                                        onChange={(e)=>setRadio2(Boolean(e.target.checked))}
                                        name="active" 
                                      />
                                    } label="Active?" />

                                <br/><br/>
                                  <FormControl className={classes.formControl}>
                                      <InputLabel htmlFor="age-native-simple">Veg</InputLabel>
                                        <Select
                                        name="veg"
                                          native
                                          defaultValue = {dish.veg}
                                          // value={age}
                                          // onChange={handleChange}
                                        >
                                        <option value="none">-none-</option>
                                        <option value="Veg">Veg</option>
                                        <option value="Vegan">Vegan</option>
                                        <option value="Egg">Egg (ovo)</option>
                                        <option value="Meat">Meat (non-veg)</option>
                                        </Select>
                                  </FormControl>
                                          <br/><br/>
                                    <FormControlLabel
                                    control={
                                      <Switch
                                        checked={radio3}
                                        onChange={(e)=>{setRadio3(Boolean(e.target.checked))}}
                                        name="image"
                                        value={radio3}
                                        color="primary"
                                      />
                                    }
                                    label="Image"
                                  />
                                </FormGroup>
                                <div className="upload_image_item">

                                    <Image style={{width:'60px'}} src={`https://cdn.tabme.io/user_public_assets/menus/${menu._id}/items/${dish._id}.png`}/>
                                    <Form method="POST" onSubmit = {handleUpload} encType="multipart/form-data">
                                      <div className="field">
                                              <Input type="file" onChange={handleFileChange} name="upl_item_image" id="upl_item_image"/>
                                          </div>
                                          <br/>
                                          <Button variant="contained" color="primary" type="submit"> Upload </Button>
                                    </Form>
                                </div>

                                </div>
                                <div className="col-sm-8">
                                
                                <TextField  name="name" defaultValue={dish.name} label="rename" />                            
                                <br/><br/>
                                <TextField
                                  // id="standard-multiline-flexible1"
                                  label="Description"
                                  name="description"
                                  defaultValue = {dish.description}
                                  multiline
                                  rowsMax={4}
                                  rows={3}
                                  // value={modText}
                                  // onChange={(e)=>{setModText(e.target.value)}}
                                />
                                <br/><br/>
                                <FormControl className={classes.formControl}>
                                      <InputLabel htmlFor="age-native-simple">Category</InputLabel>
                                        <Select
                                          name="category"
                                          native
                                          defaultValue = {dish.category}
                                          // value={age}
                                          // onChange={handleChange}
                                        >
                                        {menu.categories.map((cat, idx)=>{
                                              return (<option key={`${cat}-${idx}-optn`} value={cat}>{cat}</option>);
                                        })}                                                 
                                        </Select>
                                  </FormControl>
                                  <br/><br/>
                                  <FormControl className={classes.formControl}>
                                      <InputLabel htmlFor="age-native-simple">SubCategory</InputLabel>
                                        <Select
                                        name="subcategory"
                                          native
                                          defaultValue = {dish.subcategory}
                                          // value={age}
                                          // onChange={handleChange}
                                        >
                                        <option value="none">-none-</option>
                                        {menu.subcategories.map((subcat, idx)=>{
                                              return (<option key={`${subcat}-${idx}-optn`} value={subcat}>{subcat}</option>)
                                        })}
                                        </Select>
                                  </FormControl>
                                          <br/><br/>
                                  
                                 
                                  <FormControl className={classes.formControl}>
                                      <InputLabel shrink htmlFor="select-multiple-native">
                                        Customisations
                                      </InputLabel>
                                      <Select
                                        multiple
                                        native
                                        name="customisations[]"
                                        value={custName}
                                        onChange={handleChangeMultiple}
                                        inputProps={{
                                          id: 'select-multiple-native',
                                        }}
                                      >
                                        {customisations && customisations.map((cust) => (
                                          <option key={cust.title} value={JSON.stringify(cust)}>
                                            {cust.title}
                                          </option>
                                        ))}
                                      </Select>
                                    </FormControl>
                                    <br/><br/>

                                    <FormControl className={classes.formControl}>
                                        <InputLabel id="demo-mutiple-chip-label">Applied</InputLabel>
                                        <Select
                                          labelId="demo-mutiple-chip-label"
                                          id="demo-mutiple-chip"
                                          multiple
                                          value={custName}
                                          onChange={handleChange}
                                          onChange={handleChangeMultiple}
                                          input={<Input name="categorieslist" />}
                                          renderValue={(selected) => (
                                            <div className={classes.chips}>
                                              {selected.map((value) => {
                                                value = JSON.parse(value)
                                                return(
                                                <Chip key={value.title} label={value.title} className={classes.chip} />);
                                              })}
                                            </div>
                                          )}
                                          MenuProps={MenuProps}
                                        > 
                                        </Select>
                                  </FormControl>
                                  <br/><br/>
                                  <FormControl className={classes.formControl}>
                                      <InputLabel shrink htmlFor="select-multiple-native">
                                        Allergen List
                                      </InputLabel>
                                      <Select
                                          multiple
                                          native
                                          name="allergenList[]"
                                          value={allergenName}
                                          onChange={handleChangeMultiple2}
                                          inputProps={{
                                            id: 'select-multiple-native-2',
                                          }}
                                      >
                                        {allergens_fixed && allergens_fixed.map((aller) => (
                                          <option key={aller} value={aller}>
                                            {aller}
                                          </option>
                                        ))}
                                      </Select>
                                    </FormControl>

                                    <br/><br/>

                                    <FormControl className={classes.formControl}>
                                        <InputLabel id="demo-mutiple-chip-label-2">Applied</InputLabel>
                                        <Select
                                            labelId="demo-mutiple-chip-label-2"
                                            id="demo-mutiple-chip-2"
                                            multiple
                                            value={allergenName}
                                            onChange={handleChangeMultiple2}
                                            input={<Input name="categorieslist" />}
                                            renderValue={(selected) => (
                                              <div className={classes.chips}>
                                                  {selected.map((value) => {
                                                    return(
                                                    <Chip key={value} label={value} className={classes.chip} />);
                                                  })}
                                              </div>
                                            )}
                                            MenuProps={MenuProps}
                                        > 
                                        </Select>
                                  </FormControl>
                                  
                                </div>

                            </div>
                            </div>
                            
                            <Button type="submit" variant="contained" color="secondary">Modify</Button>
                            <input type="hidden" value={props.modalOpen.info.data.idx} name="idx"/> 
                            <input type="hidden" value="dish" name="type"/>
                                  <input type="hidden" name="dish_id" value={dish.name}/>
                            </Form>
                    </Modal>;
                    break;


            case 'category':
                ModalStructure = 
                    <Modal id="modal-2" className="mw-90 w-90 d-flex" isOpen={props.modalOpen.isOpen} onRequestClose={()=>{props.closeModal();}}>
                    <Form id="modifyForm" method="post" onSubmit={handleSubmit}>
                            <h5><b>{props.modalOpen.info.data.cat} {modText.length > 0 && <>{` > ${modText}`}</>}</b></h5>
                              Category<br/><br/> 
                            <div className="container">
                            <div className="row"> 
                                <div className="col-12">
                                  <TextField name="category" id="cat-mod" onChange={(e)=>{setModText(e.target.value)}} label="rename" variant="outlined" />
                                </div>
                                <div className="col-12" >
                                  <br/>

                                  <Button type="submit" variant="contained" color="secondary">Modify</Button>
                                  <input type="hidden" value={props.modalOpen.info.data.idx} name="idx"/>                                  
                                  <input type="hidden" value="category" name="type"/>
                                  <input type="hidden" name="category_id" value={props.modalOpen.info.data.cat}/>
                                </div>
                                </div>
                            </div>
                          </Form>
                    </Modal>
                    break;

            case 'subcategory':
                ModalStructure = 
                    <Modal id="modal-2" className="mw-90 w-90 d-flex" isOpen={props.modalOpen.isOpen} onRequestClose={()=>{props.closeModal();}}>
                    <Form id="modifyForm" method="post" onSubmit={handleSubmit}>
                            <h5><b>{props.modalOpen.info.data.subcat} {modText.length > 0 && <>{` > ${modText}`}</>}</b></h5>
                            SubCategory<br/><br/>
                            <div className="container">
                            <div className="row"> 
                                <div className="col-12">
                                <TextField  name="subcategory" onChange={(e)=>{setModText(e.target.value)}} label="rename" variant="outlined" />                            
                                </div>
                                <div className="col-12">
                                  <br/>
                                  <Button type="submit" variant="contained" color="secondary">Modify</Button>
                                  <input type="hidden" value={props.modalOpen.info.data.idx} name="idx"/> 
                                  <input type="hidden" value="subcategory" name="type"/>
                                  <input type="hidden" value={props.modalOpen.info.data.subcat} name="subcategory_id"/>
                                </div>
                                </div>
                            </div>
                            </Form>
                    </Modal>
                    break;

            case 'menu_name':
            ModalStructure = 
                <Modal id="modal-2" className="mw-90 w-90 d-flex" isOpen={props.modalOpen.isOpen} onRequestClose={()=>{props.closeModal();}}>
                <Form id="modifyForm" method="post" onSubmit={handleSubmit}>
                        <h5><b>{props.modalOpen.info.data.menu_name} {modText.length > 0 && <>{` > ${modText}`}</>}</b></h5>
                        Menu Title<br/><br/>
                        <div className="container">
                        <div className="row"> 
                            <div className="col-12">
                            <TextField defaultValue={menu.name} name="menu_name_changed" onChange={(e)=>{setModText(e.target.value)}} id="outlined-basic" label="rename" variant="outlined" />                            
                            </div>
                            <div className="col-12">
                            <br/>
                            <Button type="submit" variant="contained" color="secondary">Modify</Button>
                                  <input type="hidden" value="menu_name" name="type"/>
                                  <input type="hidden" value={props.modalOpen.info.data.menu_name} name="menu_name"/>
                               
                            </div>
                            </div>
                        </div>
                        </Form>
                </Modal>
                break;
            case 'customisation':
            var cust = new Object(props.modalOpen.info.data.cust);
            // var cust_values = cust.values;
            var add_or_remove;
            // console.log(cust.required);
            ModalStructure = 
                <Modal id="modal-2" className="mw-90 w-90 d-flex" isOpen={props.modalOpen.isOpen} onRequestClose={()=>{props.closeModal();}}>
                <Form id="modifyForm" method="post" onSubmit={handleSubmit}>
                        <h5><b>{cust.title} {modText.length > 0 && <>{` > ${modText}`}</>}</b></h5>
                        Customisation<br/><br/>
                        <div className="container">
                        <div className="row"> 
                            <div className="col-sm-4">
                            <b>Display Name : </b> {format_name_uscore(cust.title)}<br/>
                            <b>type : </b> {cust.type}<br/>
                            <b>required : </b> {cust.required}<br/>
                            <b>No. of Choices : </b> {cust.values.length}<br/>
                            <br/> 
                            <FormControl  component="fieldset">
                                <FormLabel component="legend">Type</FormLabel>
                                <RadioGroup defaultValue={cust.type} aria-label="radio1" name="cust_type">
                                    <FormControlLabel  value="single" control={<Radio />} label="Single" />
                                    <FormControlLabel value="multiple" control={<Radio />} label="Multiple" />
                                </RadioGroup>
                            </FormControl>
                            <br/>
                            <br/>

                            <FormGroup row>
                                  <FormControlLabel
                                    control={
                                      <Switch
                                        // checked={true}
                                        // onChange={(e)=>setRadio1(e.target.value)}
                                        // value={radio1}
                                        defaultChecked={cust.required}
                                        defaultValue={cust.required}
                                        // value={}
                                        name="required"
                                        color="primary"
                                      />
                                    }
                                    label="Required?"
                                  />
                                </FormGroup>

                            </div>
                            <div className="col-sm-8">
                            <TextField defaultValue={cust.title} onChange={(e)=>{setModText(e.target.value)}} name="cust_name" label="rename" variant="outlined" />                            
                            <br/><br/>
                            <TableContainer className={classes.content} component={Paper}>
                            <Table stickyHeader aria-label="simple table2">
                                <TableHead>
                                    <TableRow>
                                    {/* <TableCell align="left"><b>Order.</b></TableCell> */}
                                    <TableCell align="left"><b>Label</b></TableCell>
                                    <TableCell align="left"><b>Price</b></TableCell>
                                    <TableCell align="right"><b>action</b></TableCell>
                                    </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        
                            {cust.values.map((cust_val, idx)=>{
                                
                                return(
                                    <TableRow  key={cust_val.value}>
                                          {/* <TableCell>
                                              <b> 
                                              <ButtonGroup
                                                  orientation="vertical"
                                                  color="primary"
                                                  aria-label="vertical contained primary button group"
                                                  size="small"
                                                >
                                                  <Button><ExpandLessIcon size="small"/></Button>
                                                  <Button><ExpandMoreIcon size="small"/></Button>
                                                </ButtonGroup>
                                              </b>
                                          </TableCell> */}
                                        <TableCell align="left">
                                          <TextField key={cust_val.value} name="cust_values[]" label="label" defaultValue={cust_val.value}/>
                                        </TableCell>
                                        <TableCell align="left">
                                          <TextField key={cust_val.value} name="cust_addPrice[]" label="+" defaultValue={cust_val.addPrice}/>
                                        </TableCell>
                                        <TableCell align="right">
                                          <IconButton onClick={()=>{removeCustValue(cust, cust_val)}} color="secondary" aria-label="delete-cust" className={classes.margin}>
                                              <DeleteIcon fontSize="small" />
                                            </IconButton>
                                        </TableCell>
                                        <input type="hidden" value={cust_val._id} name="cust_value_ids[]"/>
                                    </TableRow>
                                );
                            })}
                                    </TableBody>
                                </Table>
                                </TableContainer>
                                <IconButton onClick={()=>{addCustValue(cust)}} color="primary" aria-label="add-cust" className={classes.margin}>+ </IconButton>

                            </div>
                            <div className="col-sm-12">
                            <br/>
                            <Button type="submit" variant="contained" color="secondary">Modify</Button>
                                  <input type="hidden" value={props.modalOpen.info.data.idx} name="idx"/> 
                                  <input type="hidden" value="customisation" name="type"/>
                                  <input type="hidden" value={cust.title} name="cust_title"/>
                                  <input type="hidden" value={cust._id} name="cust_id"/>
                            </div>
                            </div>
                        </div>
                        </Form>
                </Modal>;
                break;
        }
  
    }   
       return ModalStructure;   
}
