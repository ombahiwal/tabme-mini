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
import ButtonGroup from '@material-ui/core/ButtonGroup';
import ExpandLessIcon from '@material-ui/icons/ExpandLess';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
// import cookies from 'universal-cookie';
import Switch from '@material-ui/core/Switch';
import DeleteIcon from '@material-ui/icons/Delete';
import Snackbar from "@material-ui/core/Snackbar";
import IconButton from "@material-ui/core/IconButton";
import CloseIcon from "@material-ui/icons/Close";
import Grid from '@material-ui/core/Grid';
import CreateIcon from '@material-ui/icons/Create';
import Checkbox from '@material-ui/core/Checkbox';

// import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
// import IconButton from '@material-ui/core/IconButton';
import LinkIcon from '@material-ui/icons/Link';
import AddIcon from '@material-ui/icons/Add';
import { asyncScheduler } from 'rxjs';
import update from 'immutability-helper';
const ENV = require('../services/env-vars');
var QRCode = require('qrcode.react');

const LINKS_API = document.domain === 'localhost' ? 'http://localhost:8000/api/v1/ds/tlinks/' : `${ENV.API_URL}/api/v1/ds/tlinks/`;

const useStyles = makeStyles({
  table: {
    width:'100%',
    padding:10, 
    
  },
  outer:{
    maxWidth:720,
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
    const [tlinks, setTLinksState] = React.useState([]);
    const [activeToggle, setActiveToggle] = React.useState({active:false, _id:""});
    const [linkObj, setLinkObj]= React.useState({});
    const [openSnackbar, setOpenSnackbar] = React.useState({
        isOpen: false,
        msg: "Welcome!"
    });

    const filterCode = (code_input)=>{
        return code_input.replace(/[^\w\s]/gi, '').toUpperCase()
    }
    const setTLinks = (new_tlinks)=>{
        setTLinksState(new_tlinks);
        updateLinks(new_tlinks);
    }
    const removeLink = (link_idx)=>{
        var arr = tlinks.slice();
        arr.splice(link_idx, 1);
        setTLinks(arr)
    }
    const updateLinks = async (new_links_arr)=>{
        // console.log('Update Links:', links)
        var new_links_obj = new Object(linkObj);
        new_links_obj.links = new_links_arr;
        try{
            await axios.post(LINKS_API + 'update', new_links_obj).then((resp, err)=>{
                if(!err && resp.data.success){
                    // setTLinksState(resp.data.link_data.links);
                    setLinkObj(new_links_obj);
                    setOpenSnackbar({isOpen:true, msg:"Links Modified"});
                }else{
                    setOpenSnackbar({isOpen:true, msg:"Links Not Modified"});
                }
            });
        }catch(e){
            setOpenSnackbar({isOpen:true, msg:"Some Error Occured!"})
        }
    }
    const swapArrayLocs = (index1, index2) => {
        var arr = tlinks.slice();
        if( index2 !== -1 && index2 !== tlinks.length){
            [arr[index1], arr[index2]] = [arr[index2], arr[index1]];
            setTLinks(arr);
        }
    }

    const refreshLinks = async ()=>{
        try{
            await axios.post(LINKS_API+'get/restaurant', {restaurant_id:restaurant._id, alias:restaurant.alias}).then((resp, err)=>{
                console.log(err, resp);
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

    const handleAddLink = (e)=>{
        e.preventDefault();
        var arr = tlinks.slice();
        arr.push(getFormData(document.querySelector('#addLinkForm')))
        setTLinks(arr);
    }
    const handleModifyLink = async (e)=>{
        e.preventDefault();
        var arr = tlinks.slice();
        arr[modalOpen.data.idx] = getFormData(document.querySelector('#modifyLinkForm'))
        // console.log( arr, tlinks, modalOpen);
        setTLinks(arr)
        setOpenModal({open:false});
    }

    var modifyLinkModal = () =>{
        var info = modalOpen.data.link;
        console.log(info);
        switch(modalOpen.data.type){
            case "add":
                return( <Modal id="modal-2" className="mw-90 w-90 d-flex" isOpen={modalOpen.open} onRequestClose={()=>{closeModal();}}>
                <Form onSubmit={handleAddLink} id="addLinkForm" >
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
                            {/* <input type="hidden" name="gastro_id" value={restaurant._id}/> */}
                            <input type="hidden" name="active" value={true}/>
                            <input type="hidden" name="type" value={"tlink"}/>
                            </div>
                            </div>
                        </div>
                    </Form>
                </Modal>);
            break;

            case "modify":
            return( <Modal id="modal-2" className="mw-90 w-90 d-flex" isOpen={modalOpen.open} onRequestClose={()=>{closeModal();}}>
            <Form onSubmit={handleModifyLink} id="modifyLinkForm" >
                    <h5><b>Modify Link</b></h5><br/><br/> 
                    <div className="container">
                    <div className="row"> 
                        <div className="col-12">
                        <TextField name="label" defaultValue={info.label} label="Label" variant="outlined" />
                        {info.type==='default' && <input type="hidden" name="link_address" value={info.link_address}/>}
                        {info.type!=='default' && <TextField type="text" defaultValue={info.link_address} name="link_address" label="Link Address" variant="outlined" />}
                        </div>
                        <div className="col-12" >
                        <input type="hidden" name="type" value={info.type}/>
                        <input type="hidden" name="active" value={info.active}/>
                        <br/>
                        <Button style={{float:'right'}}  type="submit" variant="contained" color="secondary">Modify</Button>
                        </div>
                        </div>
                    </div>
                </Form>
            </Modal>);
        }
    
    }
    const changeLinkActive=(e)=>{
        
        var arr = tlinks.slice();
        arr[parseInt(e.target.value)]['active'] = e.target.checked;
        setTLinks(arr)
    }
    useEffect(()=>{
        // Get All Promos On Load
        // setTLinks(links);
        try{
        setTimeout(async ()=>{

            await axios.post(LINKS_API+'get/restaurant', {restaurant_id:restaurant._id,  alias:restaurant.alias}).then((resp, err)=>{
                console.log(resp.data);
                if(resp.data.success){
                    setTLinksState(resp.data.link_data.links); 
                    setLinkObj(resp.data.link_data);
                }
            });
        }, 0)
        }catch(e){
            setOpenSnackbar({isOpen:true, msg:"Some Error Occured!"});
        }
        
    }, []);
    
 return(
    <Grid>
    <Grid>
    <Paper className={classes.outer} >
        <h3><b>LinkTree</b></h3>
        <br/>
        <LoadingOverlay active={loading} spinner text="Loading...">
        <TableContainer component={Paper}>
            <Table className={classes.table} aria-label="simple table">
                <TableHead>
                <TableRow>
                    <TableCell align="left">No.</TableCell>
                    <TableCell align="center">Label</TableCell>
                    <TableCell align="left">Link</TableCell>
                    <TableCell align="right">Action</TableCell>
                </TableRow>
                </TableHead>
                <TableBody>
                {tlinks.map((row, idx) => (
                    <TableRow key={idx}>
                    <TableCell align="left" component="th" scope="row">
                        {idx+1}
                    </TableCell>
                    <TableCell align="center"  onClick={()=>{
                        setOpenModal({open:true, data:{type:'modify', link:row, idx:idx}})
                    }}><b>{row.label}</b></TableCell>
                    <TableCell align="left">{row.link_address}</TableCell>
                    <TableCell align="right">
                    <ButtonGroup>
                            <Checkbox
                                defaultChecked={row.active}
                                color="primary"
                                onChange={changeLinkActive}
                                value={idx}
                            />
                        <IconButton onClick={()=>{setOpenModal({data:{type:"modify",link:row, idx:idx}, open:true})}} color="primary"><CreateIcon  />  </IconButton>&nbsp;
                       {row.type !=='default' && <IconButton onClick={()=>{removeLink(idx)}}color="primary"><DeleteIcon/> </IconButton>}
                        <ButtonGroup
                                orientation="vertical"
                                color="primary"
                                aria-label="vertical contained primary button group"
                                size="small"
                            >
                                    <Button onClick={()=>{swapArrayLocs(idx, idx-1)}}><ExpandLessIcon size="small"/></Button>
                                    <Button onClick={()=>{swapArrayLocs(idx, idx+1)}}><ExpandMoreIcon size="small"/></Button>
                                </ButtonGroup>
                                </ButtonGroup>
                    </TableCell>
                  
                    
                    </TableRow>
                ))}
                </TableBody>
            </Table>
            </TableContainer>
            <br/>
                {/* <Button variant="contained" color="secondary" style={{float:'right'}}>
                    Update
                </Button> */}
                
                <Button onClick={()=>{
                    setOpenModal({open:true, data:{type:'add'}})}} 
                    variant="contained"
                    color="primary"
                    style={{float:'right'}}>
                    <AddIcon/> Add
                </Button>
                <br/>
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