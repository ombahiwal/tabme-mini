import React, {Component, useEffect, useState} from 'react';
// import {useParams, Redirect} from "react-router-dom";
// import LoadingOverlay from 'react-loading-overlay';
// import DataService from '../services/data-service';
import AuthService from '../services/auth.service';
// import { useDispatch, useSelector } from "react-redux";
import Cookies from 'universal-cookie';
import { Input, Button } from '@material-ui/core';
import {Alert} from 'react-bootstrap';
// import QRCodeSyncReader from './QRSyncComponent';
// import { camelCase } from 'camel-case';
import Grid from "@material-ui/core/Grid";
const cookies = new Cookies();
const SetAlias = props =>{
    const [aliasAlert, setAliasAlert] = useState({open:false, msg:"", variant:"danger"});
    const [restaurant, setRestaurant] = useState(cookies.get('gastro'));
    const [alias, setAlias] = useState(restaurant.alias);
    
    // Attaching our method to the String Object
    const cleanup = function(str) {
        return str.toLowerCase().replace(/[^a-zA-Z0-9]+/g, "-");
        }

    function onChangeAlias(e){
        if(e.target.value !== "" && e.target.value.length < 8 ){
            setAlias(cleanup(e.target.value));
        }else{
            setAlias(restaurant.alias);
        }        
    } 

    async function setQRAlias(){
        if(!alias){
            setAlias(restaurant.alias);
            return null
        }
        
    
       await  AuthService.updateQRAlias({gastro:restaurant._id, alias:alias}).then((response, err)=>{
    
        if(!err){
            if(response.data.success){
                var r = restaurant;
                r.alias = alias;
                cookies.remove('gastro', {path:'/'});
                setRestaurant(r);
                cookies.set('gastro', r, {path:'/'});
                setAliasAlert({open:true, msg:response.data.msg, variant:"success"});
            }else{
                setAliasAlert({open:true, msg:response.data.msg, variant:"warning"});
            }
    
        }else{
            setAliasAlert({open:true, msg:"Some Error Occured!", variant:"danger"});
        }
       });
    
        // Get Alias string,
        // send to backend with gastro_id.
        // Check restaurants with alias present
    }
    
    return(
        <div>
            <Grid item xs={4} md={4} lg={6}>
                <br/>
                <h1>
                    <b>/{alias}</b>
                </h1>
                <h6><b>Set Unique Alias</b></h6>
                <small>An alias will redirect the tabme users to your restaurant page. <br/>This Action will update your QR code Alias.<br/>
                <b>Be Careful!</b> The QR codes with previous <br/>
                aliases will be <b>Removed.</b><br/> 
                Max. 7 chars with no spaces <br/> and no special chars are accepted.
                </small><br/>
                <><br/><b>New Alias : {alias}</b><br/><Input type="text" onChange={onChangeAlias} value={alias}/></>
                {aliasAlert.open && <Alert style={{maxWidth:'350px'}} variant={aliasAlert.variant}><b>{aliasAlert.msg}</b></Alert>}
                <br/><br/>
                    <Button onClick={()=>setQRAlias()} variant="outlined" color="secondary" size="small">Set Alias</Button>       
                <br/>
                <hr/>
            </Grid>

            
        </div>
    );
}


export default SetAlias;