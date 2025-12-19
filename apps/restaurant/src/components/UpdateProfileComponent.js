import React, {useEffect, useState}from 'react';
import {Form, Image, InputGroup, Button} from 'react-bootstrap';
import {Modal} from 'react-rainbow-components';
import Snackbar from "@material-ui/core/Snackbar";
import DataService from '../services/data-service';
import Cookies from 'universal-cookie';
// import { FormControl } from '@material-ui/core';
import getFormData from 'get-form-data';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from "@material-ui/icons/Close";
import { useDispatch } from "react-redux";
import Axios from 'axios';
// import { Modal, CheckboxToggle } from "react-rainbow-components";
const ENV = require('../services/env-vars');

const cookies = new Cookies();

// const user_service_url = "http://localhost:8002/api/";
const user_service_url = ENV.API_URL+'/api/v1/us/';
// var app_url = "http://localhost:3000";
var app_url = ENV.APP_URL;
var Actions = require("../redux/actions/index");
export default function UpdateProfile(props){
    
    var [menus, setMenusArray] = React.useState([]);
    var [restaurant, setRestaurant] = React.useState(props.restaurant);
    var pickup_timings = [0, 15, 30, 45, 60];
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

    useEffect(()=>{
    setTimeout(async ()=>{
        // console.log(props.restaurant);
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
        // console.log('snackbar invoked ', msg_obj);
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

    async function handlePasswordSubmit(event){
      event.preventDefault();        
      // openModal(0);
      //action="https://user-service.tabme.info/api/gastro/update"
      // action="http://localhost:8002/api/gastro/update"

      let form = document.querySelector('#changepassword');
      let data = getFormData(form);
      // console.log(data);
      if(data['new_password1'] !== data['new_password2']){
        setOpenSnackbar({isOpen:true, msg:"Password doesnt match!"});
        return
      }
      
      try{
        var resp = await Axios.post(user_service_url+'update/pass', {data});
        if(resp.data.success){
          setOpenSnackbar({isOpen:true, msg:resp.data.response});  
          closeModal();
        }
      }catch(e){
        setOpenSnackbar({isOpen:true, msg:"Some Error Occured!"});
      }
      
    }

    async function handleUpdateSubmit(event){
        event.preventDefault();        
        // openModal(0);
        //action="https://user-service.tabme.info/api/gastro/update"
        // action="http://localhost:8002/api/gastro/update"

        let form = document.querySelector('#updateProfileForm');
        let data = getFormData(form);
        console.log(data);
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
    

return(<React.Fragment>
    <div className="container d-flex">
      <div className=" my-auto">
      <Form 
        onSubmit={handleUpdateSubmit}
        id="updateProfileForm" method="post">
       
      <div className="register-form col-12 m-1 align-items-center">
      <br/>
      <h5><b>Update Profile</b></h5>
      <hr/>
      <small>Fill the fields that you would like to be updated and press the "update" button.</small>
      <hr/>
      
          <b>Owner / Account Info</b>
          <br/>
          <br/>
       
          <InputGroup>
          <Form.Group>
                  <Form.Control name="_id" type="hidden" value={props.restaurant._id}  />
                  <Form.Text className="text-muted">
                  </Form.Text>
              </Form.Group>
              
              <Form.Group>
                  <Form.Control defaultValue={props.restaurant.fname} name="fname" type="text"  placeholder="First Name " />
                  <Form.Text className="text-muted">
                  </Form.Text>
              </Form.Group>
            
              <Form.Group>
                  <Form.Control defaultValue={props.restaurant.lname} name="lname" type="text"  placeholder="Last Name " />
                  <Form.Text className="text-muted">
                  </Form.Text>
              </Form.Group>
              </InputGroup>

              <InputGroup>
              <Form.Group controlId="formBasicEmail">
                  <Form.Control defaultValue={props.restaurant.email} name="email" type="email" placeholder="Email Address" />
                  <Form.Text className="text-muted">
                  </Form.Text>
              </Form.Group>

              <Form.Group>
                  <Form.Control defaultValue={props.restaurant.phone} name="phone" type="number"  placeholder="Phone Number " />
                  <Form.Text className="text-muted">
                  </Form.Text>
              </Form.Group>
              </InputGroup>

                <a href="#" onClick={()=>{openModal()}}><b>Change password</b></a>
                <br/>

              <hr/>
              <b>Business Info</b>
                <br/>
                <br/>
              <Form.Group>
                  <Form.Control defaultValue={props.restaurant.rname} name="rname" type="text"  placeholder="Restaurant Name " />
                  <Form.Text className="text-muted">
                  </Form.Text>
              </Form.Group>
              <Form.Group>
                  <Form.Control defaultValue={props.restaurant.bname} name="bname" type="text"  placeholder="Company or Business Name " />
                  <Form.Text className="text-muted">
                  </Form.Text>
              </Form.Group>
              <Form.Group>
                  <Form.Control defaultValue={props.restaurant.rphone} name="rphone" type="number"  placeholder="Business Phone Number "  />
                  <Form.Text className="text-muted">
                  </Form.Text>
              </Form.Group>

              <Form.Group>
                  <Form.Control defaultValue={props.restaurant.address} name="address" type="text" placeholder="Address Line, Street "  />
                  <Form.Text className="text-muted">
                  </Form.Text>
              </Form.Group>
             
              <Form.Group>
                  <Form.Control defaultValue={props.restaurant.city} name="city" type="text" placeholder="City / Town"  />
                  <Form.Text className="text-muted">
                  </Form.Text>  
              </Form.Group>
              <Form.Group>
                  <Form.Control defaultValue={props.restaurant.location} name="location" type="text" placeholder="Geolocation Coordinates" />
                  <Form.Text className="text-muted">
                  </Form.Text>  
              </Form.Group>


              <Form.Group>
                  <Form.Control defaultValue={props.restaurant.zip}  name="zip" type="text" placeholder="Postal / Zip code." />
                  <Form.Text className="text-muted">
                  </Form.Text>
              </Form.Group>   
              {restaurant.mode && <div>
              <hr/>
              <b>Payout Bank Info</b>
                <br/>
                <small>Please Fill in Your Applicable Bank Details to Receive Payouts.</small>
                <br/>
                <br/>
                <Form.Group>
                  <Form.Control  name="bank_beneficiary" type="text" placeholder="Beneficiary Name" />
                  <Form.Text className="text-muted">
                  </Form.Text>
              </Form.Group>  

              <Form.Group>
                  <Form.Control  name="bank_account_number" type="text" placeholder="IBAN or  A/c No." />
                  <Form.Text className="text-muted">
                  </Form.Text>
              </Form.Group>  
                
              <Form.Group>
                  <Form.Control  name="bank_code" type="text" placeholder="Sort, Branch, IFSC Code (Optional)" />
                  <Form.Text className="text-muted">
                  </Form.Text>
              </Form.Group>   
              </div>}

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
                      <h4><b>Change Profile Password</b></h4>
                      <b>
                         <br/>
                          </b>
                          <Form id="changepassword"
                          onSubmit={handlePasswordSubmit} method="post">
                          <Form.Group>
                            <Form.Control name="r_id" type="hidden" value={props.restaurant._id}/>
                            <Form.Control name="type" type="hidden" value={"restaurant"}/>
                            <Form.Text className="text-muted">
                            Current Password
                              </Form.Text> 
                              <Form.Control name="old_password" type="password" placeholder="Enter Old Password" />
                              <Form.Text className="text-muted">
                              New Password
                              </Form.Text>  
                              <Form.Control name="new_password1" type="password" placeholder="Enter New Password" />
                              <Form.Text className="text-muted">
                              Confirm New Password
                              </Form.Text> 
                              <Form.Control name="new_password2" type="password" placeholder="Confirm New Password" />
                          </Form.Group>
                              <div style={{float:'right'}}><Button type="submit" onClick={handlePasswordSubmit} variant="success">Confirm</Button></div> 
                            </Form>
                          </div>
                          </div>
                          </div>
                    </Modal>
                          
                          </div>
                          <div style={{float:'right'}}>  
                            <Button variant="danger" onClick={handleUpdateSubmit}>
                                Update
                            </Button>
                            <br/>
                          </div>
      </div>
      </Form>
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