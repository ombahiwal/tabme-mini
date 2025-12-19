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
import Grid from '@material-ui/core/Grid';

// import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
import AddIcon from '@material-ui/icons/Add';
const ENV = require('../services/env-vars');
var QRCode = require('qrcode.react');

const PROMO_API = document.domain === 'localhost' ? 'http://localhost:8000/api/v1/ds/tlinks/' : `${ENV.API_URL}/api/v1/ds/tlinks/`;

const useStyles = makeStyles({
  table: {
    width:'100%',
    padding:5, 
  },
  outer:{
    minHeight: 200,
    width:'100%',
    padding:25, 
    paddingBottom:35
  }
});

export default function LinkSystem(props) {
    const classes = useStyles();
    const [modalOpen, setOpenModal] = React.useState({open:false, data:null});
    const [loading, setLoading] = React.useState(false);
    const restaurant = props.restaurant;
    const [tlinks, setTLinks] = React.useState([]);
    const [activeToggle, setActiveToggle] = React.useState({active:false, _id:""});

    const [openSnackbar, setOpenSnackbar] = React.useState({
        isOpen: false,
        msg: "Welcome!"
      });
    const filterCode = (code_input)=>{
        return code_input.replace(/[^\w\s]/gi, '').toUpperCase()
    }
    const refreshLinks = async ()=>{
        try{
            await axios.post(PROMO_API+'get/restaurant', {restaurant_id:restaurant._id}).then((resp, err)=>{
                // console.log(err, resp);
                if(resp.data.success){
                    // pro = resp.data.promo_data;
                    setTLinks(resp.data.link_data);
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
                if(resp.data.success){
                    setTLinks(resp.data.link_data); 
                }
            });
        }, 0)
        }catch(e){
            setOpenSnackbar({isOpen:true, msg:"Some Error Occured!"});
        }
        
    }, []);

    const deleteCode = async (id)=>{
        console.log(id, "Delete Lnk ");
        setLoading(true);
        try{
            await axios.post(PROMO_API + 'delete', {_id:id}).then((resp, err)=>{
                refreshLinks()
                if(!err && resp.data.success){
                    setOpenSnackbar({isOpen:true, msg: "Link Deleted!"})
                }else{
                    
                    setOpenSnackbar({isOpen:true, msg: "Link Not Deleted!"})
                }
            });
        }catch(e){setOpenSnackbar({isOpen:true, msg:"Some Error Occured!"});}
        setLoading(false);
    }

    const modifyLink = async (tlink=false) =>{
        console.log('modify invoked', tlink)
        // If promo is passed
        setLoading(true);
        if(tlink){  
            // tlink.discountpercent = parseInt(promo.discountpercent)? parseInt(promo.discountpercent) : promo.discountpercent
            // if(promo.discountpercent && promo.discountpercent < 0 ||   promo.discountpercent > 100 ){
            //     setOpenSnackbar({isOpen:true, msg:"Link Not Modified"});
            //     setLoading(false);
            //     return 
            // }      

            // If promo is present, filter
            // if(promo.promo){
            //     promo.promo = filterCode(promo.promo)
            // }
            try{
                await axios.post(PROMO_API + 'update', tlink).then((resp, err)=>{
                    if(!err && resp.data.success){
                        setOpenSnackbar({isOpen:true, msg:"Link Modified"});
                    }else{
                        setOpenSnackbar({isOpen:true, msg:"Link Not Modified"});
                    }
                });
            }catch(e){
                setOpenSnackbar({isOpen:true, msg:"Some Error Occured!"})
            }
            refreshLinks();
        }else{
            // Promo is not passed (modify form)
        }
        setLoading(false);
    }

    const handleModifyForm = async (e)=>{
        e.preventDefault()
        // setLoading(true);
        let form = document.querySelector('#modifyLinkForm');
        var data = getFormData(form);
        // console.log(data)  
        modifyLink(data);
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
                    setOpenSnackbar({isOpen:true, msg:"Link Modified!"});
                }else{
                    setOpenSnackbar({isOpen:true, msg:"Link Not Modified!"});
                }
            });
        }catch(e){
            setOpenSnackbar({isOpen:true, msg:"Some Error Occured!"})
        }
        refreshLinks();
    }

    var modifyLinkModal = () =>{
        var info = modalOpen.data.link;
        // console.log(info);
        switch(modalOpen.data.type){
            case "create":
                return( <Modal id="modal-2" className="mw-90 w-90 d-flex" isOpen={modalOpen.open} onRequestClose={()=>{closeModal();}}>
                <Form onSubmit={handleCreateLink} id="createLinkForm" method="post" >
                        <h5><b>Add Link</b></h5><br/><br/> 
                        <div className="container">
                        <div className="row"> 
                            <div className="col-12">
                            <TextField name="label" label="Label" placeholder={'My Link'} variant="outlined" />
                            <TextField type="text"name="link_address" defaultValue={'https://'} placeholder={'https://'} label="Link Address" variant="outlined" />
                            </div>
                            <div className="col-12" >
                            <br/>
                            <Button style={{float:'right'}} type="submit" variant="contained" color="secondary">Add</Button>
                            <input type="hidden" name="gastro_id" value={restaurant._id}/>
                            </div>
                            </div>
                        </div>
                    </Form>
                </Modal>);
            break;

            case "modify":
            return( <Modal id="modal-2" className="mw-90 w-90 d-flex" isOpen={modalOpen.open} onRequestClose={()=>{closeModal();}}>
            <Form onSubmit={handleModifyForm} id="modifyLinkForm" method="post" >
                    <h5><b>Modify Link</b></h5><br/><br/> 
                    <div className="container">
                    <div className="row"> 
                        <div className="col-12">
                        <TextField name="label" defaultValue={info.label} label="Label" variant="outlined" />
                        <TextField type="text" defaultValue={info.link_address} name="link_address" label="Link Address" variant="outlined" />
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


    const handleCreateLink = async (e) =>{
        e.preventDefault()
        let form = document.querySelector('#createLinkForm');
        let data = getFormData(form);
        // console.log(data);
        var link_d = data;
        setLoading(true);
        if(link_d){
            // Convert discount to INt if it is present
            // promo.discountpercent = parseInt(promo.discountpercent)? parseInt(promo.discountpercent) : promo.discountpercent
            // // Discount boundary 0 - 100
            // if(promo.discountpercent && promo.discountpercent < 0 ||   promo.discountpercent > 100 ){
            //     setOpenSnackbar({isOpen:true, msg:"Link not added"});
            //     setLoading(false);
            //     return 
            // }
            // // If promo is present, filter
            // if(promo.promo){
            //     promo.promo = filterCode(promo.promo)
            // }
            
            try{
                await axios.post(PROMO_API + 'add', link_d).then((resp, err)=>{
                    if(!err && resp.data.success){
                        setOpenSnackbar({isOpen:true, msg:"Link Added!"});
  
                    }else{
                        setOpenSnackbar({isOpen:true, msg:"Link not Added!"});
                    }
                });
            }catch(e){
                setOpenSnackbar({isOpen:true, msg:"Some Error Occured!"});
                
            }
            
        }else{
            // Promo is not passed (modify form)
        }
        refreshLinks();
        closeModal();
        setLoading(false);
    }
 return(
    <Grid>


    <Grid>
    <Paper className={classes.outer} >
        <h3><b>LinkTree</b></h3>
        
        <LoadingOverlay active={loading} spinner text="Loading...">
        <TableContainer component={Paper}>
            <Table size="small" className={classes.table} aria-label="simple table">
                <TableHead>
                <TableRow>
                    <TableCell align="left">No.</TableCell>
                    <TableCell align="center">Label</TableCell>
                    <TableCell align="center">Links</TableCell>
                    <TableCell align="center">Active</TableCell>
                    <TableCell align="right">Created</TableCell>
                    
                </TableRow>
                </TableHead>
                <TableBody>
                {tlinks.map((row, idx) => (
                    <TableRow key={idx}>
                    <TableCell align="left" component="th" scope="row">
                        {idx+1}
                    </TableCell>
                    <TableCell align="center"  onClick={()=>{
                        setOpenModal({open:true, data:{type:'modify', link:row}})
                    }}><b>{row.label}</b></TableCell>
                    <TableCell align="center"><span className="linktree-link-clamp"></span>{row.link_address}</TableCell>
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
                    <AddIcon /> Add
                </Button>
            {modalOpen.open && modifyLinkModal()}        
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
    </Grid>

    <Grid>
    </Grid>
    </Grid>
    );
}