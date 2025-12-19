 import React, {Component, useEffect, useState} from 'react';
 import LoadingOverlay from 'react-loading-overlay';
 import AuthService from '../services/auth.service';
 import DataService from '../services/data-service';
 import {Alert} from 'react-bootstrap';
 import {Input, Button} from '@material-ui/core';
 import { useDispatch, useSelector } from "react-redux";
 import Cookies from 'universal-cookie';
 const cookies = new Cookies();
 const Actions  = require('../redux/actions/index');
 const ENV = require('../services/env-vars');
 const flag = false;
 function Process(subprop){
     const [loading, setLoading] = useState(false);
     const [restaurant, setRestaurant] = useState(cookies.get('gastro'));
     const [download, setDownload] = useState({open:false, url:""});
     const [vcode, setVCode] = useState(0);
     const [alertVCode, setAlertVCode] = useState({open:false, msg:"", variant:""});
     const [alert, setAlert] = useState({open:false, msg:"", variant:""});
     const id = subprop.id;  
     const user = useSelector(state => state.user);
    useEffect(()=>{
    
    },[]);
    
    function onchangeVcode(e){
        setVCode(e.target.value);
        console.log(vcode);
    }

    async function sendVCode(){
        // {id as gastro_id}
        await AuthService.sendVCode({id:restaurant._id, email:restaurant.email}).then((data, err)=>{
            if(!err){
                if(data.data.success){
                    setAlertVCode({open:true, variant:"success", msg:data.data.msg + ". Please Check your E-mail."});
                }else{
                    setAlertVCode({open:true, variant:"danger", msg:"Some Error Occured! Please try again later."});
                }
            }else{
                setAlertVCode({open:true, variant:"danger", msg:"Some Error Occured! Please try again later."});
            }
        });
        setTimeout(()=>{
            setAlertVCode({open:false, variant:"danger", msg:"Some Error Occured! Please try again later."});
        }, 30000);
    }

     async function checkVCode(vcode){
         return AuthService.checkVCode({id:restaurant._id, vcode:vcode}).then((data, err)=>{
             
            if(!err){
                if(data.data.success){

                    var vcode_id = data.data.vcode_id;
                    
                    DataService.getCoronaList({vcode_id:vcode_id, gastro:restaurant._id}).then((cl, err)=>{
                        
                        if(!err){
                            if(cl.data.success){
                                setAlert({open:true, variant:"success", msg:data.data.msg});
                                setDownload({open:true, url:`${ENV.CDN_URL}/coronalist/${vcode_id}.csv`})
                            }else{
                                setAlert({open:true, variant:"danger", msg:"Invalid Code, Please Try Again!"});
                            }
                                
                        }else{
                            setAlert({open:true, variant:"danger", msg:"Invalid Code, Please Try Again!"});
                        }
                    });
                    

                }else{
                    setAlert({open:true, variant:"danger", msg:"Invalid Code, Please Try Again!"});
                   
                }

            }else{
                setAlert({open:true, variant:"danger", msg:"Some Error Occured, please try again later."});
            }
        });
    }

   async function handleSubmit(){
        // {gastro: restaurant._id}
        if(parseInt(vcode) <= 0 || parseInt(vcode) > 999999){
            return;
        }

        checkVCode(vcode);
        
    }
    


    const dispatch = useDispatch();
     return (
         <LoadingOverlay
         active={loading}
         spinner
         text='Loading...'
         >
         <div className="col-12">
             <div className="row">
                 <div className="colsm-12 col-lg-4">
                 
                 <br/>
                 <h4><b>Corona List</b></h4> 
                <p>
                <small>This feature provides you a list of the customers<br/> that visited your restaurant, in case of an outbreak. <br/> It is protected by a passcode to secure your customers' data. </small>
                </p>
                 </div>
             </div>

            <div className="row">
                <div className="col-sm-12 col-lg-4 m-1">
                
                    <br/>
                    <Input onChange={onchangeVcode} type="text" placeholder="Verfication Code"/> <Button onClick={()=>{sendVCode();}} variant="outlined" >get code</Button>
                    <br/>
                    <small>six digit code.</small>
                    {alertVCode.open && <Alert variant={alertVCode.variant} ><b>{alertVCode.msg}</b></Alert>}
                    <br/>
                    {alert.open && <Alert variant={alert.variant} ><b>{alert.msg}</b></Alert>}
                    {download.open && <a href={download.url} target="_blank"><Button variant="contained" color="primary">Download Corona List</Button></a>}
                    {!download.open && <Button variant="contained" color="secondary" onClick={()=>{handleSubmit();}}><b>Submit</b></Button>}
                    <br/>

                </div>
            </div>

         </div>
         </LoadingOverlay>
     );
 }
 
 
 function CoronaList(props){
     return <Process/>
 }
 
 export default CoronaList;
 