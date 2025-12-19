import React, {Component} from 'react';
import {Form, Button, Alert, ListGroup, InputGroup, ButtonGroup, Card, ListGroupItem} from 'react-bootstrap';
import {connect} from 'react-redux';
import { Redirect } from "react-router-dom";

import Table from '@material-ui/core/Table';
import TableBody from '@material-ui/core/TableBody';
import TableCell from '@material-ui/core/TableCell';
import TableContainer from '@material-ui/core/TableContainer';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';

import DeleteIcon from '@material-ui/icons/Delete';

import Cookies from 'universal-cookie';
import dataService from '../services/data-service';
import CurrencySymbol from './CurrencySymbolComponent';
import MenuImporter from './shared/MenuImporter';
// import AuthService from '../services/auth.service';
var Action = require('../redux/actions/index');
const cookies = new Cookies();

class CreateMenu extends Component{
    constructor(props){
        super(props);
        this.state = {
            alert:{show:false, variant:"warning", msg:"", redirect:""},
            categories:[],
            status:true,
            optionValue:"",
            alloptionValues:[],
            choices:[],
            allChoices:[],
            subcategories:[], 
            restaurant:cookies.get('gastro'),
            menus:[],
            selected_menu_id: this.props.menu._id
        };
        this.handleSave = this.handleSave.bind(this);
        this.handleSubmit = this.handleSubmit.bind(this);
        this.changeMenuTitle = this.changeMenuTitle.bind(this);
        this.changeMenuCat = this.changeMenuCat.bind(this);
        this.addMenuCat = this.addMenuCat.bind(this);
        this.removeMenuCat = this.removeMenuCat.bind(this);
        this.changeMenuSubCat = this.changeMenuSubCat.bind(this);
        this.addMenuSubCat = this.addMenuSubCat.bind(this);
        this.resetMenuSubCat = this.resetMenuSubCat.bind(this);
        this.renderArray = this.renderArray.bind(this);
        this.renderArrayAsOptions = this.renderArrayAsOptions.bind(this);

        this.changeChoiceMandatory = this.changeChoiceMandatory.bind(this);
        this.changeChoiceTitle = this.changeChoiceTitle.bind(this);
        this.changeChoiceType = this.changeChoiceType.bind(this);
        this.changeCustomisationTitle = this.changeCustomisationTitle.bind(this);
        this.changeOptionPrice = this.changeOptionPrice.bind(this);
        this.changeOptionValue = this.changeOptionValue.bind(this);
        this.changeDishSubCategorySelect = this.changeDishSubCategorySelect.bind(this);
        this.resetChoices = this.resetChoices.bind(this);
        this.resetallOptions = this.resetallOptions.bind(this);
        this.addChoice = this.addChoice.bind(this);
        this.addOption = this.addOption.bind(this);
        this.editSelectedMenu = this.editSelectedMenu.bind(this);

        this.changeDishTitle = this.changeDishTitle.bind(this);
        this.changeDishDesc = this.changeDishDesc.bind(this);
        this.changeDishAllergen = this.changeDishAllergen.bind(this);
        this.changeDishPrice = this.changeDishPrice.bind(this);
        this.changeDishVeg = this.changeDishVeg.bind(this);
        this.changeDishCustomisationSelect = this.changeDishCustomisationSelect.bind(this);
        this.addDishCustomisation = this.addDishCustomisation.bind(this);
        this.addDishtoMenu = this.addDishtoMenu.bind(this);
        this.changeDishCategorySelect = this.changeDishCategorySelect.bind(this);
        this.changeSelectedMenuID = this.changeSelectedMenuID.bind(this);
        this.resetDishCustomisations =this.resetDishCustomisations.bind(this);
        this.resetDish= this.resetDish.bind(this);
        this.removeDishfromMenu = this.removeDishfromMenu.bind(this);
        this.getMenuData = this.getMenuData.bind(this);

    }
    temp_text = "";
    
    menu = this.props.menu;
    
    dish = {
        name:"",
        category:"",
        subcategory:"",
        description:"",
        allergen:false,
        price:"",
        veg:"",
        image:false,
        options:[]
    }
    choice = {
        title:"",
        type:"",
        required:false,
        values:[]
    }

    getMenuData(menuData){
        this.menu.dishes = menuData.dishes;
        this.menu.categories = menuData.categories;
        this.menu.subcategories = menuData.subcategories;
        this.setState({categories:menuData.categories, subcategories:menuData.subcategories});

    }

    componentWillMount(){
        dataService.getMenus({restaurant_id:this.state.restaurant._id}).then((resp, err)=>{
            if(!err){
                this.setState({menus: resp.data.menus});
            }
        });

        if(cookies.get('temp_menu')){
            this.menu = cookies.get('temp_menu');
            this.allChoices = this.menu.allChoices;
            this.setState( {alloptionValues:this.menu.alloptionValues});
        }
        this.setState({status:true});
    }

    // Current Choices (Customisations)
    allChoices = this.menu.allChoices;
    // Current Options
    alloptionValues = [];

    optionValue = {
        value:"",
        addPrice:""
    }
    subcat = "";
    dishcustom = "";
    allergens = ["Milk","Eggs","Wheat","Soy","Tree nuts","Fish","Shellfish", "Peanuts"];
    update_menu_name = this.props.menu.name;
    handleSave(current_menu=false){
        // Fetch Current Menu
    
        if(current_menu){
            try{
            dataService.getMenuOne({owner_id:this.state.restaurant._id, menu_id:this.state.restaurant.active_menu_id}).then((resp, err)=>{
                console.log(err, resp);
                this.menu = resp.data.menu;
                this.allChoices = resp.data.menu.allChoices;
                this.update_menu_name = resp.data.menu.name;
                this.setState({selected_menu_id:resp.data.menu._id});
            });

        }catch(e){}
            return;
        }

        this.props.setMenu(this.menu);
        this.menu.allChoices = this.allChoices;
        this.menu.alloptionValues = this.state.alloptionValues;

        let d = new Date();
        d.setTime(d.getTime() + (10080*60*1000));
        cookies.set('temp_menu', this.menu, {path:'/', expires:d});
        this.setState({alert:{show:true, msg:'Menu Saved!', variant:'success'}});
        // save current menu 
    }
    handleUpdateMenu(){
        try{
            dataService.updateMenu({menu_id:this.state.selected_menu_id, menu:this.menu}).then((resp, err)=>{
                if(!err){
                    if(resp.data.success){    
                        this.setState({alert:{show:true, variant:"success", msg:`Menu : ${this.update_menu_name} Updated!`}});
                    }else{
                        this.setState({alert:{show:true, variant:"warning", msg:`Menu : ${this.update_menu_name} Not Updated!`}});
                    }
                }else{
                    this.setState({alert:{show:true, variant:"danger", msg:"Some Error Occured!, Please Try Again Later."}});
                }
            });

        }catch(e){
            console.log(e);
            this.setState({alert:{show:true, variant:"danger", msg:"Some Error Occured!, Please Try Again Later."}});
        }
    }

    renderMenus(){
        dataService.getMenus({restaurant_id:this.state.restaurant._id}).then((resp, err)=>{
            if(!err){

            }
        });
    }

    handleSubmit(){
    console.log(this.menu);
        try{
            this.menu.owner_id = this.state.restaurant._id;
            this.menu.allChoices = this.allChoices;
            console.log(this.menu, this.allChoices);
        dataService.addMenu(this.menu).then((res)=>{
            console.log(res.data);
            if(res.data.success){
               this.setState({alert:{show:true, variant:"success", msg:"Menu Created Successfully!", redirect:"/createmenu"}});
            }else{
                this.setState({alert:{show:true, variant:"danger", msg:res.data.msg+". Couldn't Create Menu, Please Check your Entries!", redirect:"/createmenu"}})
            }
        });}catch(err){
            this.setState({alert:{show:true, variant:"warning", msg:" Some Error Occured, Please Try again Later!", redirect:"/createmenu"}})        }
            cookies.remove('temp_menu', {path:'/'});
    }
    
    changeSelectedMenuID(menu_id){
        
        this.state.menus.map((menu)=>{
            if(menu._id === menu_id){
                this.update_menu_name = menu.name;
                this.setState({selected_menu_id : menu_id});
            }
        });
    }

    editSelectedMenu(){
        if(this.state.selected_menu_id !== ""){
            this.state.menus.map((menu)=>{
                if(menu._id === this.state.selected_menu_id){
                    console.log(menu);
                    this.menu = menu;
                    this.allChoices = menu.allChoices;
                }
            });
            this.setState({status:true});
            return;
        }else{
            return;
        }

      
    }

    changeMenuTitle(e){
        // console.log(e.target.value);
        this.menu.name = e.target.value;
        // console.log(this.menu);
        this.setState({status:true});
    }

    changeMenuCat(e){
        this.temp_text = e.target.value;
        // console.log(this.temp_text);
    }

    changeMenuSubCat(e){
        this.subcat = e.target.value;
    }
   
    changeCustomisationTitle(e){
        this.choice.title = e.target.value;
    }

    changeChoiceType(e){
        this.choice.type = e.target.value;
        // console.log(this.choice.type);
    }

    changeChoiceMandatory(e){
        this.choice.required = e.target.value;
        // console.log(this.choice.required);
    }
    changeChoiceTitle(e){
        this.choice.title = e.target.value;
    }
    changeOptionValue(e){
        this.optionValue.value = e.target.value;
    }
    changeOptionPrice(e){
        this.optionValue.addPrice = parseFloat(e.target.value);
    }
    addOption(){
        var optionVal = {value:this.optionValue.value, addPrice:this.optionValue.addPrice ? this.optionValue.addPrice : 0};
        if(optionVal.value!== "" && this.alloptionValues.find(o=>o.value === optionVal.value) === undefined){
            this.alloptionValues.push(optionVal);
            // console.log(this.alloptionValues);
            this.setState({alloptionValues:this.alloptionValues});
        }
    }
    addChoice(){
        var ch = {
            title:this.choice.title,
            type:this.choice.type,
            required:this.choice.required,
            values:this.choice.values
        };
        
        ch.values =  this.alloptionValues.slice();
        // If title and options - not empty
        if(ch.title !== "" && this.alloptionValues !== []){
            // if choice title already exists
            if(this.allChoices.length===0 || this.allChoices.find(obj=>obj.title === ch.title) === undefined){
                this.allChoices.push(ch);
                this.menu.customisations = this.allChoices;
                this.menu.allChoices = this.allChoices;
                this.props.setMenu(this.menu);
                this.setState({allChoices : this.allChoices});
                // console.log(this.allChoices, this.menu.allChoices, this.props.menu.allChoices);
            }
        }
        // this.props.updateMenu(this.menu);
    }

    resetChoices(){
        this.allChoices = [];
        this.menu.customisations = [];
        this.setState({allChoices: []});
    }

    resetallOptions(){
        this.alloptionValues = [];
        this.setState({alloptionValues:this.alloptionValues});
    }
    
    addMenuCat(){
        if(this.temp_text !== "" && this.menu.categories.find(o=>o === this.temp_text) === undefined){
            this.menu.categories.push(this.temp_text);  
            this.setState({categories:this.menu.categories}); 
        }
        // console.log(this.menu.categories); 
    }

    addMenuSubCat(){
        if(this.subcat !== "" && this.menu.subcategories.find(o=>o === this.subcat) === undefined){
            this.menu.subcategories.push(this.subcat);  
            this.setState({subcategories:this.menu.subcategories}); 
        }
        // console.log(this.menu.subcategories);  
    }

    resetMenuSubCat(){
        this.menu.subcategories = [];
        this.setState({subcategories:[]});
    }
    
    removeMenuCat(){
        this.menu.categories = [];
        this.setState({categories:[]});
    }


 // Dishes
    changeDishDesc(e){
        this.dish.description = e.target.value;
    }

    changeDishPrice(e){
        this.dish.price =  parseFloat(e.target.value);
    }

    changeDishTitle(e){
        this.dish.name = e.target.value;
    }

    changeDishCategorySelect(e){
        this.dish.category = e.target.value;
    }

    changeDishSubCategorySelect(e){
        this.dish.subcategory = e.target.value;
    }

    changeDishCustomisationSelect(e){
        this.dishcustom = e.target.value;
    }
    changeDishVeg(e){
        this.dish.veg = e.target.value;
    }
    changeDishAllergen(e){
        if(e.target.checked)
            this.dish.allergen = true;
        else
            this.dish.allergen = false;
        this.setState({status:true});
    }
    showAllergen(b){
        if(b)
            return("Yes");
        else
            return("No");
    }

    addDishCustomisation(){
        this.allChoices.find((o,i)=>{
            if(o.title === this.dishcustom && this.dish.options.find(cho=>cho.title === o.title) === undefined){
                var choice = {
                    title:this.allChoices[i].title,
                    type:this.allChoices[i].type,
                    required:this.allChoices[i].required,
                    values:this.allChoices[i].values
                }
                this.dish.options.push(this.allChoices[i]);
                this.setState({status:true});
                return true
            }else{
                return false
            }

        });
    }

    resetDishCustomisations(){
        this.dish.options = [];
        this.setState({status:true});
    }

    addDishtoMenu(){
        var d = {
            name:this.dish.name,
            category:this.dish.category,
            subcategory:this.dish.subcategory,
            description:this.dish.description,
            allergen:this.dish.allergen,
            price:this.dish.price,
            veg:this.dish.veg,
            options:this.dish.options,
            image:this.dish.image
        };

        if(d.name !== "" && this.menu.dishes.find(o=> o.name === d.name) === undefined){
            this.menu.dishes.push(d);
            this.resetDish();
            this.setState({status:true});
        }
    }

    removeDishfromMenu(e){
        // Remove the dish with particular name from the Dishes array
        // dish.name
        this.menu.dishes.find((o,i)=>{
            if(o  !== undefined)
            if(o.name === e){
                this.menu.dishes.splice(i, 1);
                this.setState({status:true});
                this.props.setMenu(this.menu);
                return true
            }
                return false
        });
        
        console.log(this.menu);
    }

    resetDish(){
        /*this.dish = {
            name:"",
            category:"",
            subcategory:"",
            description:"",
            allergen:"",
            price:"",
            options:[]
        }*/
        this.dish.options = [];
    }

    // Invalid 
    renderArrayAsOptions(elements){
        const items = [];
        for (const [index, value] of elements.entries()) {
            items.push(<option value={value} key={index}>{value}</option>);
        }
        return (
                {items}
        )
    }

    renderArray(elements){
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

    renderDishFrom(){
        return(
            <div className="col-12">
                <div className="row">
                    <div className="col-6">
                    <Form.Group>
                        <Form.Label><b>Dishes</b></Form.Label>
                        <Form.Control ref={node => (this.dishname = node)} name="dish-name" defaultValue={this.dish.name} type="text" onChange={this.changeDishTitle} placeholder="Name of the Dish" />         
                    </Form.Group>
                        
                    <Form.Group>
                        <Form.Control ref={node => (this.dishdesc = node)} name="dish-desc" type="text" onChange={this.changeDishDesc} placeholder="Description" />         
                    </Form.Group>

                    <Form.Group>
                        <Form.Control ref={node => (this.dishprice = node)} name="dish-price" min="0.01"  type="number" onChange={this.changeDishPrice} placeholder={`Price`} />         
                    </Form.Group>

                    <Form.Group>
                            <Form.Label>Veg?</Form.Label><br/>
                            <Form.Check inline label="Veg" onClick={this.changeDishVeg} name="dish-veg" value="Veg" type="radio" id="4" />
                            <Form.Check inline label="Vegan" onClick={this.changeDishVeg}  name="dish-veg" value="Vegan" type="radio" id="5" />
                            <Form.Check inline label="Egg" onClick={this.changeDishVeg}  name="dish-veg" value="Egg" type="radio" id="6" />
                            <Form.Check inline label="Meat (Non-Veg)" onClick={this.changeDishVeg}  name="dish-veg" value="Meat" type="radio" id="7" />
                            <Form.Check inline label="None" onClick={this.changeDishVeg}  name="dish-veg" value="none" type="radio" id="8" />
                        </Form.Group>

                    <Form.Group>
                        
                        <Form.Check inline label="Allegen Info." ref={node => (this.dishprice = node)} name="dish-price" min="0.01"  type="checkbox" onChange={this.changeDishAllergen} placeholder="Al" />         
                        <small className="text-muted">Check this if your Dish Contains - Milk, Eggs, Wheat, gluten, Soy, Tree nuts, Fish, Shellfish, Peanuts or any allergy inducing ingredients. This option will display allergen info for your customers.</small>
                    </Form.Group>
                    
                    <ButtonGroup>
                        {/* <Button variant="outline-danger" onClick={this.resetDishes}>Reset All</Button>  */}
                        <Button variant="primary" onClick={this.addDishtoMenu}>Add Dish</Button>
                    </ButtonGroup>
                    </div>
                    <div className="col-6">
                    <Form.Group>
                        <Form.Label>Category</Form.Label>
                        <Form.Control defaultValue="DEFAULT" as="select"ref={node => (this.menu_cats = node)} name="dish-desc" onChange={this.changeDishCategorySelect} >        
                            <option disabled value="DEFAULT"> -Select a Category-</option>
                            {this.menu.categories.map((category)=>{
                                return(<option key={category} value={category}>{category}</option>);
                            })}
                        </Form.Control>

                    </Form.Group>
                    <Form.Group>
                        <Form.Label>Sub-Category</Form.Label>
                        <Form.Control defaultValue="none" as="select" ref={node => (this.menu_sub_cats = node)} name="dish-desc" onChange={this.changeDishSubCategorySelect} >        
                            <option disabled value="DEFAULT"> -Select a Sub-Category-</option>
                            <option value="none">none</option>
                            {this.menu.subcategories.map((subcategory)=>{
                                return(<option key={subcategory} value={subcategory}>{subcategory}</option>);
                            })}
                        </Form.Control>

                    </Form.Group>

                    <Form.Group>
                        <Form.Label>Dish Customisation(s)</Form.Label>
                        <InputGroup>
                        <Form.Control defaultValue="DEFAULT" as="select" ref={node => (this.dish_cust_select = node)} name="dish-cust-select" onChange={this.changeDishCustomisationSelect} >        
                            <option value="DEFAULT" disabled>-Select a Customisation- </option>
                            { this.props.menu.allChoices && this.props.menu.allChoices.map((choice)=>{
                                return (<option key={choice.title} value={choice.title} >{choice.title}</option>);
                            })}
                        </Form.Control>
                        <InputGroup.Append>
                                <Button variant="outline-warning" onClick={this.resetDishCustomisations}>reset</Button> 
                                <Button variant="outline-primary" onClick={this.addDishCustomisation}>Add</Button>
                            </InputGroup.Append> 
                        </InputGroup>
                    </Form.Group>
                    <h6>Selected Customisations :</h6>
                    <ListGroup>
                            {this.dish.options.map((choice)=>{
                                return (<ListGroup.Item key={choice.title} >{choice.title}</ListGroup.Item>);
                            })}
                        </ListGroup>
                    
                    </div>
                </div>
                <div className="row"><br/></div>
                <div className="row">
                    <div className="col-8"> <h5>Current Dishes</h5><br/>
                    {/*<ListGroupItem>
                        {this.menu.dishes.map((dish)=>{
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
                                                    <b>Allergen : </b> {this.showAllergen(dish.allergen)}
                                                </small>
                                                </Card.Text>
                                                <ListGroup>
                                                    <small><b>Customisations : </b></small>
                                                    {dish.options.map((choice)=>{
                                                        return(<ListGroup.Item key={choice.title} ><small></small>{choice.title}</ListGroup.Item>);
                                                    })}
                                                    </ListGroup>
                                                    <Button onClick={this.removeDishfromMenu} variant="outline-danger" value={dish.name} >remove</Button>
                                            </Card.Body>
                                            </Card>

                            );
                        })}

                    </ListGroupItem>*/}
                    

                    <TableContainer >
                    {/* className={classes.content} component={Paper}> */}
                                
                                <Table stickyHeader aria-label="simple table2">
                                <TableHead>
                                    <TableRow>
                                    <TableCell align="left"><b>No.</b></TableCell>
                                    <TableCell align="left"><b>Name</b></TableCell>
                                    <TableCell align="left"><b>Category</b></TableCell>
                                    <TableCell align="left"><b>Sub Category</b></TableCell>
                                    <TableCell align="right"><b>Action</b></TableCell>

                                    </TableRow>
                                    </TableHead>
                                    <TableBody>

                                    { this.menu && this.menu.dishes.map((dish, idx)=>{
                                        // mods 
                                        return(
                                        <TableRow hover={true} >
                                            <TableCell  align="left">{idx+1}</TableCell>
                                            <TableCell  align="left"><b>{dish.name}</b></TableCell>
                                            <TableCell  align="left">{dish.category}</TableCell>
                                            <TableCell  align="left">{dish.subcategory}</TableCell>
                                            <TableCell  align="left">{dish.price}</TableCell>
                                            <TableCell  align="right"><DeleteIcon variant="secondary" onClick={()=>{this.removeDishfromMenu(dish.name)}} value={dish.name}/></TableCell>
                                        </TableRow>
                                        );
                                        })}         
                                    </TableBody>
                                </Table>
                        </TableContainer>
                    
                    </div>
                   
                </div>
            </div>
        );
    }


    renderDishOptionsFrom(){
        return(
            <div className="col-12">
            <div className="row">
            
                <div className="col-6 m-6">
                    <Form.Group controlId="formBasicEmail">
                        <Form.Label><b>Dish Customisation (Choice)</b></Form.Label>
                        <InputGroup> 
                            <Form.Control ref={node => (this.dishopttitle = node)} name="dish-opt-title" type="text" onChange={this.changeChoiceTitle} placeholder="Customisation Title" />         
                        </InputGroup>
                        <Form.Text className="text-muted">
                            eg. Toppings, Crust, Cheese, Sauce etc.
                            </Form.Text>
                        </Form.Group>
                        <div className="row">
                        <div className="col-6">
                        <Form.Group>
                            <Form.Label>Choice Type</Form.Label><br/>
                            <Form.Check inline label="Single" name="opt-type" onClick={this.changeChoiceType} value="single" type="radio" id="0" />
                            <Form.Check inline label="Multiple" name="opt-type" onClick={this.changeChoiceType} value="multiple" type="radio" id="1" />
                        </Form.Group>
                        </div>
                        <div className="col-6">
                        <Form.Group>
                            <Form.Label>Mandatory?</Form.Label><br/>
                            <Form.Check inline label="Yes" onClick={this.changeChoiceMandatory} name="opt-mandate" value="true" type="radio" id="2" />
                            <Form.Check inline label="No" onClick={this.changeChoiceMandatory} name="opt-mandate" value="false" type="radio" id="3" />
                        </Form.Group>
                        </div>
                        </div>
                        <Form.Group>
                            <ButtonGroup>
                                <Button variant="outline-warning" onClick={this.resetChoices}>reset</Button> 
                                <Button variant="primary" onClick={this.addChoice}>Add</Button>
                            </ButtonGroup>
                    </Form.Group>
                </div>
                {/* <div className="col-1"></div> */}
                <div className="col-6">
                    <Form.Group>
                        <Form.Label><b>Options</b></Form.Label>
                        <InputGroup>
                            <Form.Control ref={node => (this.dishoptsvalue = node)} name="dish-opt-value" type="text" onChange={this.changeOptionValue} placeholder="Name" />         
                            <Form.Control ref={node => (this.dishoptsprice = node)} name="dish-opt-price" type="number" min="0.0" onChange={this.changeOptionPrice} placeholder="+ Price" />         
                            <InputGroup.Append>
                                <Button variant="outline-warning" onClick={this.resetallOptions}>reset</Button> 
                                <Button variant="outline-primary" onClick={this.addOption}>Add</Button>
                            </InputGroup.Append> 
                        </InputGroup>
                        <Form.Text className="text-muted">eg. Olives : + <CurrencySymbol/> 1, Extra Cheese : + <CurrencySymbol/> 0.5, Tomato Sauce : + <CurrencySymbol/> 1.99, Mayo : + <CurrencySymbol/> 0, etc   </Form.Text>
                    </Form.Group>
                    {/* Show Current Options here. */}
                    <h6>Options for current choice</h6>
                    <ListGroup>
                    {this.state.alloptionValues.map((option)=>{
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
                {this.allChoices &&  this.allChoices.map((choice)=>{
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
 
    renderMenuTitleForm(){
        return(
            <Form.Group controlId="formBasicEmail">
                <Form.Label><b>Menu Title</b></Form.Label>
                <Form.Control ref={node => (this.menu_title = node)} name="menu-title" type="text" value={this.menu.name} onChange={this.changeMenuTitle} placeholder="the name of this menu..." />
                <Form.Text className="text-muted">
                    eg. Dinner, Breakfast, Sunday Specials, À La Carte, etc.
                </Form.Text>
            </Form.Group>     
        );
    }

    renderMenuSubCategoriesForm(){
        // console.log(this.dish);
        return(
            <Form.Group >
            <Form.Label><b>Sub Categories</b></Form.Label>
            <InputGroup> 
                <Form.Control ref={node => (this.menu_sub_cats = node)} name="menu-sub-cats" type="text" onChange={this.changeMenuSubCat} placeholder="Menu subcatergories.." />
                <InputGroup.Append>
                    <Button variant="outline-warning" onClick={this.resetMenuSubCat}>reset</Button> 
                    <Button variant="primary" onClick={this.addMenuSubCat}>Add</Button>
                </InputGroup.Append>            
            </InputGroup>
            <Form.Text className="text-muted">
                These sub-categories can be directly applied to dishes. They will be displayed automatically in your menu. eg. Beverages, Breads, Wines, Alcoholic, Non-Alcoholic, Etc.
            </Form.Text>
                {this.renderArray(this.menu.subcategories)}
            </Form.Group> 
        );
    }

    renderMenuCategoriesForm(){
        // console.log(this.dish);
        return(
            <Form.Group>
            <Form.Label><b>Categories in Order</b></Form.Label>
            <InputGroup> 
                <Form.Control ref={node => (this.menu_cats = node)} name="menu-cats" type="text" onChange={this.changeMenuCat} placeholder="Menu catergories in Order.." />
                <InputGroup.Append>
                    <Button variant="outline-warning" onClick={this.removeMenuCat}>reset</Button> 
                    <Button variant="primary" onClick={this.addMenuCat}>Add</Button>
                </InputGroup.Append>            
            </InputGroup>
            <Form.Text className="text-muted">
                The Categories in the Menu. They will be displayed in the same order as displayed here. eg. Starters, Mains, Beverages, Misc, etc.
                </Form.Text>
                {this.renderArray(this.menu.categories)}
            </Form.Group>
        );
    }

    render(){
        return(
            <div className="container">
                <div className="col-11">
                <Form onSubmit={this.handleSubmit} method="post">
                <br/>
                    <h3><b>Menu Creator</b></h3>
                    <small>The tabme menu creation feature gives you an ability to customise your restaurant menus. Create a menu for your customers.</small>
                    <hr/>
                    
                    {this.renderMenuTitleForm()}
                    <hr/>
                    {this.renderMenuCategoriesForm()}
                    {this.renderMenuSubCategoriesForm()}
                    <hr/>
                    {this.renderDishOptionsFrom()}
                        <hr/>
                    {this.renderDishFrom()}
                    <br/>
                    <hr/>
                    {this.state.alert.show && <Alert variant={this.state.alert.variant}>{this.state.alert.msg}</Alert>}
                    {/* {this.state.alert.show && <Redirect to={this.state.alert.redirect}/>} */}
                    <Button variant="outline-success" onClick={()=>this.handleSave()}> Save </Button>&nbsp;&nbsp;<Button variant="success" onClick={this.handleSubmit}> Create New Menu</Button>
                    <hr/>
                    <div className="col-12" style={{padding:'0px'}} >
                    <h5>Update Existing Menus</h5>
                    <br/>
                    <b>{this.update_menu_name}</b> &nbsp; &nbsp; <Button variant="outline-warning" onClick={()=>this.handleUpdateMenu()}> Update</Button>  &nbsp; 
                        <br/><br/>
                        <Form.Group controlId="exampleForm.ControlSelect1">
                            <InputGroup>
                            <Button variant="outline-info" onClick={()=>this.handleSave(true)}> Edit Active Menu </Button> &nbsp;
                            <Form.Control onChange={(e)=>{this.changeSelectedMenuID(e.target.value)}} name="active_menu_id" defaultValue={'DEFAULT'} as="select">
                            <option value="DEFAULT" disabled hidden>Choose here</option>
                            {this.state.menus.length == 0 && <option value="null" disabled> No Menus </option>}
                            {this.state.menus.map((menu)=>{
                                if(this.state.restaurant.active_menu_id === menu._id){
                                    return(<option onSelect={(e)=>{console.log(e.target.value)}} key={menu._id} value={menu._id}>{menu.name} (Active Now)</option>);
                                }
                                return (<option key={menu._id} value={menu._id}>{menu.name}</option>);
                            })}
                            </Form.Control>
                            &nbsp;&nbsp;
                            <Button onClick={()=>{this.editSelectedMenu();}} variant="outline-info" > Edit </Button> 
                            </InputGroup>        
                            </Form.Group>
                       
                    </div>
                </Form>
                </div>
                <div className="col-12">
                    <div className="row">
                        <MenuImporter getMenuData={this.getMenuData}restaurant={this.state.restaurant}/>
                    <br/><br/>
                    </div>
                </div>
            </div>
        );

    }


}
const mapStateToProps = state => {
    return {
        menu : state.menu
        }
  }
const mapDispatchToProps = dispatch =>{
    return {
        setRestaurant: (restaurant) => dispatch(Action.setRestaurant(restaurant)),
        setMenu: (menu) => dispatch(Action.setMenu(menu))
    }
}


export default connect(
    mapStateToProps,
     mapDispatchToProps
)(CreateMenu);