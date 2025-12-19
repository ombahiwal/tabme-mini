import React, { useEffect } from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Table from '@material-ui/core/Table';
import TableBody from '@material-ui/core/TableBody';
import TableCell from '@material-ui/core/TableCell';
import TableContainer from '@material-ui/core/TableContainer';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';
import Paper from '@material-ui/core/Paper';
import getFormData from 'get-form-data';
import {Form} from 'react-bootstrap';
import { Modal } from "react-rainbow-components";
import TextField from '@material-ui/core/TextField';
import Button from '@material-ui/core/Button';
import LoadingOverlay from "react-loading-overlay";
import FormControlLabel from '@material-ui/core/FormControlLabel';
import axios from 'axios'
// import cookies from 'universal-cookie';
import Switch from '@material-ui/core/Switch';
import DeleteIcon from '@material-ui/icons/Delete';
import Snackbar from "@material-ui/core/Snackbar";
import IconButton from "@material-ui/core/IconButton";
import CloseIcon from "@material-ui/icons/Close";
// import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
import AddIcon from '@material-ui/icons/Add';
const ENV = require('../services/env-vars');

const PROMO_API = document.domain === 'localhost' ? 'http://localhost:8000/api/v1/ps/promo/' : `${ENV.API_URL}/api/v1/ps/promo/`;

const useStyles = makeStyles({
  table: {
    minWidth: 650,
    width:'100%'
  },
});

export default function PromoSystem(props) {
    const classes = useStyles();
    const [modalOpen, setOpenModal] = React.useState({open:false, data:null});
    const [loading, setLoading] = React.useState(false);
    const restaurant = props.restaurant;
    const [promos, setPromos] = React.useState([]);
    const [activeToggle, setActiveToggle] = React.useState({active:false, _id:""});

    const [openSnackbar, setOpenSnackbar] = React.useState({
        isOpen: false,
        msg: "Welcome!"
      });
    const filterCode = (code_input)=>{
        return code_input.replace(/[^\w\s]/gi, '').toUpperCase()
    }
    const refreshCodes = async ()=>{
        try{
            await axios.post(PROMO_API+'get/restaurant', {restaurant_id:restaurant._id}).then((resp, err)=>{
                // console.log(err, resp);
                if(resp.data.success){
                    // pro = resp.data.promo_data;
                    setPromos(resp.data.promo_data);
                    // return resp.data.promo_data;
                }
            });
        }catch(e){
            setOpenSnackbar({isOpen:true, msg:"Some Error Occured!"});
        }
       
    }
    const closeModal = async ()=>{ 
        setOpenModal({open:false, data:null});
      }

    useEffect(()=>{
        // Get All Promos On Load
        try{
        setTimeout(async ()=>{

            await axios.post(PROMO_API+'get/restaurant', {restaurant_id:restaurant._id}).then((resp, err)=>{
                // console.log(err, resp);
                if(resp.data.success){
                    setPromos(resp.data.promo_data); 
                }
            });
        }, 0)
        }catch(e){
            setOpenSnackbar({isOpen:true, msg:"Some Error Occured!"});
        }
        
    }, []);

    const deleteCode = async (id)=>{
        console.log(id, "Delete Code ")
        setLoading(true);
        try{
            await axios.post(PROMO_API + 'delete', {_id:id}).then((resp, err)=>{
                refreshCodes()
                if(!err && resp.data.success){
                    setOpenSnackbar({isOpen:true, msg: "Promo Deleted!"})
                }else{
                    
                    setOpenSnackbar({isOpen:true, msg: "Promo Not Deleted!"})
                }
            });
        }catch(e){setOpenSnackbar({isOpen:true, msg:"Some Error Occured!"});}
        setLoading(false);
    }

    const modifyPromo = async (promo=false) =>{
        console.log('modify invoked', promo)
        // If promo is passed
        setLoading(true);
        if(promo){  
            promo.discountpercent = parseInt(promo.discountpercent)? parseInt(promo.discountpercent) : promo.discountpercent
            if(promo.discountpercent && promo.discountpercent < 0 ||   promo.discountpercent > 100 ){
                setOpenSnackbar({isOpen:true, msg:"Promo Not Modified"});
                setLoading(false);
                return 
            }      

            // If promo is present, filter
            if(promo.promo){
                promo.promo = filterCode(promo.promo)
            }
            try{
                await axios.post(PROMO_API + 'update', promo).then((resp, err)=>{
                    if(!err && resp.data.success){
                        setOpenSnackbar({isOpen:true, msg:"Promo Modified"});
                    }else{
                        setOpenSnackbar({isOpen:true, msg:"Promo Not Modified"});
                    }
                });
            }catch(e){
                setOpenSnackbar({isOpen:true, msg:"Some Error Occured!"})
            }
            refreshCodes();
        }else{
            // Promo is not passed (modify form)
        }
        setLoading(false);
    }

    const handleModifyForm = async (e)=>{
        e.preventDefault()
        // setLoading(true);
        let form = document.querySelector('#modifyPromoForm');
        var data = getFormData(form);
        // console.log(data)  
        modifyPromo(data);
        closeModal();
    }

    const handleToggleActive = async (event)=>{
        // console.log(JSON.parse(event.target.value));
        // setLoading(true);
        var active_data = JSON.parse(event.target.value);
        active_data.active = (!active_data.active).toString();
        try{
            await axios.post(PROMO_API + 'update', active_data).then((resp, err)=>{
                if(!err && resp.data.success){
                    setOpenSnackbar({isOpen:true, msg:"Promo Modified!"});
                }else{
                    setOpenSnackbar({isOpen:true, msg:"Promo Not Modified!"});
                }
            });
        }catch(e){
            setOpenSnackbar({isOpen:true, msg:"Some Error Occured!"})
        }
        refreshCodes();
    }

    var modifyPromoModal = () =>{
        var info = modalOpen.data.promo;
        // console.log(info);
        switch(modalOpen.data.type){
            case "create":
                return( <Modal id="modal-2" className="mw-90 w-90 d-flex" isOpen={modalOpen.open} onRequestClose={()=>{closeModal();}}>
                <Form onSubmit={handleCreatePromo} id="createPromoForm" method="post" >
                        <h5><b>Create Promo Code</b></h5><br/><br/> 
                        <div className="container">
                        <div className="row"> 
                            <div className="col-12">
                            <TextField name="promo" label="Promo Code" variant="outlined" />
                            <TextField type="number"name="discountpercent" label="Discount %" variant="outlined" />
                            </div>
                            <div className="col-12" >
                            <br/>
                            <Button style={{float:'right'}} type="submit" variant="contained" color="secondary">Create</Button>
                            <input type="hidden" name="gastro_id" value={restaurant._id}/>
                            </div>
                            </div>
                        </div>
                    </Form>
                </Modal>);
            break;

            case "modify":
            return( <Modal id="modal-2" className="mw-90 w-90 d-flex" isOpen={modalOpen.open} onRequestClose={()=>{closeModal();}}>
            <Form onSubmit={handleModifyForm} id="modifyPromoForm" method="post" >
                    <h5><b>Modify Promo Code</b></h5><br/><br/> 
                    <div className="container">
                    <div className="row"> 
                        <div className="col-12">
                        <TextField name="promo" defaultValue={info.promo} label="Promo Code" variant="outlined" />
                        <TextField type="number" defaultValue={info.discountpercent} name="discountpercent" label="Discount %" variant="outlined" />
                        </div>
                        <div className="col-12" >
                        <br/>
                        <Button style={{float:'right'}}  type="submit" variant="contained" color="secondary">Modify</Button>
                        {/* <input type="hidden" value={'test'} name="idx"/>                                   */}
                        {/* <input type="hidden" value="category" name="type"/> */}
                        <input type="hidden" name="_id" value={info._id}/>
                        <input type="hidden" name="gastro_id" value={info.gastro_id}/>
                        </div>
                        </div>
                    </div>
                </Form>
            </Modal>);
        }
    }


    const handleCreatePromo = async (e) =>{
        e.preventDefault()
        let form = document.querySelector('#createPromoForm');
        let data = getFormData(form);
        console.log(data);
        var promo = data;
        setLoading(true);
        if(promo){
            // Convert discount to INt if it is present
            promo.discountpercent = parseInt(promo.discountpercent)? parseInt(promo.discountpercent) : promo.discountpercent
            // Discount boundary 0 - 100
            if(promo.discountpercent && promo.discountpercent < 0 ||   promo.discountpercent > 100 ){
                setOpenSnackbar({isOpen:true, msg:"Promo Not Created"});
                setLoading(false);
                return 
            }
            // If promo is present, filter
            if(promo.promo){
                promo.promo = filterCode(promo.promo)
            }
            
            try{
                await axios.post(PROMO_API + 'create', promo).then((resp, err)=>{
                    if(!err && resp.data.success){
                        setOpenSnackbar({isOpen:true, msg:"Promo Created!"});
  
                    }else{
                        setOpenSnackbar({isOpen:true, msg:"Promo Not Created!"});
                    }
                });
            }catch(e){
                setOpenSnackbar({isOpen:true, msg:"Some Error Occured!"});
                
            }
            
        }else{
            // Promo is not passed (modify form)
        }
        refreshCodes();
        closeModal();
        setLoading(false);
    }
 return(
    
    <Paper className={classes.table} >
        <h3><b>Promotions</b></h3>
        
        <LoadingOverlay active={loading} spinner text="Loading...">
        <TableContainer component={Paper}>
            <Table className={classes.table} aria-label="simple table">
                <TableHead>
                <TableRow>
                    <TableCell align="left">No.</TableCell>
                    <TableCell align="center">Code</TableCell>
                    <TableCell align="center">Discount&nbsp;(%)</TableCell>
                    <TableCell align="center">Active</TableCell>
                    <TableCell align="right">Created</TableCell>
                    
                </TableRow>
                </TableHead>
                <TableBody>
                {promos.map((row, idx) => (
                    <TableRow key={idx}>
                    <TableCell align="left" component="th" scope="row">
                        {idx+1}
                    </TableCell>
                    <TableCell align="center"  onClick={()=>{
                        setOpenModal({open:true, data:{type:'modify', promo:row}})
                    }}><b>{row.promo}</b></TableCell>
                    <TableCell align="center">{row.discountpercent}</TableCell>
                    <TableCell align="center">
                    <FormControlLabel
                              value={JSON.stringify({_id:row._id, active:row.active})}
                              control={<Switch onChange={handleToggleActive} checked={row.active} color="primary"/>}
                            />
                    </TableCell>
                    <TableCell align="right"><small>{(new Date(row.createdAt)).toUTCString()}</small>
                    
                        <DeleteIcon style={{color:'#ff9268'}} onClick={()=>{deleteCode(row._id)}}/>
                    </TableCell>
                  
                    
                    </TableRow>
                ))}
                </TableBody>
            </Table>
            </TableContainer>
                <Button onClick={()=>{
                    setOpenModal({open:true, data:{type:'create'}})
                }} color="primary" style={{color:'#ff9268', float:'right'}}>
                    <AddIcon /> Create
                </Button>
            {modalOpen.open && modifyPromoModal()}        
    </LoadingOverlay>
    
    {openSnackbar.isOpen && (
            <Snackbar
              anchorOrigin={{
                vertical: "bottom",
                horizontal: "left"
              }}
              onClose={()=>{setOpenSnackbar({isOpen:false, msg:""})}}
              open={openSnackbar.isOpen}
              autoHideDuration={5000}
              message={openSnackbar.msg}
              action={
                <React.Fragment>
                  <IconButton
                    size="small"
                    aria-label="close"
                    color="inherit"
                    onClick={()=>{setOpenSnackbar({isOpen:false, msg:""})}}
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </React.Fragment>
              }
            />
          )}
    </Paper>
    
    );
}