import React, { useEffect, useState } from 'react';
import LoadingOverlay from 'react-loading-overlay';
import DataService from '../services/data-service';
import { Input, Button, TextField } from '@material-ui/core';
import { Table, TableBody, TableRow, TableCell } from '@material-ui/core';

import { saveAs } from 'file-saver';
import JSZip from 'jszip';
import QRCode from 'qrcode.react';
const ENV = require('../services/env-vars');
const app_url = ENV.APP_QR_URL;
const QR_SIZE = 740;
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
    ctx1.drawImage(img, 0, 0);
    ctx1.fillStyle = 'white';
    ctx1.rect(200, 200, 800, 800);
    // ctx1.rect(180,180, 840, 840);
    ctx1.fill();
    ctx1.drawImage(c, (img.width - qr_size) / 2, (img.height - qr_size) / 2);

    // rectangle right
    // Set the corner radius
    const cornerRadius = 22;

    // Set the rectangle dimensions
    const width = 150;
    const height = 150;
    const x = c1.width - width ;
    const y = 0;
    ctx1.beginPath();
    ctx1.moveTo(x + cornerRadius, y);
    ctx1.lineTo(x + width, y);
    // ctx1.arcTo(x + width, y, x + width, y + cornerRadius, cornerRadius);
    ctx1.lineTo(x + width, y + height);
    // ctx1.arcTo(x + width, y + height, x + width - cornerRadius, y + height, cornerRadius);
    ctx1.lineTo(x + cornerRadius, y + height);
    ctx1.arcTo(x, y + height, x, y + height - cornerRadius, cornerRadius);
    ctx1.lineTo(x, y);
    // ctx1.arcTo(x, y, x + cornerRadius, y, cornerRadius);
    ctx1.closePath();

    // Set the desired fill and stroke style
    ctx1.fillStyle = 'white';
    ctx1.strokeStyle = 'white';

    // Fill and stroke the rounded rectangle
    ctx1.fill();
    ctx1.stroke();
    // add table number if present 
    if(qr.table_number && qr.table_number > 0){
     // Set the font style for the text
     ctx1.font = 'bold 80px Poppins';
     ctx1.fillStyle = 'black';

     // Calculate the center position for the text
     const text = qr.table_number;
     const textWidth = ctx1.measureText(text).width;
     const textHeight = ctx1.measureText('M').width; // Approximate height of capital M
     const textX = x + (width - textWidth) / 2;
     var textY = y + (height + textHeight) / 2 ;
     textY -= 10;
     // Draw the text in the center
     ctx1.fillText(text, textX, textY);
    }
    // add ID
    ctx1.font = "16px Courier"; 
    ctx1.fillStyle="darkgrey";
    ctx1.fillText(qr._id.slice(18, 24).toUpperCase(), 200, img.height - 180);
    ctx1.beginPath();
    // ctx1.arc(img.width - 120, 120, 30, 0, 2 * Math.PI, false);
    ctx1.fillStyle = 'white';
    ctx1.fill();

  };
}

function Process({ id }) {
  const [loading, setLoading] = useState(false);
  const [qr, setQr] = useState(false);
  const [allQrs, setAllQrs] = useState([]);
  const [restaurant, setRestaurant] = useState({ _id: '' });
  const [tableNum, setTableNum] = useState(0);
  const [qr_id, setQrId] = useState(null);
  const [tableNumStart, setTableNumStart] = useState(0);
  const [tableNumEnd, setTableNumEnd] = useState(0);
  const [qrIds, setQrIds] = useState([]);
  const [selectedQR, setSelectedQR] = useState(null);
  const [editedQR, setEditedQR] = useState(qr);
  const [restaurant_id, setRestaurantId] = useState(null);
  const [qr_size_hidden, setQRSizeHidden] = useState(740);
 
 
  // update individual qr code.
  async function updateQRCode(qr, qr_update_params){
      
    var QR = new Object(qr);
    QR.table_number = qr_update_params.table_number;
    QR.label = qr_update_params.label;    
    if(qr_update_params.table_number === 0){
      QR.alias = restaurant.alias;
    }else{
        QR.alias = restaurant.alias+"-"+qr_update_params.table_number;
    }
    // label is set
    if(qr_update_params.label){
      QR.table_number = -4;
      QR.alias = restaurant.alias+"-"+(qr_update_params.label.toLowerCase().replace(/\s/g , "-"));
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
            var label = form.elements.label.value;
            console.log('Table Number:', tableNumber);
            console.log('Label:', label);
            updateQRCode(qr, {table_number:form.elements.table_number.value, 
              label:form.elements.label.value,
              gastro: form.elements.gastro.value
            });
            // Perform additional logic or actions with the form data here
      };



  function renderQR() {
    // Render the QR code on the canvas
    return (
      <div>
        <canvas id={qr._id} width="700" height="700"></canvas>
        <QRCode id={'hidden' + qr._id} size={420} value={`${app_url}/${qr._id}`} style={{ display: 'none' }} />
      </div>
    );
  }

  async function handleQRSubmit() {
    // Handle the submission of a single QR code generation
    const QRObject = {
      table_number: tableNum,
      gastro: restaurant._id,
      alias: '',
      gastro_url: '',
    };
    console.log(QRObject);
    await DataService.createQR(QRObject).then((qr, err) => {
      console.log(qr.data.qr);
      if (!err) {
        const generatedQrId = qr.data.qr._id;
        setQr(qr.data.qr);
        generateCanvas(qr.data.qr);
        setQrId(generatedQrId);
      }
    });
  }

  async function handleQRSubmitRange() {
    // Handle the submission of QR code range generation
    const form = document.getElementById('restaurant_id_bulk_form');
    var restaurant_id_bulk = form.elements.restaurant_id_bulk.value;
    
    setLoading(true);
    setAllQrs([]);
    const qrIds = [];
    const qrs = [];
    for (let i = tableNumStart; i <= tableNumEnd; i++) {
      const QRObject = {
        table_number: i,
        gastro: restaurant_id_bulk ? restaurant_id_bulk : "",
        alias: '',
        gastro_url: '',
      };
      const qr = await DataService.createQR(QRObject).then((response) => response.data.qr);
      qrIds.push(qr._id);
      qrs.push(qr);
    }
    setQrIds(qrIds);
    setAllQrs(qrs);

    qrs.forEach((qr) => {
      generateCanvas(qr);
    });

    setLoading(false);
  }

  function onChangeTableNumStart(e) {
    // Handle the change in the starting table number for QR code range generation
    const value = parseInt(e.target.value, 10) || 0;
    setTableNumStart(value);
  }

  function onChangeTableNumEnd(e) {
    // Handle the change in the ending table number for QR code range generation
    const value = parseInt(e.target.value, 10) || 0;
    setTableNumEnd(value);
  }

  async function downloadAllQrs() {
    // Download all generated QR codes as a zip file
    const zip = new JSZip();

    for (let i = 0; i < qrIds.length; i++) {
      const qrId = qrIds[i];
      const qrCanvas = document.getElementById(qrId);
      const qrDataURL = qrCanvas.toDataURL('image/png');
      const base64Response = qrDataURL.replace(/^data:image\/(png|jpg);base64,/, '');
      zip.file(`qr_${qrId}.png`, base64Response, { base64: true });
    }

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    saveAs(zipBlob, 'qr_codes.zip');
  }

  function onChangeTableNum(e) {
    // Handle the change in the table number for single QR code generation
    const value = parseInt(e.target.value, 10) || 0;
    setTableNum(value);
  }

  function onChangeRID(e) {
    // Handle the change in the restaurant ID
    setRestaurant({ _id: e.target.value });
  }

  function showAllQrs() {
    // Fetch all QR codes for a restaurant
    DataService.getAllQRs({ gastro: restaurant._id }).then((qrs, err) => {
      console.log(qrs.data.qrs);
      if (!err && qrs.data.success) {
        setAllQrs(qrs.data.qrs);
        console.log(qrs.data.qrs);
      }
    });
  }

  useEffect(() => {
    if(window.innerHeight < 900){
      setQRSizeHidden(370);
    }
    // Generate canvas for all QR codes
    allQrs.forEach((qr) => {
      generateCanvas(qr);
    });
  }, [allQrs]);

  return (
    <LoadingOverlay active={loading} spinner text="Loading...">
      <div className="col-12">
        <div className="row">
          {/* <div className="col-sm-4">
            <div className="loading-div">
              <br />
              <h4>
                <b>QR Generator</b>
              </h4>
              <br />
              {qr && renderQR()}

              <hr />
              <hr />
              <br />
              <h5>
                <b>Table No. {tableNum}</b>
              </h5>
              <br />
              <p>
                Enter a Table Identifier, it can be a whole number. <br />
                eg. 1, 3, 43, 19 etc.
              </p>

              <Input type="text" name="table_num" onChange={onChangeTableNum} placeholder="Enter Table Number.." />
              <br />
              <Input type="text" name="table_num" onChange={onChangeRID} value={restaurant._id} placeholder="Enter Restaurant ID.." />
              <br />
              <br />
              <Button onClick={handleQRSubmit} variant="outlined" color="primary">
                Generate QR
              </Button>
            </div>

            <br />
            <hr />
          </div> */}

          <div className="col-sm-12">
            <br />
            <br />
            <br />
            <h4>Fetch Restaurant QR Codes</h4>
            <br />
            <Input type="text" name="table_num" onChange={onChangeRID} value={restaurant._id} placeholder="Enter Restaurant ID.." />
            <br />
            <br />
            <Button size="small" onClick={showAllQrs} variant="outlined" color="primary">
              show / reload
            </Button>
            <br />
            <br />
            <h5>
              <b>Table Number Range: {tableNumStart} - {tableNumEnd}</b>
            </h5>
            <br />
            <p>
              Enter a Start and End Table Number.
            </p>

            <Input type="number" min="-2" name="table_num_start" onChange={onChangeTableNumStart} placeholder="Enter Start Table Number.." />
            <br />
            <Input type="number" max="1000" name="table_num_end" onChange={onChangeTableNumEnd} placeholder="Enter End Table Number.." />
            <br/>
              <form id="restaurant_id_bulk_form">
                <Input type="text" name="restaurant_id_bulk" placeholder="Restaurant ID" />
              </form>
            <br />
            <Button onClick={handleQRSubmitRange} variant="outlined" color="primary">
              Generate QR Codes
            </Button>
            <Button size="small" onClick={downloadAllQrs} variant="outlined" color="primary">
              Download All
            </Button>
            <br />
            <Table>
              <TableBody>
                {allQrs.map((qr) => {
                  const qrvalue = `${app_url}/${qr._id}`;
                  
                  return (
                    <TableRow key={qr._id}>
                      <TableCell>
                        <h5>Edit Data</h5>
                        URL <code><a href={app_url+"/"+qr._id}>{app_url+"/"+qr._id}</a></code>
                        <pre>{JSON.stringify(qr, null, 2)}</pre>

                        <form id={qr._id+'form'}>
                          <TextField
                            name="table_number"
                            label="Table Number"                            
                            variant="outlined"
                            margin="dense"
                            type="text"
                            defaultValue={qr.table_number}
                          /> <br/>or<br/> 
                           <TextField
                            name="label"
                            label="Label"                            
                            variant="outlined"
                            margin="dense"
                            type="text"
                            defaultValue={qr.label}
                          /><br/>            
                           <TextField
                            name="gastro"
                            label="Restaurant ID"                            
                            variant="outlined"
                            margin="dense"
                            type="text"
                            defaultValue={qr.gastro}
                          />                       

                          {/* Add more input fields for other parameters as needed */}
                        </form>

                        <Button onClick={() => handleQRButtonClick(qr)} variant="contained" color="primary">Update</Button>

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

            <br/>
            <div id="new_qrs"></div>
          </div>
        </div>
      </div>
    </LoadingOverlay>
  );
}

function QRGeneratorAdmin(props) {
  return <Process restaurant={props.restaurant} />;
}

export default QRGeneratorAdmin;
