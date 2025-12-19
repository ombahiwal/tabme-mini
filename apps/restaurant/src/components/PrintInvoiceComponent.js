/* for order_id as props.
    - fetch the order
    - display billing info, 
    - dish info,
    - User Info
    - and other IDs.
    
- Add Tabme Header (letter head) and footer
- restaurant Info from restaurant ID

  */  


 import React, {Component, useEffect, useState} from 'react';
 import {useParams, Redirect} from "react-router-dom";
 import Button from 'react-rainbow-components';
 import LoadingOverlay from 'react-loading-overlay';
 import DataService from '../services/data-service';
 import { useDispatch, useSelector } from "react-redux";
 import Cookies from 'universal-cookie';
 const cookies = new Cookies();
 const Actions  = require('../redux/actions/index');
 var QRCode = require('qrcode.react');
 
 const flag = false;
 function Process(subprop){
     const [loading, setLoading] = useState(false);
     const [qr, setQr] = useState(false);
     const id = subprop.id;  
     const user = useSelector(state => state.user);
     /*
     - Stage QR Object, 
     - Create QR art - Square with logo in between.
     <QRCode value={str}/>
 
     */
    useEffect(()=>{
    
    },[]);
    
    // Main Menu Render
    function renderCategories(){
        var subcategories;
        var subcats;
         return(
            <Card>
                
                <Accordion>
                
                {this.state.menu.categories.map((cat)=>{
                    // Search Sub Categories of this menu from dishes
                    subcategories = [];
                    var obj = this.state.menu.dishes.map((o) => {
                        if (o.category === cat && o.subcategory !=='none') {
                            subcategories.push(o.subcategory);                            
                        }
                    });
                    subcats = [...new Set(subcategories)];

                    return(<AccordionSection key={cat} label={cat}>
                    <Grid>
                    {this.state.menu.dishes.map((dish)=>{
                        if(dish.category === cat && dish.subcategory==='none'){
                            return(this.dishCardDisplay(dish));
                        }
                    })}
                    
                    {subcats.map(((subcat)=>{
                        return(
                            <div key={subcat}>
                            <br/>
                            
                                <p><b>{subcat}</b></p>
                                    {this.state.menu.dishes.map((dish)=>{
                                        if(dish.category === cat && dish.subcategory===subcat){
                                            return(
                                                this.dishCardDisplay(dish)
                                            );
                                        }
                                    })}
                            </div>
                        );
                    }))}
                   </Grid>
                    </AccordionSection>);        
                })}
             </Accordion>
            </Card>);
    }

    function renderTotal(){
        if(true){
            return(
                
                  <div className="col-12">
                  <div className="row">
                    <div className="col-4">
                        {/* <h3><FaShoppingBasket/><sup><Badge pill variant="outline-brand">{this.state.itemTotal}</Badge></sup></h3>  */}
                        <span>{renderCartDrawer()}<sup> <Badge variant="outline-brand" label="0" pill><b>{renderCartItemCount()}</b></Badge></sup></span>
                        
                    </div>
                    
                    <div className="col-4">
                        <center>
                        <Button size="x-small" variant="neutral"> <small><b><CurrencySymbol/> {renderCartTotal()}</b></small></Button>
                        </center>
                    </div>
                    <div className="col-4">
                    <center>
                        <Link to="/cart"> 
                            <Button variant="brand"><b>Proceed</b></Button>
                        </Link>
                        </center>
                    </div>
                    </div>
                    <div className="row">
                    <div className="col-12">
                        {renderCartToast()}
                    </div>
                    </div>
                  </div>
            );
        }else{
            return(
                <div>Seems like you haven't chosen any dish... </div>
            );
        }
    }

     const dispatch = useDispatch();
 
 
     return (
         <LoadingOverlay
         active={loading}
         spinner
         text='Loading...'
         >
         <div className="col-12">
           
         </div>
         </LoadingOverlay>
     );
 }
 
 
 function QRGenerator(props){
     return <Process/>
 }
 
 export default QRGenerator;
 