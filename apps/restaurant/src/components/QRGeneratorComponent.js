import React, { useEffect, useState} from 'react';
// import {useParams, Redirect} from "react-router-dom";
import LoadingOverlay from 'react-loading-overlay';
import DataService from '../services/data-service';
// import AuthService from '../services/auth.service';
import { useDispatch} from "react-redux";
import Cookies from 'universal-cookie';
import { Input, Button } from '@material-ui/core';
// import {Alert} from 'react-bootstrap';
import QRCodeSyncReader from './QRSyncComponent';
import {TextField } from '@material-ui/core';
import { Table, TableBody, TableRow, TableCell } from '@material-ui/core';

import { saveAs } from 'file-saver';
import JSZip from 'jszip';

// import { camelCase } from 'camel-case';
var QR_SIZE = 740;
const cookies = new Cookies();
const Actions  = require('../redux/actions/index');
var QRCode = require('qrcode.react');
// var app_url = "http://localhost:3000";
const ENV = require('../services/env-vars');
var app_url = ENV.APP_QR_URL;
const flag = false;
function Process(subprop){
    const [loading, setLoading] = useState(false);
    const [qr, setQr] = useState(false);
    const [qr_custom, setQrCustom] = useState(false);
    const [qr_custom_label, setQrCustomLabel] = useState("");
    // const id = subprop.id;  
    const [alias, setAlias] = useState(false);
    const [showSync, setShowSync] = useState(false);
    const [allQrs, setAllQrs] = useState([]);
    const [aliasAlert, setAliasAlert] = useState({open:false, msg:"", variant:"danger"});
    const [restaurant, setRestaurant] = useState(cookies.get('gastro'));
    const [tableNum, setTableNum] = useState(0);
    const [qr_size_hidden, setQRSizeHidden] = useState(740);
    const [qrIds, setQrIds] = useState([]);

    var table_number_input = 0;
    var qrid = "";
    var aliastext;
    if(tableNum === 0){
        aliastext = restaurant.alias;
    }else{
       aliastext = restaurant.alias+'-'+tableNum;
    };
    
    var QRObject;

    function renderQR() {
        // Render the QR code on the canvas
        return (
          <div>
            <canvas id={qr._id} width="700" height="700"></canvas>
            <QRCode id={'hidden' + qr._id} size={420} value={`${app_url}/${qr._id}`} style={{ display: 'none' }} />
          </div>
        );
      }
    async function updateQRCode(qr, qr_update_params){
        
        var QR = new Object(qr);
        QR.table_number = qr_update_params.table_number;
        // QR.label = qr_update_params.label;    

            if(qr_update_params.table_number === 0){
                QR.alias = restaurant.alias;
            }else if(qr_update_params.table_number > 0){
                QR.alias = restaurant.alias+"-"+qr_update_params.table_number;
            }

        await DataService.updateQRCode(QR).then((qr_new, err)=>{
            if(!err){
    
                console.log(qr)
                if(qr_new.data.success){
                    console.log('QR data updated', qr);
                    showAllQrs();
                }else{
                }
            }
        });
      }

        // update individual qr code.
    const handleQRButtonClick = (qr) => {
                const form = document.getElementById(qr._id+'form');
                console.log(form);
                var tableNumber = form.elements.table_number.value;
                console.log('Table Number:', tableNumber);
                updateQRCode(qr, {table_number:form.elements.table_number.value})
                // Perform additional logic or actions with the form data here
            };


    const handleQRSubmit = async ()=>{
        if(restaurant.alias === ""){
            setAliasAlert({open:true, variant:"danger", msg:"Please set Alias before creating your QR Code."})
            return null
        }

        QRObject = new Object({});
        QRObject.table_number = tableNum;
        QRObject.gastro = restaurant._id;
        // QRObject.label = 'Table';
        if(tableNum === 0){
            QRObject.alias = restaurant.alias;
        }else{
            QRObject.alias = restaurant.alias+"-"+tableNum;
        }
        QRObject.gastro_url = "";
        // Create QR
        console.log(QRObject, restaurant);
        var newQRRequest = await DataService.createQR(QRObject).then((qr, err)=>{
            console.log(qr.data.qr);
            if(!err){
                qrid = qr.data.qr._id;
                setQr(qr.data.qr);
                setTimeout(() => {
                    setQr(null);
                }, 5000);
                // removed
                // generateCanvas(qr.data.qr);
            }
            
        });
    }

    function onChangeTableNum(e){
        if(e.target.value>0 && e.target.value < 1000){
            table_number_input = parseInt(e.target.value, 10);
            setTableNum(parseInt(e.target.value, 10));
        }else{
            table_number_input  = 0;
            setTableNum(0);
        }
    }

    function showAllQrs() {
        // Fetch all QR codes for a restaurant
        var qrIds = new Array();
        DataService.getAllQRs({ gastro: restaurant._id }).then((qrs, err) => { 
          if (!err && qrs.data.success) {
            setAllQrs(qrs.data.qrs);
            console.log(qrs.data.qrs);
          }
        });
      }

    function showSyncComponent(){
        if(showSync){
            setShowSync(false);
        }else{
            setShowSync(true);
        }
    }

    function generateCanvas(qr) {
        // Generate the canvas for the QR code
        
        var c1 = document.getElementById(qr._id);
        var ctx1 = c1.getContext('2d');
        
        var img = new Image();
        img.src = '/VV30.svg';
        img.onload = () => {
          var qr_size = QR_SIZE;
          var qr_offset = 30
          c1.height = img.height;
          c1.width = img.width;
          ctx1.beginPath();
          ctx1.lineWidth = '2';
          var c = document.getElementById('hidden' + qr._id);
          console.log(c);
          ctx1.drawImage(img, 0, 0);
          ctx1.fillStyle = 'white';
          ctx1.rect(200, 200, 800, 800);
          // ctx1.rect(180,180, 840, 840);
          ctx1.fill();
          ctx1.drawImage(c, (img.width - qr_size) / 2, (img.height - qr_size) / 2);
          ctx1.font = "16px Courier"; 
          ctx1.fillStyle="darkgrey";
          ctx1.fillText(qr._id.slice(18, 24).toUpperCase(), 200, img.height - 180);
          ctx1.beginPath();
          ctx1.arc(img.width - 120, 120, 30, 0, 2 * Math.PI, false);
          ctx1.fillStyle = 'white';
          ctx1.fill();
      
        };
      }

    function generateCanvasCustom(qr){
          
        var c1 = document.getElementById(qr._id);
        var ctx1 = c1.getContext('2d');
        
        var img = new Image();
        img.src = '/VV30.svg';
        img.onload = () => {
          var qr_size = QR_SIZE;
          var qr_offset = 30
          c1.height = img.height;
          c1.width = img.width;
          ctx1.beginPath();
          ctx1.lineWidth = '2';
          var c = document.getElementById('hidden' + qr._id);
          console.log(c);
          ctx1.drawImage(img, 0, 0);
          ctx1.fillStyle = 'white';
          ctx1.rect(200, 200, 800, 800);
          // ctx1.rect(180,180, 840, 840);
          ctx1.fill();
          ctx1.drawImage(c, (img.width - qr_size) / 2, (img.height - qr_size) / 2);
          ctx1.font = "16px Courier"; 
          ctx1.fillStyle="darkgrey";
          ctx1.fillText(qr._id.slice(18, 24).toUpperCase(), 200, img.height - 180);
          ctx1.beginPath();
          ctx1.arc(img.width - 120, 120, 30, 0, 2 * Math.PI, false);
          ctx1.fillStyle = 'white';
          ctx1.fill();
      
        };
            
    }
    async function downloadSingleQr(qr_id){
        // Download single qr code.
        const zip = new JSZip();
          const qrId = qr_id;
          const qrCanvas = document.getElementById(qrId);
          const qrDataURL = qrCanvas.toDataURL('image/png');
          const base64Response = qrDataURL.replace(/^data:image\/(png|jpg);base64,/, '');
          zip.file(`qr_${qrId}.png`, base64Response, { base64: true });
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        saveAs(zipBlob, 'qr_code_'+qr_id+'.zip');
    }
    async function downloadAllQrs() {
        // Download all generated QR codes as a zip file
        const zip = new JSZip();
    
        for (let i = 0; i < allQrs.length; i++) {
          const qrId = allQrs[i]._id;
          const qrCanvas = document.getElementById(qrId);
          const qrDataURL = qrCanvas.toDataURL('image/png');
          const base64Response = qrDataURL.replace(/^data:image\/(png|jpg);base64,/, '');
          zip.file(`qr_${qrId}.png`, base64Response, { base64: true });
        }
    
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        saveAs(zipBlob, 'qr_codes.zip');
      }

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

    // CUSTOM LABEL     
    function onChangeCustomLabel(e){
        // max 50 characters
        if(e.target.value.length <= 50){
            setQrCustomLabel(e.target.value.replace(/[^a-zA-Z0-9\s]/g, ""));
        }
    }


   async function handleCustomQRSubmit(){
        // Create custom labeled QR
        if(qr_custom_label.length <=0)
            return null

        if(restaurant.alias === ""){
            setAliasAlert({open:true, variant:"danger", msg:"Please set Alias before creating your QR Code."})
            return null
        }

        QRObject = new Object({});
        QRObject.table_number = -4;
        QRObject.gastro = restaurant._id;
        QRObject.label = qr_custom_label;
        QRObject.alias = restaurant.alias+"-"+(qr_custom_label.toLowerCase().replace(/\s/g , "-"));
        QRObject.gastro_url = "";
        // Create QR
        console.log(QRObject, restaurant);
        var newQRRequest = await DataService.createQR(QRObject).then((qr, err)=>{
            var qrs = [];
            console.log(qr.data.qr);
            if(!err){
                qrid = qr.data.qr._id;
                setQrCustom(qr.data.qr);
                generateCanvasCustom(qr.data.qr);
                qrs.push(qr.data.qr);
            }
            
            // setAllQrs(qrs);
        });
    }

    function renderQRCustom() {
        // Render the QR code on the canvas
        return (
          <div>
            <canvas id={qr_custom._id} width="700" height="700"></canvas>
            <QRCode id={'hidden' + qr._id} size={qr_size_hidden} value={`${app_url}/${qr_custom._id}`} style={{ display: 'none' }} />
          </div>
        );
      }

   useEffect(()=>{
    if(window.innerHeight < 900){
        setQRSizeHidden(370);
    }
    if(allQrs)
    allQrs.map((qr)=>{
        generateCanvas(qr)
        });

   },[allQrs, qr]);

    const dispatch = useDispatch();

    return (
        <LoadingOverlay
        active={loading}
        spinner
        text='Loading...'
        >
        <div className="col-12">
            <div className="row">
                <div className="col-sm-6 col-lg-4">
                {/* <h4><b>QR Code / NFC Management </b></h4> */}
{restaurant.mode &&
                <div className="loading-div">
                   {qr && <code>New QR generated! </code>}
                    <h5><b>QR Alias - "/{aliastext}"</b></h5>
                    <h5><b>Table No. {tableNum}</b></h5>
                    <small>
                    <p>Enter a table number,<br/>It can be a whole number<br/>in range 0 - 999.</p>
                        </small>
                        <br/>
                    <Input type="text" name="table_num" onChange={onChangeTableNum} placeholder="Enter Table Number.."/><br/>
                    <br/>
                    <Button onClick={()=>{handleQRSubmit()}} variant="outlined" color="primary" >Generate QR</Button>
                    <br/>
                <hr/>
                <br/>
                </div>}

                <hr/>
                <h5><b>Sync</b></h5>
                <small>Update your NFC/QR Code by scanning <br/>or entering the nfc/qrcode id.</small>
                <br/><br/>
                    <Button size="small" onClick={showSyncComponent} variant="outlined" color="primary">Scan & Sync</Button>
                {showSync && <QRCodeSyncReader/>}
                <br/>
                <hr/>
                </div>    

                <div className="col-sm-6 col-lg-6">
                <h4>Your QR Codes</h4>
                <br/>
                <Button size="small" onClick={showAllQrs} variant="outlined" color="primary">show / reload</Button>
                <br/><br/>
                {allQrs.length > 0 &&  <Button size="small" onClick={downloadAllQrs} variant="outlined" color="primary"> Download All</Button>}
                <br/><br/>
                <Table>
                 <TableBody>
                {allQrs && allQrs.map((qr) => {
                  const qrvalue = `${app_url}/${qr._id}`;
                  
                  return (
                    <TableRow key={qr._id}>
                      <TableCell>
                        <h5>Edit Data</h5>
                        <small>Last updated<br/>{new Date(qr.updatedAt).toLocaleString()}<br/></small>
                        <br/>
                        <form id={qr._id+'form'}>
                          <TextField
                            name="table_number"
                            label="Table"                            
                            variant="outlined"
                            margin="dense"
                            type="text"
                            defaultValue={qr.table_number}
                          /> 
                        </form>

                        <Button onClick={() => handleQRButtonClick(qr)} variant="contained" color="primary">Update</Button>
                        <br/><br/>
                        <Button onClick={()=>downloadSingleQr(qr._id)} size='small'variant='outlined' color="primary">Download</Button>
                      </TableCell>
                      <TableCell>
                        <canvas id={qr._id} ></canvas>
                      </TableCell>
                      <TableCell>
                        <QRCode id={'hidden' + qr._id} size={qr_size_hidden}value={qrvalue} style={{ display: 'none' }} />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>           
                </div>
              <div style={{float:'right'}}className="col-sm-6 col-lg-4">
         
                 </div>

            </div>
        </div>


        </LoadingOverlay>
    );
}


function QRGenerator(props){
    return <Process restaurant={props.restaurant}/>
}

export default QRGenerator;
