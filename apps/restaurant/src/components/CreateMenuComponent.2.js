import React, {Component, useEffect, useState} from 'react';
import {Form, Button, Alert, ListGroup, InputGroup, ButtonGroup, Card, ListGroupItem} from 'react-bootstrap';
import {connect, useSelector, useDispatch} from 'react-redux';
import { Redirect } from "react-router-dom";
// import { setState } from 'expect/build/jestMatchersObject';
// import history from '../history';
// import { Link } from "react-router-dom";
import Cookies from 'universal-cookie';
import dataService from '../services/data-service';
import CurrencySymbol from './CurrencySymbolComponent';
// import AuthService from '../services/auth.service';
var Action = require('../redux/actions/index');
const cookies = new Cookies();


export default function CreateMenu2(props){
    const [state, setState] = useState({
        alert:{show:false, variant:"warning", msg:"", redirect:""},
    });
    const [status, setStatus] = useState(true);
    const [alloptionValues, setAllOptionValues] = useState([]);
    const [allChoices, setAllChoices] = useState([]);
    const [subcategories, setSubcategories] = useState([]);
    const [restaurant, setRestaurant] = useState(cookies.get('gastro'));
    const [choices, setChoices ] = useState([]);
    const [optionValue, setOptionValue] = useState("");
    const [categories, setCategories] = useState([]);
    const [selected_menu_id, setSelectedMenuId] = useState("");
    const [menus, setMenus] = useState([]);
    var temp_text = "";
    
    var menu =  useSelector(state => state.menu);;
    
    var dish = {
        name:"",
        category:"",
        subcategory:"",
        description:"",
        allergen:false,
        price:"",
        veg:"",
        options:[]
    }
    var choice = {
        title:"",
        type:"",
        required:false,
        values:[]
    }
    var update_menu_name = "";
    var subcat = "";
    var dishcustom = "";
    useEffect(()=>{

        dataService.getMenus({restaurant_id: restaurant._id}).then((resp, err)=>{
            if(!err){
                 setMenus(resp.data.menus);
            }
        });

        if(cookies.get('temp_menu')){
             menu = cookies.get('temp_menu');
             setAllChoices(menu.allChoices);
             setAllOptionValues(menu.alloptionValues);
        }
         // Current Choices (Customisations)
    var allChoices = [];
    // Current Options
    var alloptionValues = [];

   var optionValue = {
        value:"",
        addPrice:""
    }
  
    var allergens = ["Milk","Eggs","Wheat","Soy","Tree nuts","Fish","Shellfish", "Peanuts"];
    

         setStatus(true);
         
    }, []);

   
    var dishname, dishdesc, dishprice, menu_cats, menu_sub_cats, dishoptsprice, dishoptsvalue, menu_title, menu_sub_cats, dish_cust_select, dishopttitle;


    function handleSave(current_menu=false){
        // Fetch Current Menu
    
        if(current_menu){
            try{
            dataService.getMenuOne({owner_id: restaurant._id, menu_id: restaurant.active_menu_id}).then((resp, err)=>{
                console.log(err, resp);
                 menu = resp.data.menu;
                 setAllChoices(resp.data.menu.allChoices);
                 update_menu_name = resp.data.menu.name;
                 setSelectedMenuId(resp.data.menu._id);
            });

        }catch(e){}
            return;
        }

        props.setMenu( menu);
         menu.allChoices =  allChoices;
         menu.alloptionValues =  alloptionValues;

        let d = new Date();
        d.setTime(d.getTime() + (10080*60*1000));
        cookies.set('temp_menu',  menu, {path:'/', expires:d});
         setState({alert:{show:true, msg:'Menu Saved!', variant:'success'}});
        // save current menu 
    }
    function handleUpdateMenu(){
        try{
            dataService.updateMenu({menu_id: selected_menu_id, menu: menu}).then((resp, err)=>{
                if(!err){
                    if(resp.data.success){    
                         setState({alert:{show:true, variant:"success", msg:`Menu : ${ update_menu_name} Updated!`}});
                    }else{
                         setState({alert:{show:true, variant:"warning", msg:`Menu : ${ update_menu_name} Not Updated!`}});
                    }
                }else{
                     setState({alert:{show:true, variant:"danger", msg:"Some Error Occured!, Please Try Again Later."}});
                }
            });

            

        }catch(e){
            console.log(e);
             setState({alert:{show:true, variant:"danger", msg:"Some Error Occured!, Please Try Again Later."}});
        }
    }
    function renderMenus(){
        dataService.getMenus({restaurant_id: restaurant._id}).then((resp, err)=>{
            if(!err){

            }
        });
    }

   function handleSubmit(){
    console.log( menu);
        try{
             menu.owner_id =  restaurant._id;
             menu.allChoices =  allChoices;
            console.log( menu);
        dataService.addMenu( menu).then((res)=>{
            console.log(res.data);
            if(res.data.success){
                setState({alert:{show:true, variant:"success", msg:"Menu Created Successfully!", redirect:"/createmenu"}});
            }else{
                 setState({alert:{show:true, variant:"danger", msg:res.data.msg+". Couldn't Create Menu, Please Check your Entries!", redirect:"/createmenu"}})
            }
        });}catch(err){
             setState({alert:{show:true, variant:"warning", msg:" Some Error Occured, Please Try again Later!", redirect:"/createmenu"}})        }
            cookies.remove('temp_menu', {path:'/'});
    }
    
    function changeSelectedMenuID(menu_id){
        
         menus.map((menu)=>{
            if(menu._id === menu_id){
                 update_menu_name = menu.name;
                 setSelectedMenuId(menu_id);
            }
        });
    }

   function editSelectedMenu(){
        if( selected_menu_id !== ""){
            menus.map((menu)=>{
                if(menu._id ===  selected_menu_id){
                    console.log(menu);
                     menu = menu;
                     setAllChoices(menu.allChoices);
                }
            });
            setStatus(true);
            return;
        }else{
            return;
        }

      
    }

    function changeMenuTitle(e){
        // console.log(e.target.value);
         menu.name = e.target.value;
        // console.log( menu);
         setStatus(true);
    }

   function changeMenuCat(e){
         temp_text = e.target.value;
        // console.log( temp_text);
    }

    function changeMenuSubCat(e){
         subcat = e.target.value;
    }
   
    function  changeCustomisationTitle(e){
         choice.title = e.target.value;
    }

    function changeChoiceType(e){
         choice.type = e.target.value;
        // console.log( choice.type);
    }

    function changeChoiceMandatory(e){
         choice.required = e.target.value;
        // console.log( choice.required);
    }
    function changeChoiceTitle(e){
         choice.title = e.target.value;
    }
    function changeOptionValue(e){
         optionValue.value = e.target.value;
    }
    function changeOptionPrice(e){
         optionValue.addPrice = e.target.value;
    }
    function addOption(){
        var optionVal = {value: optionValue.value, addPrice: optionValue.addPrice};
        if(optionVal.value!== "" &&  alloptionValues.find(o=>o.value === optionVal.value) === undefined){
             alloptionValues.push(optionVal);
            // console.log( alloptionValues);
             setAllOptionValues(alloptionValues);
        }
    }
    function addChoice(){
        var ch = {
            title: choice.title,
            type: choice.type,
            required: choice.required,
            values: choice.values
        }
        ch.values =   alloptionValues.slice();
        // If title and options - not empty
        if(ch.title !== "" &&  alloptionValues !== []){
            // if choice title already exists
            if( allChoices.length===0 ||  allChoices.find(obj=>obj.title === ch.title) === undefined){
                 allChoices.push(ch);
                 menu.customisations =  allChoices;
                 setAllChoices(allChoices);
            }
        }

    }

    function resetChoices(){
         allChoices = [];
         menu.customisations = [];
         setAllChoices([]);
    }

    function resetallOptions(){
         alloptionValues = [];
         setAllOptionValues(alloptionValues);
    }
    
    function addMenuCat(){
        if( temp_text !== "" &&  menu.categories.find(o=>o ===  temp_text) === undefined){
             menu.categories.push( temp_text);  
             setCategories(menu.categories); 
        }
        // console.log( menu.categories); 
    }

    function addMenuSubCat(){
        if( subcat !== "" &&  menu.subcategories.find(o=>o ===  subcat) === undefined){
             menu.subcategories.push( subcat);  
             setSubcategories(menu.subcategories); 
        }
        // console.log( menu.subcategories);  
    }

    function resetMenuSubCat(){
         menu.subcategories = [];
         setSubcategories(menu.subcategories); 
    }
    
    function removeMenuCat(){
         menu.categories = [];
         setCategories(menu.categories); 
    }


 // Dishes
    function changeDishDesc(e){
         dish.description = e.target.value;
    }

    function changeDishPrice(e){
         dish.price = e.target.value;
    }

    function changeDishTitle(e){
         dish.name = e.target.value;
    }

    function changeDishCategorySelect(e){
         dish.category = e.target.value;
    }

    function changeDishSubCategorySelect(e){
         dish.subcategory = e.target.value;
    }

    function changeDishCustomisationSelect(e){
         dishcustom = e.target.value;
    }
    function changeDishVeg(e){
         dish.veg = e.target.value;
    }
    function  changeDishAllergen(e){
        if(e.target.checked)
             dish.allergen = true;
        else
             dish.allergen = false;
         setStatus(true);
    }
    function showAllergen(b){
        if(b)
            return("Yes");
        else
            return("No")
    }

    function addDishCustomisation(){
         allChoices.find((o,i)=>{
            if(o.title ===  dishcustom &&  dish.options.find(cho=>cho.title === o.title) === undefined){
                var choice = {
                    title: allChoices[i].title,
                    type: allChoices[i].type,
                    required: allChoices[i].required,
                    values: allChoices[i].values
                }
                 dish.options.push( allChoices[i]);
                 setStatus(true);
                return true
            }else{
                return false
            }

        });
    }

    function resetDishCustomisations(){
         dish.options = [];
         setStatus(true);
    }

    function addDishtoMenu(){
        var d = {
            name: dish.name,
            category: dish.category,
            subcategory: dish.subcategory,
            description: dish.description,
            allergen: dish.allergen,
            price: dish.price,
            veg: dish.veg,
            options: dish.options
        };

        if(d.name !== "" &&  menu.dishes.find(o=> o.name === d.name) === undefined){
             menu.dishes.push(d);
             resetDish();
             setStatus(true);
        }
    }

    function removeDishfromMenu(e){
        // Remove the dish with particular name from the Dishes array
         menu.dishes.find((o,i)=>{
            if(o  !== undefined)
            if(o.name === e.target.value){
                 menu.dishes.splice(i, 1);
                 setStatus(true);
                return true
            }
                return false
            
        });
    }

    function resetDish(){
        /* dish = {
            name:"",
            category:"",
            subcategory:"",
            description:"",
            allergen:"",
            price:"",
            options:[]
        }*/
         dish.options = [];
    }

    // Invalid 
    function renderArrayAsOptions(elements){
        const items = []
        for (const [index, value] of elements.entries()) {
            items.push(<option value={value} key={index}>{value}</option>);
        }
        return (
                {items}
        )
    }

    function renderArray(elements){
        const items = []
        for (const [index, value] of elements.entries()) {
            items.push(<ListGroup.Item key={index}>{value}</ListGroup.Item>)
        }
        return (
            <div>
                <ListGroup>
                {items}
            </ListGroup>
            </div>
        );
    }

    function renderDishFrom(){
        return(
            <div className="col-12">
                <div className="row">
                    <div className="col-6">
                    <Form.Group>
                        <Form.Label><b>Dishes</b></Form.Label>
                        <Form.Control ref={node => ( dishname = node)} name="dish-name" defaultValue={ dish.name} type="text" onChange={ changeDishTitle} placeholder="Name of the Dish" />         
                    </Form.Group>
                        
                    <Form.Group>
                        <Form.Control ref={node => ( dishdesc = node)} name="dish-desc" type="text" onChange={ changeDishDesc} placeholder="Description" />         
                    </Form.Group>

                    <Form.Group>
                        <Form.Control ref={node => ( dishprice = node)} name="dish-price" min="0.01"  type="number" onChange={ changeDishPrice} placeholder={`Price`} />         
                    </Form.Group>

                    <Form.Group>
                            <Form.Label>Veg?</Form.Label><br/>
                            <Form.Check inline label="Veg" onClick={ changeDishVeg} name="dish-veg" value="Veg" type="radio" id="4" />
                            <Form.Check inline label="Vegan" onClick={ changeDishVeg}  name="dish-veg" value="Vegan" type="radio" id="5" />
                            <Form.Check inline label="Egg" onClick={ changeDishVeg}  name="dish-veg" value="Egg" type="radio" id="6" />
                            <Form.Check inline label="Meat (Non-Veg)" onClick={ changeDishVeg}  name="dish-veg" value="Meat" type="radio" id="7" />
                            <Form.Check inline label="None" onClick={ changeDishVeg}  name="dish-veg" value="none" type="radio" id="8" />
                        </Form.Group>

                    <Form.Group>
                        
                        <Form.Check inline label="Allegen Info." ref={node => ( dishprice = node)} name="dish-price" min="0.01"  type="checkbox" onChange={ changeDishAllergen} placeholder="Al" />         
                        <small className="text-muted">Check this if your Dish Contains - Milk, Eggs, Wheat, gluten, Soy, Tree nuts, Fish, Shellfish, Peanuts or any allergy inducing ingredients. This option will display allergen info for your customers.</small>
                    </Form.Group>
                    
                    <ButtonGroup>
                        {/* <Button variant="outline-danger" onClick={ resetDishes}>Reset All</Button>  */}
                        <Button variant="primary" onClick={ addDishtoMenu}>Add Dish</Button>
                    </ButtonGroup>
                    </div>
                    <div className="col-6">
                    <Form.Group>
                        <Form.Label>Category</Form.Label>
                        <Form.Control defaultValue="DEFAULT" as="select"ref={node => ( menu_cats = node)} name="dish-desc" onChange={ changeDishCategorySelect} >        
                            <option disabled value="DEFAULT"> -Select a Category-</option>
                            { menu.categories.map((category)=>{
                                return(<option key={category} value={category}>{category}</option>);
                            })}
                        </Form.Control>

                    </Form.Group>
                    <Form.Group>
                        <Form.Label>Sub-Category</Form.Label>
                        <Form.Control defaultValue="DEFAULT" as="select" ref={node => ( menu_sub_cats = node)} name="dish-desc" onChange={ changeDishSubCategorySelect} >        
                            <option disabled value="DEFAULT"> -Select a Sub-Category-</option>
                            <option value="none">none</option>
                            { menu.subcategories.map((subcategory)=>{
                                return(<option key={subcategory} value={subcategory}>{subcategory}</option>);
                            })}
                        </Form.Control>

                    </Form.Group>

                    <Form.Group>
                        <Form.Label>Dish Customisation(s)</Form.Label>
                        <InputGroup>
                        <Form.Control defaultValue="DEFAULT" as="select" ref={node => ( dish_cust_select = node)} name="dish-cust-select" onChange={ changeDishCustomisationSelect} >        
                            <option value="DEFAULT" disabled>-Select a Customisation- </option>
                            { allChoices.map((choice)=>{
                                return (<option key={choice.title} value={choice.title} >{choice.title}</option>);
                            })}
                        </Form.Control>
                        <InputGroup.Append>
                                <Button variant="outline-warning" onClick={ resetDishCustomisations}>reset</Button> 
                                <Button variant="outline-primary" onClick={ addDishCustomisation}>Add</Button>
                            </InputGroup.Append> 
                        </InputGroup>
                    </Form.Group>
                    <h6>Selected Customisations :</h6>
                    <ListGroup>
                            { dish.options.map((choice)=>{
                                return (<ListGroup.Item key={choice.title} >{choice.title}</ListGroup.Item>);
                            })}
                        </ListGroup>
                    
                    </div>
                </div>
                <div className="row"><br/></div>
                <div className="row">
                    <div className="col-6"> <h5>Current Dishes</h5><br/>
                    <ListGroupItem>
                        
                        { menu.dishes.map((dish)=>{
                            return(
                                
                                    <Card key={dish.name}>
                                            <Card.Body>
                                                <Card.Title>{dish.name}</Card.Title>
                                                <Card.Subtitle className="mb-2 text-muted"><CurrencySymbol/> {dish.price}</Card.Subtitle>
                                                <Card.Text>
                                                <small>
                                                    <b>Category : </b> {dish.category} <br/>
                                                    <b>Sub-Category :</b> {dish.subcategory} <br/>
                                                    <b>Desc :</b>  {dish.description} <br/>
                                                    <b>Veg :</b> {dish.veg}<br/>
                                                    <b>Allergen : </b> { showAllergen(dish.allergen)}
                                                </small>
                                                </Card.Text>
                                                <ListGroup>
                                                    <small><b>Customisations : </b></small>
                                                    {dish.options.map((choice)=>{
                                                        return(<ListGroup.Item key={choice.title} ><small></small>{choice.title}</ListGroup.Item>);
                                                    })}
                                                    </ListGroup>
                                                    <Button onClick={ removeDishfromMenu} variant="outline-danger" value={dish.name} >remove</Button>
                                            </Card.Body>
                                            </Card>

                            );
                        })}

                    </ListGroupItem></div>
                   
                </div>
            </div>
        );
    }


    function renderDishOptionsFrom(){
        return(
            <div className="col-12">
            <div className="row">
            
                <div className="col-6 m-6">
                    <Form.Group controlId="formBasicEmail">
                        <Form.Label><b>Dish Customisation (Choice)</b></Form.Label>
                        <InputGroup> 
                            <Form.Control ref={node => ( dishopttitle = node)} name="dish-opt-title" type="text" onChange={ changeChoiceTitle} placeholder="Customisation Title" />         
                        </InputGroup>
                        <Form.Text className="text-muted">
                            eg. Toppings, Crust, Cheese, Sauce etc.
                            </Form.Text>
                        </Form.Group>
                        <div className="row">
                        <div className="col-6">
                        <Form.Group>
                            <Form.Label>Choice Type</Form.Label><br/>
                            <Form.Check inline label="Single" name="opt-type" onClick={ changeChoiceType} value="single" type="radio" id="0" />
                            <Form.Check inline label="Multiple" name="opt-type" onClick={ changeChoiceType} value="multiple" type="radio" id="1" />
                        </Form.Group>
                        </div>
                        <div className="col-6">
                        <Form.Group>
                            <Form.Label>Mandatory?</Form.Label><br/>
                            <Form.Check inline label="Yes" onClick={ changeChoiceMandatory} name="opt-mandate" value="true" type="radio" id="2" />
                            <Form.Check inline label="No" onClick={ changeChoiceMandatory} name="opt-mandate" value="false" type="radio" id="3" />
                        </Form.Group>
                        </div>
                        </div>
                        <Form.Group>
                            <ButtonGroup>
                                <Button variant="outline-warning" onClick={ resetChoices}>reset</Button> 
                                <Button variant="primary" onClick={ addChoice}>Add</Button>
                            </ButtonGroup>
                    </Form.Group>
                </div>
                {/* <div className="col-1"></div> */}
                <div className="col-6">
                    <Form.Group>
                        <Form.Label><b>Options</b></Form.Label>
                        <InputGroup>
                            <Form.Control ref={node => ( dishoptsvalue = node)} name="dish-opt-value" type="text" onChange={ changeOptionValue} placeholder="Name" />         
                            <Form.Control ref={node => ( dishoptsprice = node)} name="dish-opt-price" type="number" min="0.0" onChange={ changeOptionPrice} placeholder="+ Price" />         
                            <InputGroup.Append>
                                <Button variant="outline-warning" onClick={ resetallOptions}>reset</Button> 
                                <Button variant="outline-primary" onClick={ addOption}>Add</Button>
                            </InputGroup.Append> 
                        </InputGroup>
                        <Form.Text className="text-muted">eg. Olives : + <CurrencySymbol/> 1, Extra Cheese : + <CurrencySymbol/> 0.5, Tomato Sauce : + <CurrencySymbol/> 1.99, Mayo : + <CurrencySymbol/> 0, etc   </Form.Text>
                    </Form.Group>
                    {/* Show Current Options here. */}
                    <h6>Options for current choice</h6>
                    <ListGroup>
                    { alloptionValues.map((option)=>{
                                return(<ListGroup.Item key={option.value} >{option.value} : + <CurrencySymbol/> {option.addPrice}</ListGroup.Item>);
                            })}
                    </ListGroup> 
                </div>
            </div>
            <div className="row">
            <div className="col-7">
                {/* Show Choice Title und Params here. */}
                <h6>Current Customisations</h6><br/>
                <ListGroup>
                { allChoices.map((choice)=>{
                                return(<ListGroup.Item key={choice.title} >
                                            <Card >
                                            <Card.Body>
                                                <Card.Title>{choice.title}</Card.Title>
                                                <Card.Subtitle className="mb-2 text-muted"></Card.Subtitle>
                                                <Card.Text><small>
                                               <b>Type :</b> {choice.type}<br/>
                                                <b>Mandatory :</b> {choice.required}
                                                </small>
                                                </Card.Text>
                                                <ListGroup>
                                                    <small>Options : </small>
                                                    {choice.values.map((option)=>{
                                                        return(<ListGroup.Item key={option.value} ><small></small>{option.value} : + <CurrencySymbol/> {option.addPrice}</ListGroup.Item>);
                                                    })}
                                                    </ListGroup>
                                            </Card.Body>
                                            </Card>
                                      </ListGroup.Item>);
                            })}
                </ListGroup>
            </div>
            </div>
            </div>

        );
    }
 
    function renderMenuTitleForm(){
        return(
            <Form.Group controlId="formBasicEmail">
                <Form.Label><b>Menu Title</b></Form.Label>
                <Form.Control ref={node => ( menu_title = node)} name="menu-title" type="text" value={ menu.name} onChange={ changeMenuTitle} placeholder="the name of this menu..." />
                <Form.Text className="text-muted">
                    eg. Dinner, Breakfast, Sunday Specials, À La Carte, etc.
                </Form.Text>
            </Form.Group>     
        );
    }

    function renderMenuSubCategoriesForm(){
        // console.log( dish);
        return(
            <Form.Group >
            <Form.Label><b>Sub Categories</b></Form.Label>
            <InputGroup> 
                <Form.Control ref={node => ( menu_sub_cats = node)} name="menu-sub-cats" type="text" onChange={ changeMenuSubCat} placeholder="Menu subcatergories.." />
                <InputGroup.Append>
                    <Button variant="outline-warning" onClick={ resetMenuSubCat}>reset</Button> 
                    <Button variant="primary" onClick={ addMenuSubCat}>Add</Button>
                </InputGroup.Append>            
            </InputGroup>
            <Form.Text className="text-muted">
                These sub-categories can be directly applied to dishes. They will be displayed automatically in your menu. eg. Beverages, Breads, Wines, Alcoholic, Non-Alcoholic, Etc.
            </Form.Text>
                { renderArray( menu.subcategories)}
            </Form.Group> 
        );
    }

    function renderMenuCategoriesForm(){
        // console.log( dish);
        return(
            <Form.Group>
            <Form.Label><b>Categories in Order</b></Form.Label>
            <InputGroup> 
                <Form.Control ref={node => ( menu_cats = node)} name="menu-cats" type="text" onChange={ changeMenuCat} placeholder="Menu catergories in Order.." />
                <InputGroup.Append>
                    <Button variant="outline-warning" onClick={ removeMenuCat}>reset</Button> 
                    <Button variant="primary" onClick={ addMenuCat}>Add</Button>
                </InputGroup.Append>            
            </InputGroup>
            <Form.Text className="text-muted">
                The Categories in the Menu. They will be displayed in the same order as displayed here. eg. Starters, Mains, Beverages, Misc, etc.
                </Form.Text>
                { renderArray( menu.categories)}
            </Form.Group>
        );
    }

        return(
            <div className="container">
                <div className="col-11">
                <Form onSubmit={ handleSubmit} method="post">
                <br/>
                    <h3><b>Menu Creator</b></h3>
                    
                    <small>The tabme menu creation feature gives you an ability to customise your restaurant menus. Create a menu for your customers.</small>
                    <hr/>
                    { renderMenuTitleForm()}
                    <hr/>
                    { renderMenuCategoriesForm()}
                    { renderMenuSubCategoriesForm()}
                    <hr/>
                    { renderDishOptionsFrom()}
                        <hr/>
                    { renderDishFrom()}
                    <br/>
                    <hr/>
                    { state.alert.show && <Alert variant={ state.alert.variant}>{ state.alert.msg}</Alert>}
                    {/* { state.alert.show && <Redirect to={ state.alert.redirect}/>} */}
                    <Button variant="outline-success" onClick={()=> handleSave()}> Save </Button>&nbsp;&nbsp;<Button variant="success" onClick={ handleSubmit}> Create New Menu</Button>
                    <hr/>
                    <div className="col-12" style={{padding:'0px'}} >
                    <h5>Update Existing Menus</h5>
                    <br/>
                    <b>{ update_menu_name}</b> &nbsp; &nbsp; <Button variant="outline-warning" onClick={()=> handleUpdateMenu()}> Update</Button>  &nbsp; 
                        <br/><br/>
                        <Form.Group controlId="exampleForm.ControlSelect1">
                            <InputGroup>
                            <Button variant="outline-info" onClick={()=> handleSave(true)}> Edit Active Menu </Button> &nbsp;
                            <Form.Control onChange={(e)=>{ changeSelectedMenuID(e.target.value)}} name="active_menu_id" defaultValue={'DEFAULT'} as="select">
                            <option value="DEFAULT" disabled hidden>Choose here</option>
                            { menus.length == 0 && <option value="null" disabled> No Menus </option>}
                            { menus.map((menu)=>{
                                if( restaurant.active_menu_id === menu._id){
                                    return(<option onSelect={(e)=>{console.log(e.target.value)}} key={menu._id} value={menu._id}>{menu.name} (Active Now)</option>);
                                }

                                return (<option key={menu._id} value={menu._id}>{menu.name}</option>);
                            })}
                            </Form.Control>
                            &nbsp;&nbsp;
                            <Button onClick={()=>{ editSelectedMenu();}} variant="outline-info" > Edit </Button> 
                            </InputGroup>        
                            </Form.Group>
                       
                    </div>
                </Form>
                </div>
                <div className="col-12">
                    <div className="row">
                    <br/><br/>
                    </div>
                </div>
            </div>
        );

}