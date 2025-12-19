import React, { Component } from 'react';
import QrReader from 'react-qr-reader';
import {Redirect} from 'react-router-dom';
import {Alert} from 'react-bootstrap';
import {Button, Input} from '@material-ui/core';
import Cookies from 'universal-cookie';
import DataService from '../services/data-service';
// var app_url = "http://localhost:3000";
// const ENV = require('../services/env-vars');
// var app_url = ENV.APP_URL;
const cookies = new Cookies();
class QRCodeSyncReader extends Component {

    constructor(props){
        super(props);
    this.state = { result: "",
        msg: 'looking for a tabme QR...',
        redirect:false,
        appurl:/qr.tabme.io/,
        qr_id:"",
        found:false, 
        restaurant:cookies.get('gastro'),
        table_number:0,
        alert:{open:false, msg:"", variant:"danger"}
      }
      this.onChangeQRID = this.onChangeQRID.bind(this);
      this.onChangeTableNum = this.onChangeTableNum.bind(this);
      this.handleScan = this.handleScan.bind(this);
      this.get_qr_id_values = this.get_qr_id_values.bind(this);
      this.handleError = this.handleError.bind(this);
      this.updateQRCode = this.updateQRCode.bind(this);
    }    
 
 
  table_number_input=0;
  onChangeTableNum(e){
      
    if(e.target.value>0){
        this.setState({table_number:parseInt(e.target.value, 10)});
    }else{
        this.setState({table_number:0});
    }
  }   

  onChangeQRID(e){
    this.setState({qr_id:e.target.value});
  }

  handleScan = data => {    
    
    if (this.state.appurl.test(data)) {
    if(this.state.found){
        this.setState({
            result: data.replace(/(.+\w\/)(.+)/,"/$2"),
            msg: "QR Found! ",
            qr_id:data.replace(/(.+\w\/)(.+)/,"/$2").substr(1)
          });
          console.log(this.state);
    }else{

        this.setState({
            result: data.replace(/(.+\w\/)(.+)/,"/$2"),
            msg: "QR Found! ",
            found:true,
            qr_id:data.replace(/(.+\w\/)(.+)/,"/$2").substr(1)
          });
    }
     
      // Do something with data.
    }else{

      this.setState({
        result:"",
        msg:"Looking for a tabme QR..."
      });
    }
  }

  get_qr_id_values(){
    if(this.state.found)  
    return this.state.qr_id;
  }

  handleError = err => {
    console.error(err)
  }

  async updateQRCode(){
      
    var QR = new Object({});
    QR.table_number = this.state.table_number;
    QR._id = this.state.qr_id;
    QR.gastro = this.state.restaurant._id;
    if(this.state.table_number === 0){
      QR.alias = this.state.restaurant.alias;
    }else{
        QR.alias = this.state.restaurant.alias+"-"+this.state.table_number;
    }
    QR.alias = this.state.restaurant.alias
    await DataService.updateQRCode(QR).then((qr, err)=>{
        if(!err){

            console.log(qr)
            if(qr.data.success){
                this.setState({alert:{open:true, msg:qr.data.msg, variant:"success"}});
            }else{
                this.setState({alert:{open:true, msg:qr.data.msg, variant:"danger"}});
            }
        }
    });
  }

  
  render() {
    return (
      <div className="col-12 ">
      <br/>
        <center>
        <h5><b>Scan & Sync.</b></h5>
        <hr/>
        <QrReader 
          delay={1000}
          onError={this.handleError}
          onScan={this.handleScan}
          style={{ width: '90%' }}
        />
        <hr/>
        <h5>{this.state.msg}</h5>
        <br/>
        <h6><b>Table No. {this.state.table_number}</b></h6>
        <br/>
        {this.state.alert.open && <Alert variant={this.state.alert.variant}><center><b>{this.state.alert.msg}</b></center></Alert>}
        <br/>
       <b>U. ID. :</b>  <Input type="text" name="qrid" onChange={this.onChangeQRID} value={this.get_qr_id_values()} placeholder="scan or enter QR ID."/><br/>

       <b>T. No. :</b>  <Input type="text" name="qrid" onChange={this.onChangeTableNum} placeholder="Table number (optional)"/><br/><br/>
       <Button onClick={()=>this.updateQRCode()} variant="contained" color="primary">Sync</Button>
        <br/>
        <br/>
       </center>
        {this.state.redirect && <Redirect to={this.state.result}/>}
      </div>
    )
  }
}

export default QRCodeSyncReader;